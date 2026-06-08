# Lesson 10 — Task

Implement sync state tracking and gap detection in `sync.js`.

## Functions to implement

### `createDb()`
- Opens in-memory SQLite
- Creates `sync_state` table: `chain_id` (PK), `last_indexed` (INTEGER), `updated_at` (TEXT)
- Creates `indexed_blocks` table: `chain_id` + `number` (composite PK)
- Returns db instance

### `markBlockIndexed(db, chainId, blockNumber)`
- Records that the given block was successfully indexed
- Inserts into `indexed_blocks`
- Updates (or inserts) `sync_state` only if `blockNumber > current last_indexed`
- Returns void

### `getLastIndexed(db, chainId)`
- Returns the `last_indexed` value for the chain
- Returns `0` if no sync state exists yet

### `findGaps(db, chainId)`
- Scans `indexed_blocks` for the chain
- Returns an array of block numbers that are **missing** in the range `[min..max]`
- Returns `[]` if no blocks are indexed or range is contiguous

### `getResumePoint(db, chainId)`
- Returns `last_indexed + 1` — the next block number to index
- Returns `1` if nothing has been indexed yet

## Edge cases

- Marking block 5 after block 10 must NOT decrease `last_indexed`
- `findGaps` for a single block returns `[]`
- `findGaps` with no blocks returns `[]`

## Run the tests

```bash
npm run lesson:10
```
