# Lesson 12 — Task

Implement the full indexer in `indexer.js`.

## Functions to implement

### `createDb()`
- Opens in-memory SQLite with FK support
- Creates all required tables:
  - `blocks`: `number` (PK), `hash`, `parent_hash`, `timestamp`
  - `transactions`: `hash` (PK), `block_number` (FK), `from_address`, `to_address`, `value`
  - `erc20_transfers`: `id`, `block_number`, `tx_hash`, `log_index`, `token`, `from_address`, `to_address`, `value` (UNIQUE tx_hash+log_index)
  - `swaps`: `id`, `block_number`, `tx_hash`, `log_index`, `pool`, `amount0_in`, `amount1_out` (UNIQUE tx_hash+log_index)
  - `sync_state`: `chain_id` (PK), `last_indexed`
- Returns db instance

### `indexBlock(db, rawBlock, chainId)`
- `rawBlock`: `{ number, hash, parentHash, timestamp, transactions: [{ hash, from, to, value, logs: [{ topics, data, address, logIndex }] }] }`
- Parses and persists the block, all its transactions, and all event logs — **atomically** (single SQLite transaction)
- Identifies Transfer logs by `topics[0] === keccak256("Transfer(address,address,uint256)")`
- Identifies Swap logs by `topics[0] === keccak256("Swap(address,uint256,uint256,uint256,uint256,address)")`
- Updates `sync_state` for the chainId inside the same transaction
- Returns `{ blocksInserted: 1, txsInserted: N, transfersInserted: M, swapsInserted: K }`

## Atomicity requirement

If any insert inside `indexBlock` throws, **nothing** must be committed to the database. Test this by passing a malformed log that causes a parse error and asserting the database remains empty.

## Run the tests

```bash
npm run lesson:12
```
