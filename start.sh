#!/bin/sh
# One-command TaskFlow setup, verification, and development startup.
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
cd "$ROOT_DIR"

printf '\n========================================\n'
printf ' TaskFlow - Full-Stack Project Launcher\n'
printf '========================================\n\n'

# Node.js and npm are system prerequisites; project packages are installed below.
if ! command -v node >/dev/null 2>&1; then
  echo "ERROR: Node.js is not installed or is not on PATH."
  echo "Install Node.js 20 or newer, then run: sh start.sh"
  exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "ERROR: npm is not installed or is not on PATH."
  echo "Install npm (normally included with Node.js), then run: sh start.sh"
  exit 1
fi

NODE_VERSION=$(node -p "process.versions.node")
NODE_MAJOR=$(node -p "Number(process.versions.node.split('.')[0])")
printf 'Node.js: %s\n' "$NODE_VERSION"
printf 'npm:     %s\n' "$(npm --version)"

if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "ERROR: TaskFlow requires Node.js 20 or newer."
  echo "Upgrade Node.js, then run: sh start.sh"
  exit 1
fi

# npm ls returns a non-zero status when packages are missing or incomplete.
if [ ! -d node_modules ] || ! npm ls --depth=0 --workspaces >/dev/null 2>&1; then
  echo "\nInstalling project dependencies..."
  npm install --no-audit --no-fund
else
  echo "\nProject dependencies are already installed."
fi

echo "\nRunning backend tests and frontend production build..."
npm run check

echo "\nStarting TaskFlow..."
echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:5000"
echo "Press Ctrl+C to stop both services."
echo

npm run dev
