#![cfg(test)]
extern crate std;
use super::*;
use soroban_sdk::testutils::{Address as _, Ledger};
use soroban_sdk::token::StellarAssetClient;
use std::vec::Vec;

const START: i128 = 1_000;
const DEADLINE: u64 = 1_000;

struct T<'a> {
    env: Env,
    c: EarmarkedClient<'a>,
    usdc: token::Client<'a>,
    mint: StellarAssetClient<'a>,
    payee: Address,
    releaser: Address,
}

fn setup<'a>() -> T<'a> {
    let env = Env::default();
    env.mock_all_auths();
    let asset = env.register_stellar_asset_contract_v2(Address::generate(&env)).address();
    let c = EarmarkedClient::new(&env, &env.register(Earmarked, (asset.clone(),)));
    T {
        usdc: token::Client::new(&env, &asset),
        mint: StellarAssetClient::new(&env, &asset),
        payee: Address::generate(&env),
        releaser: Address::generate(&env),
        c,
        env,
    }
}

impl T<'_> {
    fn person(&self) -> Address {
        let a = Address::generate(&self.env);
        self.mint.mint(&a, &START);
        a
    }
    fn label(&self) -> String {
        String::from_str(&self.env, "Beatrice's school fees")
    }
    fn open(&self, who: &Address, target: i128, first: i128) -> u64 {
        self.c.create_lock(who, &self.label(), &self.payee, &self.releaser, &target, &DEADLINE, &first)
    }
    fn held(&self) -> i128 {
        self.usdc.balance(&self.c.address)
    }
}

#[test]
fn just_me_funds_in_one_call_then_releases_once() {
    let t = setup();
    let a = t.person();
    let id = t.open(&a, 100, 100);
    assert_eq!(t.env.auths()[0].0, a);
    t.c.release(&id);
    assert_eq!(t.env.auths()[0].0, t.releaser);
    assert_eq!(t.usdc.balance(&t.payee), 100);
    assert_eq!(t.held(), 0);
    assert_eq!(t.c.try_release(&id), Err(Ok(Error::Released)));
    assert_eq!(t.c.try_withdraw(&id, &a), Err(Ok(Error::Released)));
    assert_eq!(t.c.try_contribute(&id, &a, &1), Err(Ok(Error::Released)));
    t.env.ledger().set_timestamp(DEADLINE + 1);
    assert_eq!(t.c.try_refund(&id, &a), Err(Ok(Error::Released)));
    assert_eq!(t.c.get_lock(&id).shares.get(a), Some(100));
}

#[test]
fn cannot_exceed_target_or_release_short() {
    let t = setup();
    let (a, b) = (t.person(), t.person());
    let id = t.open(&a, 100, 60);
    assert_eq!(t.c.try_release(&id), Err(Ok(Error::NotFunded)));
    assert_eq!(t.c.try_contribute(&id, &b, &41), Err(Ok(Error::OverTarget)));
    assert_eq!(t.c.try_contribute(&id, &b, &0), Err(Ok(Error::BadAmount)));
    assert_eq!(t.c.try_contribute(&id, &b, &-5), Err(Ok(Error::BadAmount)));
    t.c.contribute(&id, &b, &40);
    // Withdrawing after the target is reached leaves the lock short.
    assert_eq!(t.c.withdraw(&id, &b), 40);
    assert_eq!(t.c.try_release(&id), Err(Ok(Error::NotFunded)));
    assert_eq!(t.usdc.balance(&b), START);
    assert_eq!(t.held(), 60);
}

#[test]
fn deadline_stops_release_and_refunds_only_the_owner() {
    let t = setup();
    let (a, b) = (t.person(), t.person());
    let id = t.open(&a, 100, 70);
    t.c.contribute(&id, &b, &30);
    assert_eq!(t.c.try_refund(&id, &a), Err(Ok(Error::NotExpired)));
    t.env.ledger().set_timestamp(DEADLINE);
    assert_eq!(t.c.try_refund(&id, &a), Err(Ok(Error::NotExpired)));
    t.env.ledger().set_timestamp(DEADLINE + 1);
    assert_eq!(t.c.try_release(&id), Err(Ok(Error::Expired)));
    assert_eq!(t.c.try_contribute(&id, &a, &1), Err(Ok(Error::Expired)));
    t.env.set_auths(&[]); // a stranger, signing nothing
    assert_eq!(t.c.refund(&id, &b), 30);
    assert_eq!(t.usdc.balance(&b), START);
    assert_eq!(t.c.try_refund(&id, &b), Err(Ok(Error::NoShare)));
    assert_eq!(t.held(), 70);
}

#[test]
fn nothing_moves_without_the_right_signature() {
    let t = setup();
    let a = t.person();
    let id = t.open(&a, 100, 100);
    t.env.set_auths(&[]);
    assert!(t.c.try_withdraw(&id, &a).is_err());
    assert!(t.c.try_release(&id).is_err());
    assert!(t.c.try_contribute(&id, &a, &1).is_err());
    assert_eq!(t.held(), 100);
}

#[test]
fn rejects_bad_locks() {
    let t = setup();
    let a = t.person();
    let make = |label: &str, releaser: &Address, payee: &Address, target: i128, deadline: u64| {
        t.c.try_create_lock(&a, &String::from_str(&t.env, label), payee, releaser, &target, &deadline, &0)
    };
    let (r, p) = (&t.releaser, &t.payee);
    let bad = Err(Ok(Error::BadLock));
    assert_eq!(make("x", p, p, 10, DEADLINE), bad);
    assert_eq!(make("x", r, &t.c.address, 10, DEADLINE), bad);
    assert_eq!(make("", r, p, 10, DEADLINE), bad);
    assert_eq!(make(&"x".repeat(65), r, p, 10, DEADLINE), bad);
    assert_eq!(make("x", r, p, 0, DEADLINE), bad);
    assert_eq!(make("x", r, p, 10, 0), bad);
    assert_eq!(make("x", r, p, 10, MAX_DURATION + 1), bad);
    assert!(make("x", r, p, 10, MAX_DURATION).is_ok());
}

#[test]
fn twenty_contributors_at_most() {
    let t = setup();
    let people: Vec<Address> = (0..21).map(|_| t.person()).collect();
    let id = t.open(&people[0], 400, 20);
    for p in &people[1..19] {
        t.c.contribute(&id, p, &20);
    }
    t.c.contribute(&id, &people[19], &20); // 20 places, 400 raised: full
    t.c.withdraw(&id, &people[19]);
    t.c.contribute(&id, &people[20], &20); // a freed place can be taken
    t.c.withdraw(&id, &people[20]);
    t.c.contribute(&id, &people[5], &5);
    t.c.contribute(&id, &people[20], &15); // exactly what's left
    assert_eq!(t.c.try_contribute(&id, &people[19], &1), Err(Ok(Error::OverTarget)));
    t.c.withdraw(&id, &people[5]);
    assert_eq!(t.c.try_contribute(&id, &people[19], &25), Ok(Ok(())));
}

#[test]
fn minimum_is_rounded_up_and_applies_to_the_opener() {
    let t = setup();
    let (a, b) = (t.person(), t.person());
    // 1/20 of 401 rounds up to 21.
    assert_eq!(
        t.c.try_create_lock(&a, &t.label(), &t.payee, &t.releaser, &401, &DEADLINE, &20),
        Err(Ok(Error::BelowMinimum))
    );
    let id = t.open(&a, 401, 21);
    assert_eq!(t.c.try_contribute(&id, &b, &20), Err(Ok(Error::BelowMinimum)));
    t.c.contribute(&id, &b, &21);
}

#[test]
fn recycled_money_cannot_fill_the_places_with_tiny_shares() {
    let t = setup();
    let (big, x, y) = (t.person(), t.person(), t.person());
    let id = t.open(&big, 400, 399);
    t.c.contribute(&id, &x, &1); // allowed once
    t.c.withdraw(&id, &big);
    t.c.contribute(&id, &big, &398);
    assert_eq!(t.c.try_contribute(&id, &y, &1), Err(Ok(Error::BelowMinimum)));
    t.c.contribute(&id, &big, &1); // an existing contributor can close the gap
    t.c.release(&id);
}

/// Random mixes of every action over three locks, checked against a plain model.
#[test]
fn contract_always_holds_exactly_what_is_owed() {
    let (mut released, mut refunded) = (0, 0);
    for seed in 1..=40u64 {
        let t = setup();
        let people: Vec<Address> = (0..4).map(|_| t.person()).collect();
        let ids: Vec<u64> = (0..3).map(|_| t.open(&people[0], 100, 0)).collect();
        let mut shares = [[0i128; 4]; 3];
        let mut done = [false; 3];
        let mut wallet = [START; 4];
        let mut x = seed.wrapping_mul(0x9E37_79B9_7F4A_7C15);
        let mut rand = |n: u64| {
            x ^= x << 13;
            x ^= x >> 7;
            x ^= x << 17;
            x % n
        };
        for step in 0..150 {
            if step == 110 {
                t.env.ledger().set_timestamp(DEADLINE + 1);
            }
            let (l, p) = (rand(3) as usize, rand(4) as usize);
            let late = step >= 110;
            let raised: i128 = shares[l].iter().sum();
            match rand(4) {
                0 => {
                    let amt = if rand(3) == 0 && raised < 100 { 100 - raised } else { rand(60) as i128 };
                    let enough = shares[l][p] > 0
                        || amt >= 5
                        || (amt == 100 - raised && !shares[l].iter().any(|&s| s > 0 && s < 5));
                    let ok = !done[l] && !late && amt > 0 && raised + amt <= 100 && enough;
                    assert_eq!(t.c.try_contribute(&ids[l], &people[p], &amt).is_ok(), ok);
                    if ok {
                        shares[l][p] += amt;
                        wallet[p] -= amt;
                    }
                }
                1 | 2 => {
                    let refund = rand(2) == 0;
                    let ok = !done[l] && shares[l][p] > 0 && (!refund || late);
                    let got = if refund {
                        t.c.try_refund(&ids[l], &people[p])
                    } else {
                        t.c.try_withdraw(&ids[l], &people[p])
                    };
                    assert_eq!(got.is_ok(), ok);
                    if ok {
                        wallet[p] += shares[l][p];
                        shares[l][p] = 0;
                        refunded += refund as u32;
                    }
                }
                _ => {
                    let ok = !done[l] && !late && raised == 100;
                    assert_eq!(t.c.try_release(&ids[l]).is_ok(), ok);
                    if ok {
                        done[l] = true;
                        released += 1;
                    }
                }
            }
            let owed: i128 = (0..3).filter(|&i| !done[i]).map(|i| shares[i].iter().sum::<i128>()).sum();
            assert_eq!(t.held(), owed, "seed {seed} step {step}");
            for i in 0..4 {
                assert_eq!(t.usdc.balance(&people[i]), wallet[i], "seed {seed} step {step}");
            }
            for i in 0..3 {
                assert!(done[i] || shares[i].iter().filter(|&&s| s > 0 && s < 5).count() <= 1);
            }
            let paid = done.iter().filter(|d| **d).count() as i128 * 100;
            assert_eq!(t.usdc.balance(&t.payee), paid);
        }
    }
    // Guard against a test that passes because nothing interesting happened.
    assert!(released > 10 && refunded > 10, "released {released}, refunded {refunded}");
}
