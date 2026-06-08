# Lesson 04 — Block & Transaction Storage

## The Core Concept

Blocks and transactions are the fundamental data units of any EVM blockchain. Before you can index event logs, NFT ownership, or DeFi pools, you need somewhere to store the raw blocks and transactions.

### Block schema

```sql
CREATE TABLE blocks (
  number      INTEGER PRIMARY KEY,
  hash        TEXT    NOT NULL UNIQUE,
  parent_hash TEXT    NOT NULL,
  timestamp   INTEGER NOT NULL,
  gas_used    INTEGER NOT NULL DEFAULT 0,
  gas_limit   INTEGER NOT NULL DEFAULT 0
);
```

`number` is the primary key — each block has a unique sequential number. `hash` is the Keccak-256 hash of the block header, used as a universal identifier across APIs and services. `parent_hash` points to the previous block, forming the chain.

### Transaction schema

```sql
CREATE TABLE transactions (
  hash         TEXT    PRIMARY KEY,
  block_number INTEGER NOT NULL REFERENCES blocks(number),
  from_address TEXT    NOT NULL,
  to_address   TEXT,
  value        TEXT    NOT NULL DEFAULT '0',
  gas_used     INTEGER NOT NULL DEFAULT 0,
  status       INTEGER NOT NULL DEFAULT 1
);
```

`value` is stored as TEXT because EVM amounts are 256-bit integers — JavaScript's `Number` can't represent them exactly. Use `BigInt` or store as string.

`block_number` is a foreign key to `blocks`. Every transaction belongs to exactly one block.

`to_address` is nullable — contract creation transactions have no `to` address.

### Querying patterns

```js
// All transactions in block 18,000,000
db.prepare('SELECT * FROM transactions WHERE block_number = ?').all(18000000);

// A transaction by hash
db.prepare('SELECT * FROM transactions WHERE hash = ?').get(txHash);
```

---

## How This Maps to Real Blockchain Infrastructure

This is literally what Etherscan stores. Their backend has tables for blocks and transactions; when you search a transaction hash on Etherscan, it runs the equivalent of `SELECT * FROM transactions WHERE hash = ?`. The value, gas, and status fields are displayed directly from the database.

Alchemy and Infura cache block and transaction data in databases structured like this to serve `eth_getBlockByNumber` and `eth_getTransactionByHash` responses without hitting a full node every time.

### Why This Matters for Blockchain

Raw RPC calls are slow. Fetching a block from an Ethereum node takes 100–500 ms. A SQL query against a pre-indexed database takes < 1 ms. Every blockchain product that needs performance indexes raw block and transaction data locally. This lesson is step one of that indexing pipeline.

---

[Previous: Lesson 03](../03-mongodb-documents/README.md) | [Next: Lesson 05](../05-erc20-transfer-logs/README.md)
