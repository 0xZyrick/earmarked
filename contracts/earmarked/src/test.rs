#![cfg(test)]
use super::*;
use soroban_sdk::testutils::{Address as _, Ledger};
use soroban_sdk::{token::StellarAssetClient, vec};

struct T<'a> {
    env: Env,
    c: EarmarkedClient<'a>,
    usdc: token::Client<'a>,
    payer: Address,
    recipient: Address,
    provider: Address,
    id: u64,
}

fn setup<'a>() -> T<'a> {
    let env = Env::default();
    env.mock_all_auths();
    let asset = env.register_stellar_asset_contract_v2(Address::generate(&env)).address();
    let payer = Address::generate(&env);
    let recipient = Address::generate(&env);
    let provider = Address::generate(&env);
    StellarAssetClient::new(&env, &asset).mint(&payer, &100);
    let c = EarmarkedClient::new(&env, &env.register(Earmarked, (asset.clone(),)));
    let spec = |a: i128| StepSpec { provider: provider.clone(), amount: a, label: String::from_str(&env, "visit") };
    let id = c.create_plan(&payer, &recipient, &vec![&env, spec(30), spec(70)], &1000);
    T { usdc: token::Client::new(&env, &asset), env, c, payer, recipient, provider, id }
}

#[test]
fn confirm_then_approve_pays_provider() {
    let t = setup();
    assert_eq!(t.usdc.balance(&t.payer), 0);
    t.c.confirm_step(&t.id, &0);
    assert_eq!(t.env.auths()[0].0, t.provider);
    assert_eq!(t.usdc.balance(&t.provider), 0);
    t.c.approve_step(&t.id, &0);
    assert_eq!(t.usdc.balance(&t.provider), 30);
}

#[test]
fn approve_is_signed_by_recipient_and_cannot_repeat() {
    let t = setup();
    assert!(t.c.try_approve_step(&t.id, &0).is_err());
    t.c.confirm_step(&t.id, &0);
    t.c.approve_step(&t.id, &0);
    assert_eq!(t.env.auths()[0].0, t.recipient);
    assert!(t.c.try_approve_step(&t.id, &0).is_err());
}

#[test]
fn no_signature_no_action() {
    let t = setup();
    t.env.set_auths(&[]);
    assert!(t.c.try_confirm_step(&t.id, &0).is_err());
    assert!(t.c.try_cancel(&t.id).is_err());
}

#[test]
fn cancel_keeps_confirmed_step_locked() {
    let t = setup();
    t.c.confirm_step(&t.id, &0);
    assert_eq!(t.c.cancel(&t.id), 70);
    t.c.approve_step(&t.id, &0);
    assert_eq!(t.usdc.balance(&t.provider), 30);
    assert_eq!(t.usdc.balance(&t.payer), 70);
}

#[test]
fn deadline_refunds_everything_unpaid_once() {
    let t = setup();
    t.c.confirm_step(&t.id, &0);
    assert!(t.c.try_refund_expired(&t.id).is_err());
    t.env.ledger().set_timestamp(1001);
    assert!(t.c.try_approve_step(&t.id, &0).is_err());
    t.env.set_auths(&[]);
    assert_eq!(t.c.refund_expired(&t.id), 100);
    assert_eq!(t.usdc.balance(&t.payer), 100);
    assert!(t.c.try_refund_expired(&t.id).is_err());
}
