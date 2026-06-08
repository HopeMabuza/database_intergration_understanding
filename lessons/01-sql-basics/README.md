# Lesson 01 — SQL Basics

## The Core Concept

SQL (Structured Query Language) is the language of relational databases. A relational database stores data in tables — grids of rows and columns where every row has the same shape. You communicate with it by writing declarative statements: you say *what* you want, not *how* to fetch it.

The four fundamental operations are:

```sql
CREATE TABLE wallets (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  address   TEXT    NOT NULL UNIQUE,
  label     TEXT,
  balance   REAL    NOT NULL DEFAULT 0,
  created_at TEXT   NOT NULL
);

INSERT INTO wallets (address, label, balance, created_at)
VALUES ('0xABC...', 'Vitalik', 96000.5, '2024-01-01T00:00:00Z');

SELECT * FROM wallets WHERE address = '0xABC...';

UPDATE wallets SET balance = 97000 WHERE address = '0xABC...';
```

### Why `better-sqlite3`?

Node has multiple SQLite bindings. `better-sqlite3` stands out because it is **synchronous** — every query returns immediately without a callback or Promise. This makes the code simple and linear, which is ideal for learning. In production you would use an async driver or a full database server (Postgres), but synchronous SQLite is perfect for prototyping and tests.

### Constraints are contracts

`NOT NULL` means the database itself will reject any insert that omits that column. `UNIQUE` means the database guarantees no two rows share the same value. These constraints live in the schema, not in your application code — so they are enforced even if you query the DB directly from the terminal.

```sql
-- This will throw a UNIQUE constraint violation:
INSERT INTO wallets (address, ...) VALUES ('0xABC...', ...);
INSERT INTO wallets (address, ...) VALUES ('0xABC...', ...);
```

### Parameterised queries

Never concatenate user input into SQL strings — that's SQL injection. Always use placeholders:

```js
const row = db.prepare('SELECT * FROM wallets WHERE address = ?').get(address);
```

`better-sqlite3` uses `?` for positional parameters or `@name` for named ones.

---

## How This Maps to Real Blockchain Infrastructure

Etherscan's address page shows label, balance, and transaction count for any wallet. That data lives in a SQL table nearly identical to the one you're building here. Every blockchain explorer has a `wallets` or `accounts` table at its core.

Zerion and Rainbow label addresses ("Vitalik.eth", "Binance 14") using an off-chain label database — the `label` column in this lesson is exactly that.

### Why This Matters for Blockchain

Blockchain state is stored on-chain as a Merkle trie — great for trustless verification, terrible for fast queries. If you want to answer "what is the ETH balance of address X?" you need to either re-run the EVM (slow) or read from a pre-computed index (fast). Every production blockchain product — explorer, wallet, DeFi dashboard — maintains a SQL or NoSQL database that mirrors relevant on-chain state. This lesson is the foundation of that mirror.

---

[Next: Lesson 02 — Prisma Schema](../02-prisma-schema/README.md)
