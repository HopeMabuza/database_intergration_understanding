# Lesson 08 — Task

Implement portfolio query functions in `portfolio.js`.

## Functions to implement

### `createDb()`
- Opens in-memory SQLite
- Creates `erc20_transfers` table: `id`, `tx_hash`, `log_index`, `token`, `from_address`, `to_address`, `value` (TEXT), `block_number`
- Returns db instance

### `seedTransfer(db, { txHash, logIndex, token, from, to, value, blockNumber })`
- Inserts a transfer row (for test setup — no need to validate duplicates strictly here)
- Returns row id

### `getBalances(db, address)`
- Returns an array of `{ token, balance }` objects for the given address
- `balance` is a JS number (you can use REAL arithmetic in SQL)
- Only include tokens where balance > 0

### `getTopHolders(db, token, limit = 10)`
- Returns top `limit` holders of `token` by total incoming value
- Returns array of `{ address, totalIn }` ordered DESC
- Note: `totalIn` is sum of all incoming transfers, not net balance

### `getNetFlow(db, address)`
- Returns array of `{ token, netFlow }` for the address
- `netFlow` = total received - total sent (per token)
- Include all tokens, even if netFlow is negative

## Run the tests

```bash
npm run lesson:08
```
