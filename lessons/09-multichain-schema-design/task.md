# Lesson 09 — Task

Implement multi-chain aware storage in `multichain.js`.

## Functions to implement

### `createDb()`
- Opens in-memory SQLite
- Creates `blocks` table: `chain_id` + `number` as composite PK, plus `hash`, `timestamp`
- Creates `erc20_transfers` table with `chain_id`, `tx_hash`, `log_index` (UNIQUE on chain_id+tx_hash+log_index), `token`, `from_address`, `to_address`, `value`, `block_number`
- Returns db instance

### `insertBlock(db, { chainId, number, hash, timestamp })`
- Inserts a block row
- Throws on duplicate `(chainId, number)`

### `insertTransfer(db, { chainId, txHash, logIndex, token, from, to, value, blockNumber })`
- Inserts a transfer row
- Throws on duplicate `(chainId, txHash, logIndex)`

### `getBlocksByChain(db, chainId)`
- Returns all blocks for the given chainId ordered by `number` ASC

### `getTransfersByChain(db, chainId)`
- Returns all transfers for the given chainId

### `getBalanceByChain(db, address)`
- Returns array of `{ chainId, token, balance }` aggregated from transfers
- Balance = totalIn - totalOut (as numbers)
- Only include where balance > 0

## Edge cases

- Same block number on different chains must NOT collide (composite PK)
- Same tx_hash on different chains must NOT collide (chain_id in unique constraint)
- Queries must be chain-scoped (getBlocksByChain(1) must not return chainId=137 rows)

## Run the tests

```bash
npm run lesson:09
```
