# Lesson 11 — Task

Implement reorg detection and rollback in `reorg.js`.

## Functions to implement

### `createDb()`
- Opens in-memory SQLite with FK support
- Creates `blocks` table: `number` (PK), `hash`, `parent_hash`
- Creates `transactions` table: `hash` (PK), `block_number` (FK → blocks.number)
- Creates `erc20_transfers` table: `id` (PK AUTOINCREMENT), `block_number`, `tx_hash`, `token`, `from_address`, `to_address`, `value`
- Returns db instance

### `insertBlock(db, { number, hash, parentHash })`
- Inserts a block
- Returns block number

### `insertTransaction(db, { hash, blockNumber })`
- Inserts a transaction stub
- Returns hash

### `insertTransfer(db, { blockNumber, txHash, token, from, to, value })`
- Inserts a transfer
- Returns id

### `detectReorg(db, newBlock)`
- `newBlock`: `{ number, hash, parentHash }`
- Returns the reorg depth (how many blocks to roll back) if the stored block at `newBlock.number - 1` has a different hash than `newBlock.parentHash`
- Returns `0` if no reorg detected or if the previous block isn't stored

### `rollback(db, fromBlockNumber)`
- Deletes all rows in `blocks`, `transactions`, and `erc20_transfers` where `block_number >= fromBlockNumber` (or `number >= fromBlockNumber` for blocks)
- Executed as a single transaction — all or nothing
- Returns the number of blocks deleted

## Edge cases

- `rollback` must delete transfers AND transactions AND blocks — test all three
- `detectReorg` returns 0 when parent_hash matches
- `rollback` must be atomic (all tables rolled back or none)

## Run the tests

```bash
npm run lesson:11
```
