//! Earmarked: money locked for a stated purpose.
//! People put shares into a lock. The releaser sends the full target to the payee, or
//! each share goes back to whoever put it in.
//! Unaudited. Testnet only.
#![no_std]
use soroban_sdk::{
    contract, contracterror, contractevent, contractimpl, contracttype, token, Address, Env, Map,
    String,
};

const DAY_LEDGERS: u32 = 17_280;
pub const MAX_DURATION: u64 = 90 * 86_400;
/// Outlives the longest deadline by 30 days.
const TTL: u32 = 120 * DAY_LEDGERS;
pub const MAX_CONTRIBUTORS: u32 = 20;
pub const MAX_LABEL: u32 = 64;

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Lock {
    /// What it's for, e.g. "Beatrice's school fees".
    pub label: String,
    pub payee: Address,
    pub releaser: Address,
    pub target: i128,
    /// Unix seconds. Release is allowed up to and including this moment.
    pub deadline: u64,
    /// Who gave what. Kept after release as a record.
    pub shares: Map<Address, i128>,
    pub released: bool,
}

#[contracttype]
enum Key {
    Token,
    Next,
    Lock(u64),
}

// Numbered from 101 so they can't be mistaken for the token contract's errors (1-13).
#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum Error {
    NotFound = 101,
    BadLock = 102,
    BadAmount = 103,
    OverTarget = 104,
    TooManyContributors = 105,
    Released = 106,
    Expired = 107,
    NotExpired = 108,
    NotFunded = 109,
    NoShare = 110,
    BelowMinimum = 111,
}

#[contractevent]
pub struct Created {
    #[topic]
    pub lock_id: u64,
    #[topic]
    pub opener: Address,
    pub target: i128,
}

#[contractevent]
pub struct Contributed {
    #[topic]
    pub lock_id: u64,
    #[topic]
    pub from: Address,
    pub amount: i128,
    pub raised: i128,
}

/// A share went back to its owner, by withdraw or refund.
#[contractevent]
pub struct Returned {
    #[topic]
    pub lock_id: u64,
    #[topic]
    pub owner: Address,
    pub amount: i128,
    pub raised: i128,
}

#[contractevent]
pub struct Released {
    #[topic]
    pub lock_id: u64,
    pub payee: Address,
    pub amount: i128,
}

#[contract]
pub struct Earmarked;

#[contractimpl]
impl Earmarked {
    /// `token` is the one asset this deployment holds (USDC).
    pub fn __constructor(env: Env, token: Address) {
        env.storage().instance().set(&Key::Token, &token);
    }

    /// Opener signs. `first` may be 0; if it equals `target` the lock is fully funded at once.
    pub fn create_lock(
        env: Env,
        opener: Address,
        label: String,
        payee: Address,
        releaser: Address,
        target: i128,
        deadline: u64,
        first: i128,
    ) -> Result<u64, Error> {
        opener.require_auth();
        let now = env.ledger().timestamp();
        if label.is_empty()
            || label.len() > MAX_LABEL
            || payee == releaser
            || payee == env.current_contract_address()
            || target <= 0
            || deadline <= now
            || deadline > now + MAX_DURATION
        {
            return Err(Error::BadLock);
        }
        if first < 0 {
            return Err(Error::BadAmount);
        }

        let id: u64 = env.storage().instance().get(&Key::Next).unwrap_or(1);
        env.storage().instance().set(&Key::Next, &(id + 1));
        let mut lock = Lock {
            label,
            payee,
            releaser,
            target,
            deadline,
            shares: Map::new(&env),
            released: false,
        };
        Created { lock_id: id, opener: opener.clone(), target }.publish(&env);
        if first > 0 {
            Self::add(&env, id, &mut lock, &opener, first)?;
        }
        Self::save(&env, id, &lock);
        Ok(id)
    }

    /// Contributor signs. Never takes the lock over its target.
    pub fn contribute(env: Env, lock_id: u64, from: Address, amount: i128) -> Result<(), Error> {
        from.require_auth();
        let mut lock = Self::get_lock(env.clone(), lock_id)?;
        Self::check_open(&env, &lock)?;
        if amount <= 0 {
            return Err(Error::BadAmount);
        }
        Self::add(&env, lock_id, &mut lock, &from, amount)?;
        Self::save(&env, lock_id, &lock);
        Ok(())
    }

    /// Contributor signs. Takes back their whole share, any time before release.
    pub fn withdraw(env: Env, lock_id: u64, from: Address) -> Result<i128, Error> {
        from.require_auth();
        let lock = Self::get_lock(env.clone(), lock_id)?;
        Self::give_back(&env, lock_id, lock, from)
    }

    /// Releaser signs. Sends the full target to the payee, once.
    pub fn release(env: Env, lock_id: u64) -> Result<(), Error> {
        let mut lock = Self::get_lock(env.clone(), lock_id)?;
        lock.releaser.require_auth();
        Self::check_open(&env, &lock)?;
        if Self::raised(&lock) != lock.target {
            return Err(Error::NotFunded);
        }
        lock.released = true;
        Self::save(&env, lock_id, &lock);
        Self::token(&env).transfer(&env.current_contract_address(), &lock.payee, &lock.target);
        Released { lock_id, payee: lock.payee, amount: lock.target }.publish(&env);
        Ok(())
    }

    /// Anyone may call after the deadline. The share can only go to its owner.
    pub fn refund(env: Env, lock_id: u64, owner: Address) -> Result<i128, Error> {
        let lock = Self::get_lock(env.clone(), lock_id)?;
        if lock.released {
            return Err(Error::Released);
        }
        if env.ledger().timestamp() <= lock.deadline {
            return Err(Error::NotExpired);
        }
        Self::give_back(&env, lock_id, lock, owner)
    }

    pub fn get_lock(env: Env, lock_id: u64) -> Result<Lock, Error> {
        env.storage().persistent().get(&Key::Lock(lock_id)).ok_or(Error::NotFound)
    }
}

impl Earmarked {
    fn token(env: &Env) -> token::Client<'_> {
        token::Client::new(env, &env.storage().instance().get(&Key::Token).unwrap())
    }

    fn raised(lock: &Lock) -> i128 {
        // Cannot overflow: every addition is capped so the sum stays <= target.
        lock.shares.values().iter().sum()
    }

    /// 1/20 of the target, rounded up.
    fn min_share(target: i128) -> i128 {
        let places = MAX_CONTRIBUTORS as i128;
        target / places + i128::from(target % places != 0)
    }

    fn check_open(env: &Env, lock: &Lock) -> Result<(), Error> {
        if lock.released {
            return Err(Error::Released);
        }
        if env.ledger().timestamp() > lock.deadline {
            return Err(Error::Expired);
        }
        Ok(())
    }

    /// Records the share and pulls the money in. The caller has already checked auth.
    fn add(env: &Env, id: u64, lock: &mut Lock, from: &Address, amount: i128) -> Result<(), Error> {
        let raised = Self::raised(lock);
        if amount > lock.target - raised {
            return Err(Error::OverTarget);
        }
        let old = lock.shares.get(from.clone());
        if old.is_none() && lock.shares.len() >= MAX_CONTRIBUTORS {
            return Err(Error::TooManyContributors);
        }
        // A new contributor gives at least 1/20 of the target. The one exception is paying
        // exactly what's left, and only one share under the minimum may exist at a time.
        // Without that limit, someone could make tiny "last" payments, withdraw their
        // large share, and repeat until every place was taken.
        let min = Self::min_share(lock.target);
        if old.is_none()
            && amount < min
            && (amount != lock.target - raised || lock.shares.values().iter().any(|v| v < min))
        {
            return Err(Error::BelowMinimum);
        }
        lock.shares.set(from.clone(), old.unwrap_or(0) + amount);
        Self::token(env).transfer(from, &env.current_contract_address(), &amount);
        Contributed { lock_id: id, from: from.clone(), amount, raised: raised + amount }.publish(env);
        Ok(())
    }

    /// The only way money leaves other than release: `owner`'s share, to `owner`.
    fn give_back(env: &Env, id: u64, mut lock: Lock, owner: Address) -> Result<i128, Error> {
        if lock.released {
            return Err(Error::Released);
        }
        let amount = lock.shares.get(owner.clone()).ok_or(Error::NoShare)?;
        lock.shares.remove(owner.clone());
        Self::save(env, id, &lock);
        Self::token(env).transfer(&env.current_contract_address(), &owner, &amount);
        Returned { lock_id: id, owner, amount, raised: Self::raised(&lock) }.publish(env);
        Ok(amount)
    }

    fn save(env: &Env, id: u64, lock: &Lock) {
        env.storage().persistent().set(&Key::Lock(id), lock);
        env.storage().persistent().extend_ttl(&Key::Lock(id), TTL, TTL);
        env.storage().instance().extend_ttl(TTL, TTL);
    }
}

#[cfg(test)]
mod test;
