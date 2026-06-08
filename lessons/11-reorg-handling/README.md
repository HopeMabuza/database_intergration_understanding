# Lesson 11 — Reorg Handling

## The Core Concept

A blockchain reorganization (reorg) occurs when the canonical chain switches to a different fork. Blocks that were previously considered final are replaced by new canonical blocks at the same heights.

```
Before reorg:          After reorg (at block 8):
1-2-3-4-5-6-7-8-9-10  1-2-3-4-5-6-7-8'-9'-10'
                                    ↑ different hash
```

Blocks 8, 9, 10 are "orphaned" — they exist in your database but are no longer on the canonical chain. You must:

1. **Detect** the reorg: new block at height N has a different `parent_hash` than your stored block at N-1
2. **Roll back** all data derived from orphaned blocks (transactions, event logs, ownership updates)
3. **Re-index** from the canonical fork

### The rollback cascade

Because everything references `block_number`, rollback is a cascade delete or range DELETE:

```sql
-- Roll back all transfers from orphaned blocks
DELETE FROM erc20_transfers WHERE block_number >= ?;

-- Roll back ownership updates (harder — need history to reconstruct)
DELETE FROM nft_ownership WHERE block_number >= ?;
DELETE FROM nft_transfers WHERE block_number >= ?;

-- Delete orphaned blocks themselves
DELETE FROM blocks WHERE number >= ?;
```

### Reorg-safe design

A common production pattern is to never trust any block until it has N confirmations (N ≥ 6 for mainnet). The indexer only "finalizes" rows (moves them from a staging table to the main table) once the block is deep enough that a reorg is practically impossible.

---

## How This Maps to Real Blockchain Infrastructure

Reorgs happen. Etherscan shows "Uncle" blocks — orphaned blocks that were valid but not on the canonical chain. Every production indexer handles reorgs. The Graph Protocol's node software has a full reorg handler that detects parent_hash mismatches and triggers rollback automatically.

Services like Alchemy expose `eth_subscribe("newHeads")` which can deliver reorged blocks — you must detect the depth of the reorg and roll back accordingly.

### Why This Matters for Blockchain

Without reorg handling, your database will accumulate phantom data: transfers that "happened" but are no longer on the canonical chain, token balances that are wrong, NFT ownerships that are stale. Users will see incorrect data. Building correct reorg handling is what separates a reliable indexer from an unreliable one.

---

[Previous: Lesson 10](../10-onchain-offchain-sync/README.md) | [Next: Lesson 12](../12-full-indexer/README.md)
