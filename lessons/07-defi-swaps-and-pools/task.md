# Lesson 07 — Task

Implement DeFi swap storage and pool state in `swaps.js`.

## Functions to implement

### `createDb()`
- Opens in-memory SQLite
- Creates two tables:
  - `swaps`: `id`, `pool`, `sender`, `amount0_in`, `amount1_in`, `amount0_out`, `amount1_out`, `block_number`, `tx_hash`, `log_index` (UNIQUE on tx_hash+log_index)
  - `pool_state`: `pool` (PRIMARY KEY), `reserve0`, `reserve1`, `last_block`
- Returns db instance

### `recordSwap(db, { pool, sender, amount0In, amount1In, amount0Out, amount1Out, blockNumber, txHash, logIndex })`
- All amounts are strings (BigInt-safe)
- Inserts into `swaps`
- Returns the row id

### `updatePoolState(db, { pool, reserve0, reserve1, blockNumber })`
- Upserts `pool_state`
- Returns void

### `getPoolState(db, pool)`
- Returns `{ pool, reserve0, reserve1, last_block }` or `null`

### `getSwapsByPool(db, pool)`
- Returns all swap rows for the pool ordered by `block_number` ASC

### `computeVWAP(db, pool)`
- Computes VWAP of token1 per token0 across all swaps where `amount0_in > 0`
- Formula: `sum(amount0_in * (amount1_out / amount0_in)) / sum(amount0_in)` — use floating point
- Returns a JS `number` or `null` if no qualifying swaps

## Edge cases

- Duplicate `(txHash, logIndex)` must throw
- `getPoolState` for unknown pool returns `null`
- `computeVWAP` with no swaps returns `null`

## Run the tests

```bash
npm run lesson:07
```
