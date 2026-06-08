# Lesson 02 — Task

Implement the Prisma-based wallet functions in `client.js`.

## Schema (already provided in `prisma/schema.prisma`)

```prisma
model Wallet {
  id              Int            @id @default(autoincrement())
  address         String         @unique
  label           String?
  createdAt       DateTime       @default(now())
  linkedAddresses LinkedAddress[]
}

model LinkedAddress {
  id        Int    @id @default(autoincrement())
  address   String @unique
  walletId  Int
  wallet    Wallet @relation(fields: [walletId], references: [id])
}

model WatchlistEntry {
  id        Int    @id @default(autoincrement())
  userId    String
  address   String
  note      String?
  @@unique([userId, address])
}
```

## Functions to implement

### `createWallet(prisma, { address, label })`
- Creates a Wallet record
- Returns the created Wallet object (including `id` and `createdAt`)

### `findWalletByAddress(prisma, address)`
- Returns the Wallet with matching address (include `linkedAddresses`)
- Returns `null` if not found

### `linkAddress(prisma, walletId, childAddress)`
- Creates a LinkedAddress row linked to the given walletId
- Returns the LinkedAddress object

### `addToWatchlist(prisma, { userId, address, note })`
- Creates a WatchlistEntry
- Returns the entry object

## Edge cases

- Duplicate wallet address must throw (Prisma unique constraint error)
- `findWalletByAddress` for unknown address returns `null`
- Duplicate `(userId, address)` watchlist entry must throw

## Run the tests

```bash
npm run lesson:02
```
