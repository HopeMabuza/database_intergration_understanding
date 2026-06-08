# Lesson 05 — Task

Implement the ERC-20 log parsing and storage functions in `indexer.js`.

## Functions to implement

### `createDb()`
- Opens in-memory SQLite
- Creates the `erc20_transfers` table (see README schema)
- Returns db instance

### `parseTransferLog(log)`
- `log`: `{ topics: string[], data: string, address: string }`
- Uses `ethers.Interface` to decode the Transfer event
- Returns `{ from, to, value }` where `value` is a string (BigInt.toString())
- Throws if the log is not a Transfer event

### `storeTransfer(db, { txHash, logIndex, token, from, to, value, blockNumber })`
- Inserts a row into `erc20_transfers`
- Returns the row's `id`
- Throws on duplicate `(txHash, logIndex)`

### `getTransfersByToken(db, token)`
- Returns all transfer rows for the given token address (array)

### `getTransfersByAddress(db, address)`
- Returns all transfers where `from_address = address` OR `to_address = address`

## Edge cases

- `parseTransferLog` with wrong `topics[0]` (not Transfer signature) must throw
- `storeTransfer` duplicate must throw (UNIQUE constraint)
- Values exceeding `Number.MAX_SAFE_INTEGER` must round-trip correctly as strings

## Run the tests

```bash
npm run lesson:05
```
