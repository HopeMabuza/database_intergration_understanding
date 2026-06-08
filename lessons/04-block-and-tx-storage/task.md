# Lesson 04 — Task

Implement the block and transaction storage functions in `storage.js`.

## Functions to implement

### `createDb()`
- Opens an in-memory SQLite database
- Creates the `blocks` and `transactions` tables with the schema from the README
- Returns the db instance

### `insertBlock(db, block)`
- `block`: `{ number, hash, parentHash, timestamp, gasUsed, gasLimit }`
- Inserts the block row
- Returns the block number

### `insertTransaction(db, tx)`
- `tx`: `{ hash, blockNumber, fromAddress, toAddress, value, gasUsed, status }`
- Inserts the transaction row
- Returns the tx hash

### `getBlockByNumber(db, number)`
- Returns the full block row or `null`

### `getTransactionByHash(db, hash)`
- Returns the full tx row or `null`

### `getTransactionsByBlock(db, blockNumber)`
- Returns all transaction rows for the given block number (array, possibly empty)

## Edge cases

- `insertTransaction` with a `blockNumber` that doesn't exist in `blocks` must throw (FK constraint — enable foreign keys with `db.pragma('foreign_keys = ON')`)
- `getBlockByNumber` for unknown block returns `null`
- `getTransactionByHash` for unknown hash returns `null`

## Run the tests

```bash
npm run lesson:04
```
