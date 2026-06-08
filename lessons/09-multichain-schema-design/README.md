# Lesson 09 — Multi-chain Schema Design

## The Core Concept

Block number 18,000,000 on Ethereum mainnet is a completely different block from number 18,000,000 on Polygon. Without a `chain_id` column, your database cannot distinguish them.

### Adding chainId everywhere

Every table that stores chain-specific data must include `chain_id` as part of its primary key or unique constraint:

```sql
CREATE TABLE blocks (
  chain_id    INTEGER NOT NULL,
  number      INTEGER NOT NULL,
  hash        TEXT    NOT NULL,
  timestamp   INTEGER NOT NULL,
  PRIMARY KEY (chain_id, number)
);

CREATE TABLE erc20_transfers (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  chain_id     INTEGER NOT NULL,
  tx_hash      TEXT    NOT NULL,
  log_index    INTEGER NOT NULL,
  token        TEXT    NOT NULL,
  from_address TEXT    NOT NULL,
  to_address   TEXT    NOT NULL,
  value        TEXT    NOT NULL,
  block_number INTEGER NOT NULL,
  UNIQUE(chain_id, tx_hash, log_index)
);
```

`chain_id` is a standard — EIP-155 defines it. Ethereum mainnet = 1, Goerli = 5, Polygon = 137, Arbitrum = 42161.

### Querying across chains

```sql
-- All USDC transfers on Polygon (chainId 137)
SELECT * FROM erc20_transfers
WHERE chain_id = 137 AND token = '0x2791bca...';

-- Same address balance across all chains
SELECT chain_id, token, SUM(...) AS balance
FROM erc20_transfers
WHERE to_address = ?
GROUP BY chain_id, token;
```

### Key collision avoidance

Transaction hashes are *not* globally unique across chains. A hash collision between chains is theoretically possible and has happened in practice (on testnets sharing RPC providers). The `(chain_id, tx_hash, log_index)` unique constraint prevents double-storing even in collision scenarios.

---

## How This Maps to Real Blockchain Infrastructure

Zerion, DeBank, and Rainbow all support multi-chain portfolios. Their database schemas include `chain_id` (or a chain slug like `"ethereum"`, `"polygon"`) on every row. The Graph's hosted service treats each chain's subgraph as a separate deployment for exactly this reason.

### Why This Matters for Blockchain

Adding `chain_id` after the fact is painful — it requires migrating every existing row and updating every query. Building it in from the start is cheap. This lesson teaches you to think multi-chain from day one, the way any production blockchain product must.

---

[Previous: Lesson 08](../08-wallet-portfolio-queries/README.md) | [Next: Lesson 10](../10-onchain-offchain-sync/README.md)
