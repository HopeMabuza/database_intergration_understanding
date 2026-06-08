# Prompt — Generate blockchain-db-integration Repo

> Paste everything below the horizontal rule into a fresh Claude conversation.
> Claude will produce a `SETUP.md` file.
> Save `SETUP.md` into a new empty folder: `~/ABC/blockchain-db-integration/`
> Open that folder in Claude Code and say:
> **"Execute SETUP.md — create every file listed in it, then run `npm install`"**
> For Lesson 03 only, also run `docker-compose up -d` before starting that lesson.

---

Create a complete learning repository called `blockchain-db-integration` as a markdown
execution plan. When I give this file to Claude Code and say "execute this", it should
create the entire repo from scratch.

The repo teaches **database integration with a blockchain focus** — the same way
`server-understanding` teaches servers. Same structure: numbered lessons under
`lessons/NN-topic/`, each with README.md (theory), task.md (spec), an implementation
file the learner edits, and a test file they must not edit. Tests are the source of truth.

---

## Repo structure to create

```
blockchain-db-integration/
  README.md
  package.json
  jest.setup.js
  .gitignore
  .env.example
  docker-compose.yml
  lessons/
    01-sql-basics/
    02-prisma-schema/
    03-mongodb-documents/
    04-block-and-tx-storage/
    05-erc20-transfer-logs/
    06-nft-ownership-indexing/
    07-defi-swaps-and-pools/
    08-wallet-portfolio-queries/
    09-multichain-schema-design/
    10-onchain-offchain-sync/
    11-reorg-handling/
    12-full-indexer/
```

---

## Main README.md — full spec

The root README.md must contain all of the following sections:

### Title and tagline
"Blockchain Database Integration — Learning Path"
Tagline: "Learn to store, query, and index blockchain data using SQL, Prisma, MongoDB,
and Knex — structured lessons with tests."

### What you will build
A paragraph explaining that by the end the learner will have built a working blockchain
data indexer that:
- Parses raw blocks, transactions, and event logs from an EVM node
- Stores them in a relational database with a production-grade schema
- Supports multi-chain data (Ethereum, Polygon, etc.)
- Handles block reorgs by rolling back and re-indexing orphaned data
- Exposes wallet portfolio queries (balances, top holders, transfer history)

This is the database layer behind products like Etherscan, Zerion, OpenSea, and
Uniswap's analytics dashboard.

### Prerequisites
- Node.js v18 or higher
- npm v9 or higher
- Docker and Docker Compose (required for Lesson 03 MongoDB only)
- No blockchain node required — all lessons use mock/fixture data

### One-time setup
Step-by-step commands:
```bash
git clone <repo>
cd blockchain-db-integration
npm install
```
Then for MongoDB (Lesson 03 only):
```bash
docker-compose up -d
```
Explain that docker-compose starts a single MongoDB container on port 27017.
All other lessons use SQLite in-memory — no Docker needed.

### How lessons work
Same explanation style as server-understanding README:
- Every lesson lives in `lessons/NN-topic/`
- README.md = theory, read first
- task.md = exact spec of what to implement
- implementation file = edit this
- test file = do not edit, tests are source of truth
- Run a lesson: `npm run lesson:01`
- All tests green → move to next lesson

### Environment variables
Explain `.env.example` — copy to `.env` before running lessons that need it.
Show the variables: MONGODB_URI, DATABASE_URL (for Prisma).

### Curriculum table
Full table with all 12 lessons, track (Web2/Web3), and core concept — same as
specified in the curriculum section below.

### What you'll have at the end
Close with a paragraph on the real-world shape of what was built — the indexer
pattern is used by every blockchain explorer and DeFi analytics product.

---

## docker-compose.yml spec

Create a `docker-compose.yml` that:
- Defines a single service: `mongodb`
- Uses image `mongo:7`
- Maps port `27017:27017`
- Sets environment variables `MONGO_INITDB_DATABASE=blockchain_db`
- Mounts a named volume `mongo_data` for persistence
- Includes a `healthcheck` using `mongosh --eval "db.adminCommand('ping')"`
- Defines the named volume at the bottom

Keep it minimal — one service, no unnecessary config.

---

## .env.example spec

```
# MongoDB connection string — used in Lesson 03
MONGODB_URI=mongodb://localhost:27017/blockchain_db

# Prisma database URL — used in Lesson 02
DATABASE_URL=file:./dev.db
```

---

## Curriculum — 3 Web2 lessons + 9 Web3 lessons

| # | Lesson | Track | Core concept |
|---|--------|-------|--------------|
| 01 | SQL Basics | Web2 | Raw SQL with `better-sqlite3` — CREATE TABLE, INSERT, SELECT, WHERE using wallet and account data |
| 02 | Prisma Schema | Web2 | Schema-first ORM, type-safe queries, `prisma migrate`, seeding — schema models wallets and linked addresses |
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

## Dependencies

- `better-sqlite3` — synchronous SQLite for lessons 01 and 04–12
- `knex` — query builder used in lessons 04–12
- `prisma` + `@prisma/client` — used in lesson 02
- `mongodb` — native driver used in lesson 03
- `mongodb-memory-server` — in-memory MongoDB for lesson 03 tests (devDep)
- `ethers` — ABI decoding and log parsing in lessons 05–12
- `zod` — input validation before DB writes, introduced in lesson 05
- `dotenv`
- Jest + `supertest` (devDeps)

---

## Per-lesson content requirements

For EVERY lesson generate:

1. **README.md** — deep theory with code snippets. Must include:
   - The core concept explained from first principles
   - How it maps to real blockchain infrastructure (Etherscan, OpenSea, Uniswap, The Graph)
   - A "Why this matters for blockchain" paragraph at the end
   - Links to next and previous lesson

2. **task.md** — exact spec:
   - Every function signature to implement
   - Input/output contracts and edge cases
   - Ends with the test run command `npm run lesson:NN`

3. **Implementation stub file** (e.g. `db.js`, `indexer.js`) — exported functions with
   `throw new Error('not implemented')` bodies, correct signatures already in place

4. **Test file** (`*.test.js`) — complete Jest suite:
   - Uses in-memory SQLite (`:memory:`) or `mongodb-memory-server` — no real DB connections
   - `beforeEach` creates schema fresh, `afterEach` tears down
   - Covers happy path, edge cases, and error cases from task.md
   - Self-contained — no network calls, no external services

---

## Lesson-specific test guidance

**Lesson 01** — insert wallet rows (address, label, created_at), select by address,
handle address not found, enforce unique constraint on address

**Lesson 02** — run `prisma migrate deploy` against SQLite test DB, assert Wallet and
LinkedAddress models exist, test type-safe insert and findUnique

**Lesson 03** — use `mongodb-memory-server`, insert watchlist documents, query by
userId, update label, assert document structure

**Lesson 04** — insert a mock block and 3 transactions, assert retrieval by txHash and
by blockNumber, assert foreign key between tx and block

**Lesson 05** — feed a hard-coded Transfer log hex string, assert parsed from/to/value
match expected values, assert stored correctly in `erc20_transfers` table

**Lesson 06** — feed 3 ERC-721 Transfer events for same tokenId (mint → transfer →
transfer), assert current owner is last recipient, assert full history is 3 rows

**Lesson 07** — insert 5 Swap events for a pool, assert price aggregation (VWAP),
assert pool reserve state updates correctly on each swap

**Lesson 08** — seed 20 ERC-20 transfer rows across 3 addresses and 2 tokens, assert
balance per address per token, assert top holders list, assert net inflow/outflow

**Lesson 09** — insert identical block numbers for chainId 1 and chainId 137, assert
no collision, assert chain-scoped queries return only the correct chain's rows

**Lesson 10** — simulate a gap in indexed blocks (1–10, skip 11–15, 16–20), assert
the sync tracker detects the gap and returns the correct resume point

**Lesson 11** — insert blocks 1–10, then simulate a reorg at block 8 (new canonical
8–10), assert orphaned rows are deleted and new canonical rows replace them

**Lesson 12** — feed a mock `block` object with 2 txs, each tx having 1 Transfer log
and 1 Swap log, assert all rows land in correct tables inside a single transaction,
assert nothing is persisted if any insert fails

---

## Threading blockchain context through Web2 lessons

Lesson 01 must use wallet addresses and ETH balances as example data — not generic
"users" or "products". Basic SQL should feel like blockchain tooling from line one.

Lesson 02 Prisma schema must model: Wallet, LinkedAddress, WatchlistEntry — real
entities a blockchain app would have.

Lesson 03 MongoDB documents must store address labels and user watchlists — the
off-chain metadata layer that products like Etherscan and Zerion maintain alongside
their indexed on-chain data.

---

## Output format

Produce a single markdown file called `SETUP.md`.

Structure it as a sequence of `### File: path/to/file` sections, each followed by a
fenced code block containing the complete file content. No placeholders, no TODOs —
every file fully written out.

At the very top of SETUP.md include this instruction block for Claude Code:

> For each ### File section below, create the file at the listed path with exactly the
> content in the code block. Create all parent directories as needed. After all files
> are created, run `npm install` in the repo root.

Make SETUP.md entirely self-contained. Claude Code should be able to execute it with
zero clarifying questions.
