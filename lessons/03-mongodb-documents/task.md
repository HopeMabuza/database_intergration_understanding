# Lesson 03 — Task

Implement the watchlist functions in `watchlist.js`.

> **Note:** For integration testing against a real MongoDB, run `docker-compose up -d` first.  
> The test suite uses `mongodb-memory-server` so no Docker is needed for tests.

## Functions to implement

### `insertWatchlistEntry(db, { userId, address, label, tags })`
- Inserts a document into the `watchlists` collection
- `userId` and `address` are required
- `tags` is an optional array of strings (default `[]`)
- Returns the inserted document's `_id` as a string

### `getWatchlistByUser(db, userId)`
- Returns an array of all watchlist documents for the given userId
- Returns `[]` if none found

### `updateLabel(db, userId, address, newLabel)`
- Updates the `label` field on the matching document
- Returns `true` if a document was modified, `false` if not found

### `deleteEntry(db, userId, address)`
- Deletes the matching document
- Returns `true` if deleted, `false` if not found

## Edge cases

- Duplicate `(userId, address)` pair must throw (unique index)
- `getWatchlistByUser` for unknown user returns `[]`
- `updateLabel` for non-existent document returns `false`

## Run the tests

```bash
npm run lesson:03
```
