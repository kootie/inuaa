# roundup.

**Little wins add up.** roundup. is a savings-and-investing experience centered on everyday spending, personal savings categories, and clear progress tracking. The current project is a frontend prototype built with React, TypeScript, and Vite. Its balances, spending activity, investment options, and savings circles are demo data; it does not connect to M-Pesa, a bank, a wallet, or a blockchain.

## Features

### Frontend prototype

- **Savings overview:** total saved, daily round-up activity, category progress, recent activity, and a habit-streak preview.
- **Spend simulator:** enter a pretend purchase, round it up to the nearest KES 10, and assign the spare change to a category.
- **Custom categories:** create a named savings goal with an emoji and target amount.
- **Category details:** view goal progress, select an investment tier, and toggle simulated auto-invest.
- **Investment preview:** compare Steady, Balanced, and Growth example allocations. These are illustrative only and do not execute trades.
- **Savings circles:** browse sample shared-goal cards and toggle demo membership. Circle creation and real shared deposits are not implemented.
- **Ledger:** review demo spends and round-ups; print the ledger from the browser.
- **Responsive layout:** desktop sidebar and mobile navigation.
- **Safety messaging:** the UI identifies simulated activity and says that no real money moves.

### Not implemented yet

- Persistent user accounts, authentication, and server-side storage.
- Real M-Pesa, card, bank, or payment-processor integration.
- Smart contracts, wallet connection, USDC deposits, withdrawals, or onchain allocation.
- Live asset prices, portfolio valuation, DEX execution, or investment advice.
- Functional circle creation, member invitations, shared deposits, and withdrawal proposals.
- PWA install/offline support, push notifications, and cross-device sync.

## Run the frontend

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Other useful commands:

```sh
npm run build
npm run lint
npm run preview
```

## Roadmap and TODOs

### 1. Build the Base smart-contract project

- [ ] Add a Foundry project in a dedicated `contracts/` directory, using Solidity `^0.8.24`.
- [ ] Implement a `RoundUpVault` that accepts an explicitly configured ERC-20 token (USDC on the selected test deployment); use safe token-transfer patterns.
- [ ] Track categories per user, with validated names, targets, tier, active state, and category-scoped balances.
- [ ] Implement category creation and updates, round-up deposits attributed to a user and category, and withdrawal of liquid funds. Keep deposits fee-free at the product level and do not impose default lockups.
- [ ] Enforce authorization and accounting invariants: users must not access another user's category balance, and withdrawals/allocations must not exceed the caller's available balance.
- [ ] Emit events for category changes, deposits, withdrawals, and allocation records so the frontend can build a transparent ledger.
- [ ] Add unit and fuzz tests for permissions, token transfers, category validation, accounting, and edge cases. Run tests locally before any testnet deployment.
- [ ] Document contract limitations and obtain a security review before handling real funds. The testnet prototype is not production-ready.

### 2. Deploy and exercise on Base Sepolia

- [ ] Configure Foundry for Base Sepolia (chain ID `84532`) and add a deployment script that reads the RPC URL, deployer key, and test-token address from environment variables.
- [ ] Keep secrets out of source control; provide a `.env.example` containing variable names only and ensure local `.env` files are ignored.
- [ ] Deploy only with testnet funds and a verified/configured test ERC-20. Do not use a mainnet key or real funds.
- [ ] Record the deployed contract address, chain ID, compiler settings, and test-token address in deployment documentation.
- [ ] Verify the deployed contract source on a supported explorer when available.
- [ ] Run an end-to-end Sepolia smoke test: create a category, approve and deposit test tokens, check emitted events and balances, withdraw, and confirm the resulting balances.
- [ ] Test failure cases on Sepolia, including unauthorized access, insufficient allowance/balance, invalid category, and withdrawal beyond available funds.
- [ ] Add a repeatable script or documented commands for deploying and running the smoke test.

### 3. Connect the prototype to the testnet

- [ ] Add wallet connection with an explicit Base Sepolia network check and clear disconnected/wrong-network states.
- [ ] Read vault and category data from the deployed contract; replace hard-coded financial demo values only when the user has connected to the supported testnet.
- [ ] Add a user-confirmed test-token approval and deposit flow; show transaction pending, success, and error states.
- [ ] Subscribe to or query contract events to populate category and deposit history.
- [ ] Clearly label all testnet balances and assets as having no real-world value.
- [ ] Keep offchain spending details offchain; send only the category and aggregate round-up amount onchain.

### 4. Finish product flows

- [ ] Persist frontend demo state locally, then design authenticated storage and sync before using real spending data.
- [ ] Build working circle creation, invitations, contributions, and withdrawal proposals before presenting circles as functional.
- [ ] Define and document the asset whitelist and risk disclosures before implementing any allocation execution.
- [ ] Add accessibility, mobile-browser, and PWA/offline tests.
- [ ] Add automated frontend tests for spend rounding, category creation, investment settings, and ledger totals.

## Base Sepolia configuration notes

Base Sepolia uses chain ID `84532`. Configure the RPC endpoint and deployer credentials locally; never commit secrets. A future Foundry setup should read sensitive values from environment variables rather than hard-coding them in scripts.

Suggested local variables (values intentionally omitted):

```dotenv
BASE_SEPOLIA_RPC_URL=
DEPLOYER_PRIVATE_KEY=
TEST_TOKEN_ADDRESS=
```

The smart-contract and wallet integration items above are planned work, not capabilities of the current frontend.
