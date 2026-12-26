//! Earmarked: money locked for a stated purpose.
//! The provider confirms a step, then the recipient approves it, and only then is the provider paid.
//! Unaudited. Testnet only.
#![no_std]
use soroban_sdk::{
    contract, contracterror, contractevent, contractimpl, contracttype, token, Address, Env, String, Vec,
};

const DAY_LEDGERS: u32 = 17_280;
const MAX_DURATION: u64 = 90 * 86_400;
const TTL: u32 = 120 * DAY_LEDGERS;
pub const MAX_STEPS: u32 = 10;

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Status {
    Pending,
    Confirmed,
    Paid,
    Refunded,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct StepSpec {
    pub provider: Address,
    pub amount: i128,
    pub label: String,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Step {
    pub provider: Address,
    pub amount: i128,
    pub label: String,
    pub status: Status,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Plan {
    pub payer: Address,
    pub recipient: Address,
    /// Unix seconds. After this, unpaid money can only go back to the payer.
    pub deadline: u64,
    pub steps: Vec<Step>,
}

#[contracttype]
enum Key {
    Token,
    Next,
    Plan(u64),
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum Error {
    NotFound = 1,
    BadPlan = 2,
    WrongStatus = 3,
    Expired = 4,
    NotExpired = 5,
    NothingToRefund = 6,
}

#[contractevent]
pub struct Changed {
    #[topic]
    pub plan_id: u64,
    pub index: u32,
    pub status: Status,
}

#[contractevent]
pub struct Created {
    #[topic]
    pub plan_id: u64,
    #[topic]
    pub payer: Address,
    pub total: i128,
}

#[contract]
pub struct Earmarked;

#[contractimpl]
impl Earmarked {
    /// `token` is the one asset this deployment holds (USDC).
    pub fn __constructor(env: Env, token: Address) {
        env.storage().instance().set(&Key::Token, &token);
    }

    /// Payer signs. The full total is locked at once.
    pub fn create_plan(
        env: Env,
        payer: Address,
        recipient: Address,
        steps: Vec<StepSpec>,
        deadline: u64,
    ) -> Result<u64, Error> {
        payer.require_auth();
        let now = env.ledger().timestamp();
        if steps.is_empty() || steps.len() > MAX_STEPS || deadline <= now || deadline > now + MAX_DURATION {
            return Err(Error::BadPlan);
        }
        let mut total: i128 = 0;
        let mut out = Vec::new(&env);
        for s in steps.iter() {
            if s.amount <= 0 || s.provider == recipient || s.provider == payer {
                return Err(Error::BadPlan);
            }
            total = total.checked_add(s.amount).ok_or(Error::BadPlan)?;
            out.push_back(Step { provider: s.provider, amount: s.amount, label: s.label, status: Status::Pending });
        }
        Self::token(&env).transfer(&payer, &env.current_contract_address(), &total);

        let id: u64 = env.storage().instance().get(&Key::Next).unwrap_or(1);
        env.storage().instance().set(&Key::Next, &(id + 1));
        Self::save(&env, id, &Plan { payer: payer.clone(), recipient, deadline, steps: out });
        Created { plan_id: id, payer, total }.publish(&env);
        Ok(id)
    }

    /// Provider signs: "I delivered this step". No money moves.
    pub fn confirm_step(env: Env, plan_id: u64, index: u32) -> Result<(), Error> {
        let mut plan = Self::get_plan(env.clone(), plan_id)?;
        let mut step = plan.steps.get(index).ok_or(Error::NotFound)?;
        step.provider.require_auth();
        Self::check_open(&env, &plan)?;
        if step.status != Status::Pending {
            return Err(Error::WrongStatus);
        }
        step.status = Status::Confirmed;
        plan.steps.set(index, step);
        Self::save(&env, plan_id, &plan);
        Changed { plan_id, index, status: Status::Confirmed }.publish(&env);
        Ok(())
    }

    /// Recipient signs: "I received it". The provider is paid.
    pub fn approve_step(env: Env, plan_id: u64, index: u32) -> Result<(), Error> {
        let mut plan = Self::get_plan(env.clone(), plan_id)?;
        plan.recipient.require_auth();
        Self::check_open(&env, &plan)?;
        let mut step = plan.steps.get(index).ok_or(Error::NotFound)?;
        if step.status != Status::Confirmed {
            return Err(Error::WrongStatus);
        }
        step.status = Status::Paid;
        plan.steps.set(index, step.clone());
        Self::save(&env, plan_id, &plan);
        Self::token(&env).transfer(&env.current_contract_address(), &step.provider, &step.amount);
        Changed { plan_id, index, status: Status::Paid }.publish(&env);
        Ok(())
    }

    /// Payer signs. Takes back untouched steps; confirmed ones stay locked until the deadline.
    pub fn cancel(env: Env, plan_id: u64) -> Result<i128, Error> {
        let plan = Self::get_plan(env.clone(), plan_id)?;
        plan.payer.require_auth();
        Self::give_back(&env, plan_id, plan, false)
    }

    /// Anyone may call after the deadline. Money can only go to the payer.
    pub fn refund_expired(env: Env, plan_id: u64) -> Result<i128, Error> {
        let plan = Self::get_plan(env.clone(), plan_id)?;
        if env.ledger().timestamp() <= plan.deadline {
            return Err(Error::NotExpired);
        }
        Self::give_back(&env, plan_id, plan, true)
    }

    pub fn get_plan(env: Env, plan_id: u64) -> Result<Plan, Error> {
        env.storage().persistent().get(&Key::Plan(plan_id)).ok_or(Error::NotFound)
    }
}

impl Earmarked {
    fn token(env: &Env) -> token::Client<'_> {
        token::Client::new(env, &env.storage().instance().get(&Key::Token).unwrap())
    }

    fn save(env: &Env, id: u64, plan: &Plan) {
        env.storage().persistent().set(&Key::Plan(id), plan);
        env.storage().persistent().extend_ttl(&Key::Plan(id), TTL, TTL);
        env.storage().instance().extend_ttl(TTL, TTL);
    }

    fn check_open(env: &Env, plan: &Plan) -> Result<(), Error> {
        if env.ledger().timestamp() > plan.deadline {
            return Err(Error::Expired);
        }
        Ok(())
    }

    fn give_back(env: &Env, id: u64, mut plan: Plan, include_confirmed: bool) -> Result<i128, Error> {
        let mut back: i128 = 0;
        for i in 0..plan.steps.len() {
            let mut s = plan.steps.get(i).unwrap();
            if s.status == Status::Pending || (include_confirmed && s.status == Status::Confirmed) {
                back += s.amount;
                s.status = Status::Refunded;
                plan.steps.set(i, s);
                Changed { plan_id: id, index: i, status: Status::Refunded }.publish(env);
            }
        }
        if back == 0 {
            return Err(Error::NothingToRefund);
        }
        Self::save(env, id, &plan);
        Self::token(env).transfer(&env.current_contract_address(), &plan.payer, &back);
        Ok(back)
    }
}

#[cfg(test)]
mod test;
