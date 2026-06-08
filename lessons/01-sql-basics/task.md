# Lesson 01 — Task

Implement the wallet database functions in `db.js`.

## Functions to implement

### `createDb()`
- Returns a `better-sqlite3` database instance opened in `:memory:` mode
- Creates the `wallets` table with columns: `id` (INTEGER PRIMARY KEY AUTOINCREMENT), `address` (TEXT NOT NULL UNIQUE), `label` (TEXT), `balance` (REAL NOT NULL DEFAULT 0), `created_at` (TEXT NOT NULL)

### `insertWallet(db, { address, label, balance, createdAt })`
- Inserts a wallet row
- `address` and `createdAt` are required; throw if missing
- Returns the inserted row's `id`

### `getWalletByAddress(db, address)`
- Returns the full wallet row for the given address
- Returns `null` if address not found

### `listWallets(db)`
- Returns all wallet rows ordered by `created_at` ASC

### `updateBalance(db, address, newBalance)`
- Updates the `balance` column for the given address
- Returns the number of rows changed (0 if address not found)

## Edge cases

- `insertWallet` with a duplicate address must throw (UNIQUE constraint)
- `getWalletByAddress` with an unknown address returns `null`, not `undefined`
- `updateBalance` on a non-existent address returns `0`

## Run the tests

```bash
npm run lesson:01
```

All 8 tests must pass before moving on.
