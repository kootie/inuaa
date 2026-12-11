#!/bin/bash
set -e

cd /var/app/staging

# Install dependencies including devDependencies
npm install --include=dev --no-audit --no-fund

# Build Vite frontend
npm run build

# Optional cleanup
npm prune --omit=dev
