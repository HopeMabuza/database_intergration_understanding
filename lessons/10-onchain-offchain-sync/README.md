# Lesson 10 — On-chain / Off-chain Sync

## The Core Concept

An indexer is not a one-shot process. It runs continuously: poll for new blocks, index them, store progress. When it restarts after a crash or downtime, it needs to know where it left off.

### The sync tracker table

```sql
CREATE TABLE sync_state (
  chain_id        INTEGER PRIMARY KEY,
  last_indexed    INTEGER NOT NULL DEFAULT 0,
  updated_at      TEXT    NOT NULL
);
```

After indexing each block, the indexer updates `last_indexed`. On startup it reads this value and resumes from `last_indexed + 1`.

### Gap detection

If the indexer crashed partway through a range (blocks 1–10 done, 11–15 skipped, 16–20 done), the tracker only knows about the last contiguous block it successfully processed. A gap detector can scan the `blocks` table to find missing block numbers:

```sql
-- Find gaps in indexed blocks
WITH RECURSIVE seq(n) AS (
  SELECT min(number) FROM blocks WHERE chain_id = ?
  UNION ALL
  SELECT n + 1 FROM seq WHERE n < (SELECT max(number) FROM blocks WHERE chain_id = ?)
)
SELECT n AS missing_block
FROM seq
WHERE n NOT IN (SELECT number FROM blocks WHERE chain_id = ?);
```

Or more practically: sort the indexed block numbers and find the first gap.

### Idempotent indexing

A well-designed indexer can safely re-index blocks it already has. The `ON CONFLICT` / `INSERT OR IGNORE` patterns from earlier lessons mean re-inserting a block or transfer is a no-op rather than an error.

---

## How This Maps to Real Blockchain Infrastructure

Every production indexer — whether it's a custom service, The Graph node, or a block explorer backend — has a sync state tracker. It is the mechanism that makes indexers restartable. Without it, every restart would require re-indexing from genesis (millions of blocks).

Goldsky, Subquery, and similar blockchain indexing platforms expose "indexing progress" dashboards that are reading exactly this kind of sync state table.

### Why This Matters for Blockchain

Blockchain data is immutable — blocks don't change once confirmed (ignoring reorgs). But your indexer can crash, your database can have partial writes, and gaps can appear. Tracking sync state and detecting gaps is what separates a toy indexer from a production one.

---

[Previous: Lesson 09](../09-multichain-schema-design/README.md) | [Next: Lesson 11](../11-reorg-handling/README.md)
