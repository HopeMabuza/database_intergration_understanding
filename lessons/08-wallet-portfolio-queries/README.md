# Lesson 08 — Wallet Portfolio Queries

## The Core Concept

A wallet's token balance is not stored anywhere as a single value. It is derived by aggregating the transfer history: sum all incoming transfers, subtract all outgoing ones.

```sql
SELECT
  token,
  SUM(CASE WHEN to_address = ? THEN CAST(value AS REAL) ELSE 0 END) -
  SUM(CASE WHEN from_address = ? THEN CAST(value AS REAL) ELSE 0 END) AS balance
FROM erc20_transfers
WHERE (to_address = ? OR from_address = ?)
GROUP BY token;
```

This is exactly how on-chain balance is derived — it's the same logic the EVM uses internally, just moved into a SQL query.

### Top holders

```sql
SELECT
  to_address AS address,
  SUM(CAST(value AS REAL)) AS total_in
FROM erc20_transfers
WHERE token = ?
GROUP BY to_address
ORDER BY total_in DESC
LIMIT 10;
```

This query is expensive on raw transfer data — it's why token analytics dashboards maintain pre-aggregated balance tables that are updated incrementally rather than recomputed from scratch.

### Aggregation patterns

SQL aggregations — `SUM`, `COUNT`, `GROUP BY`, `HAVING` — are the core tool for blockchain analytics. They convert a log of events (transfers, swaps, mints) into meaningful metrics (balances, volumes, holder counts).

```sql
-- Net flow for an address across all tokens
SELECT
  token,
  SUM(CASE WHEN to_address = ? THEN CAST(value AS REAL) ELSE -CAST(value AS REAL) END) AS net_flow
FROM erc20_transfers
WHERE to_address = ? OR from_address = ?
GROUP BY token;
```

---

## How This Maps to Real Blockchain Infrastructure

Zerion's portfolio page is exactly this: for a given wallet address, compute the balance of every ERC-20 token by summing transfers. They run this query against millions of rows for mainnet.

Etherscan's "Token Holders" tab for any ERC-20 is the top-holders query. The numbers update as new transfers are indexed.

### Why This Matters for Blockchain

Balance is derived data. Every "portfolio tracker" is fundamentally an aggregation engine over a transfers table. Understanding this lets you build your own in an afternoon — and spot when existing tools are wrong (they often are, because reorgs and edge cases cause discrepancies).

---

[Previous: Lesson 07](../07-defi-swaps-and-pools/README.md) | [Next: Lesson 09](../09-multichain-schema-design/README.md)
