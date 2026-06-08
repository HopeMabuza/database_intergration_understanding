# Lesson 06 — Task

Implement NFT ownership tracking in `ownership.js`.

## Functions to implement

### `createDb()`
- Opens in-memory SQLite
- Creates `nft_ownership` and `nft_transfers` tables
- Returns db instance

### `applyTransfer(db, { tokenContract, tokenId, from, to, blockNumber, txHash, logIndex })`
- Inserts a row into `nft_transfers`
- Upserts `nft_ownership`: if `(tokenContract, tokenId)` exists update `owner` and `block_number`; otherwise insert
- Returns nothing (void)

### `getCurrentOwner(db, tokenContract, tokenId)`
- Returns the current owner address string
- Returns `null` if tokenId has never been seen

### `getTransferHistory(db, tokenContract, tokenId)`
- Returns all transfer rows for the token, ordered by `block_number` ASC

### `getNFTsByOwner(db, owner)`
- Returns all `nft_ownership` rows where `owner = address` (case-insensitive)

## Edge cases

- Mint event: `from = '0x0000000000000000000000000000000000000000'` — still apply normally
- Three transfers for same tokenId must result in one `nft_ownership` row (current owner only)
- `getCurrentOwner` for unknown tokenId returns `null`

## Run the tests

```bash
npm run lesson:06
```
