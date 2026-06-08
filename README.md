# Blockchain Database Integration — Learning Path

> Learn to store, query, and index blockchain data using SQL, Prisma, MongoDB, and Knex — structured lessons with tests.

## What You Will Build

By the end of this course you will have built a working blockchain data indexer. It will parse raw blocks, transactions, and event logs from an EVM node and store them in a relational database with a production-grade schema. The indexer supports multi-chain data (Ethereum, Polygon, and beyond), handles block reorgs by rolling back and re-indexing orphaned data, and exposes wallet portfolio queries — balances, top holders, and transfer history.

This is the database layer behind products like Etherscan, Zerion, OpenSea, and Uniswap's analytics dashboard. Every time you see a wallet's token history or an NFT's ownership timeline, a system like this is running underneath it.

---

## Prerequisites

- Node.js v18 or higher
- npm v9 or higher
- Docker and Docker Compose (required for Lesson 03 — MongoDB — only)
- No blockchain node required — all lessons use mock/fixture data

---

## One-Time Setup

```bash
git clone <repo>
cd blockchain-db-integration
npm install
```

For MongoDB (Lesson 03 only):

```bash
docker-compose up -d
```

`docker-compose` starts a single MongoDB container listening on port 27017. All other lessons use SQLite in-memory — no Docker needed.

---

## How Lessons Work

Every lesson lives in `lessons/NN-topic/`:

| File | Purpose |
|------|---------|
| `README.md` | Theory — read this first |
| `task.md` | Exact spec of what to implement |
| implementation file | **Edit this** — functions with `throw new Error('not implemented')` |
| `*.test.js` | **Do not edit** — tests are the source of truth |

Run a single lesson:

```bash
npm run lesson:01
```

All tests green → move to the next lesson.

---

## Environment Variables

Copy `.env.example` to `.env` before running lessons that require it:

```bash
cp .env.example .env
```

Variables used:

```
MONGODB_URI=mongodb://localhost:27017/blockchain_db   # Lesson 03
DATABASE_URL=file:./dev.db                           # Lesson 02 (Prisma)
```

---

## Curriculum

| # | Lesson | Track | Core Concept |
|---|--------|-------|--------------|
| 01 | SQL Basics | Web2 | Raw SQL with `better-sqlite3` — CREATE TABLE, INSERT, SELECT, WHERE using wallet and account data |
| 02 | Prisma Schema | Web2 | Schema-first ORM, type-safe queries, `prisma migrate`, seeding — models wallets and linked addresses |
| 03 | MongoDB Documents | Web2 | Document model, collections, flexible schema — store user watchlists and address labels |
| 04 | Block & Tx Storage | Web3 | Schema design for blocks and transactions, store by hash, query by block number |
| 05 | ERC-20 Transfer Logs | Web3 | Parse Transfer event topics + ABI-encoded data with ethers, store from/to/value/token |
| 06 | NFT Ownership Indexing | Web3 | ERC-721 Transfer events, ownership table, current owner queries, transfer history |
| 07 | DeFi Swaps & Pools | Web3 | Store Uniswap-style Swap events and pool state, price history aggregation |
| 08 | Wallet Portfolio Queries | Web3 | Aggregation queries — ERC-20 balances per address, top holders, net flow |
| 09 | Multi-chain Schema Design | Web3 | Add chainId to every table, query across chains, avoid cross-chain key collisions |
| 10 | On-chain / Off-chain Sync | Web3 | Sync pattern — track last indexed block, detect gaps, resume after downtime |
| 11 | Reorg Handling | Web3 | Detect block reorgs, roll back orphaned rows, re-index the canonical chain |
| 12 | Full Indexer | Web3 | Wire everything together — RPC → parse block → persist txs + logs + state atomically |

---

## What You'll Have at the End

After completing all twelve lessons you will have implemented the core of a production blockchain indexer from scratch. The indexer pattern — poll new blocks, parse events, write to a structured database, handle reorgs — is used by every blockchain explorer and DeFi analytics product in existence. Etherscan runs it at massive scale. The Graph Protocol makes it programmable. OpenSea's ownership tables are built exactly like Lesson 06. Understanding this layer makes you dangerous: you can build your own analytics, your own explorer, your own portfolio tracker — and you'll know what's happening under the hood when you use someone else's.
