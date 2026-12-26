#!/usr/bin/env bash
# Deploys a test USDC and the contract to testnet, then writes demo/.env
set -euo pipefail
cd "$(dirname "$0")/.."
NET="--network testnet"
stellar keys address deployer >/dev/null 2>&1 || stellar keys generate deployer $NET --fund
ME=$(stellar keys address deployer)
TOKEN=$(stellar contract id asset --asset "USDC:$ME" $NET)
stellar contract asset deploy --asset "USDC:$ME" --source deployer $NET >/dev/null 2>&1 || echo "Test USDC already deployed"
stellar contract build
ID=$(stellar contract deploy --wasm target/wasm32v1-none/release/earmarked.wasm --source deployer $NET -- --token "$TOKEN")
printf 'VITE_CONTRACT_ID=%s\nVITE_TOKEN_ID=%s\nVITE_SOURCE=%s\n' "$ID" "$TOKEN" "$ME" > demo/.env
cat demo/.env
