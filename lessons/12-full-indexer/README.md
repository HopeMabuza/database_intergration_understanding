# Lesson 12 — Full Indexer

## The Core Concept

The full indexer wires every previous lesson together into a single, coherent pipeline:

```
RPC (mock) → parse block → parse txs → parse logs → persist (atomic transaction)
```

### The indexBlock function

```js
async function indexBlock(db, rawBlock) {
  // 1. Parse block header
  const block = parseBlock(rawBlock);

  // 2. Begin database transaction
  const persist = db.transaction(() => {
    insertBlock(db, block);

    for (const rawTx of rawBlock.transactions) {
      const tx = parseTx(rawTx, block.number);
      insertTransaction(db, tx);

      for (const log of rawTx.logs) {
        if (isERC20Transfer(log)) {
          const transfer = parseTransferLog(log);
          storeTransfer(db, { ...transfer, blockNumber: block.number, txHash: tx.hash });
        }
        if (isSwap(log)) {
          const swap = parseSwapLog(log);
          recordSwap(db, { ...swap, blockNumber: block.number });
        }
      }
    }

    markBlockIndexed(db, CHAIN_ID, block.number);
  });

  persist(); // atomic — all or nothing
}
```

The key insight: wrap everything in a single SQLite transaction. If any insert fails, the entire block is rolled back. You never end up with partial data — half a block's transactions written and the other half missing.

### Atomicity

SQLite's `db.transaction()` (from `better-sqlite3`) creates an immediate transaction. Any exception inside the function causes an automatic rollback. This is the same behavior as Postgres's `BEGIN; ... COMMIT;` / `ROLLBACK;`.

### The pipeline in production

In production you would replace the mock `rawBlock` with a real `eth_getBlockByNumber` RPC call. The rest of the pipeline — parsing, persisting, tracking sync state — stays identical. The database layer is the stable foundation; the RPC client is just the data source.

---

## How This Maps to Real Blockchain Infrastructure

This lesson is the architecture of a real indexer service. Production differences are:
- Multiple workers processing blocks in parallel
- A queue (Redis, SQS) coordinating which worker handles which block range
- Reorg detection running on every new block
- Monitoring and alerting on indexing lag

But the core logic — parse block, write to DB atomically, update sync state — is identical to what you've just built.

### Why This Matters for Blockchain

If you understand this lesson, you can build your own Etherscan, your own NFT indexer, your own DeFi analytics dashboard. The barrier to building blockchain data products is mostly understanding this pipeline. You now understand it.

---

[Previous: Lesson 11](../11-reorg-handling/README.md)
