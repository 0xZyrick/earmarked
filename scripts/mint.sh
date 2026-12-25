#!/usr/bin/env bash
# Usage: ./scripts/mint.sh C...   (gives that wallet 100 test USDC)
set -euo pipefail
cd "$(dirname "$0")/.."
source demo/.env
stellar contract invoke --id "$VITE_TOKEN_ID" --source deployer --network testnet -- mint --to "$1" --amount 1000000000
