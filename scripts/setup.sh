#!/usr/bin/env bash
# One-time setup for GitHub Codespaces (or any Ubuntu/Debian machine)
set -euo pipefail
cd "$(dirname "$0")/.."
sudo apt-get update || true
sudo apt-get install -y build-essential pkg-config libdbus-1-dev libudev-dev
command -v rustup >/dev/null 2>&1 || curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
export PATH="$HOME/.cargo/bin:$PATH"
rustup update stable && rustup default stable
rustup target add wasm32v1-none
command -v stellar >/dev/null 2>&1 || curl -fsSL https://github.com/stellar/stellar-cli/raw/main/install.sh | sh
node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a==22&&b>=12)?0:1)' \
  || { source "$NVM_DIR/nvm.sh"; nvm install 24; nvm alias default 24; }
(cd sdk && npm install && npm run build)
(cd demo && npm install)
echo; stellar --version; rustc --version; node --version
echo "Setup done. Open a new terminal, then run: bash scripts/deploy.sh"
