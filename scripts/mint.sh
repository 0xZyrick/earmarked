#!/usr/bin/env bash
# Usage: ./scripts/mint.sh C... [amount]   (whole test USDC, default 500)
set -euo pipefail
cd "$(dirname "$0")/.."
source demo/.env
stellar contract invoke --id "$VITE_TOKEN_ID" --source deployer --network testnet -- mint --to "$1" --amount "$(( ${2:-500} * 10000000 ))"
