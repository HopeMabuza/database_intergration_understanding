# Lesson 02 — Prisma Schema

## The Core Concept

Prisma is a **schema-first ORM** for Node.js and TypeScript. Instead of writing SQL by hand or mapping class decorators, you define your data model in a single `schema.prisma` file, then let Prisma generate a type-safe client.

```prisma
// prisma/schema.prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Wallet {
  id        Int      @id @default(autoincrement())
  address   String   @unique
  label     String?
  createdAt DateTime @default(now())

  linkedAddresses LinkedAddress[]
}
```

After writing the schema you run:

```bash
npx prisma migrate dev --name init
```

This creates a migration SQL file and applies it to your database. The Prisma Client is then generated and you get autocomplete-aware queries:

```js
const wallet = await prisma.wallet.findUnique({ where: { address: '0x...' } });
```

### Why schema-first wins in production

In raw SQL the schema lives in migration files and in your application code separately — they can drift. Prisma keeps a single source of truth: the `schema.prisma` file. Every migration is tracked, every query is typed. Refactoring a column name becomes a compiler error, not a runtime surprise.

### Relations

Prisma handles foreign keys through `@relation`. The `Wallet` model above has a one-to-many relationship with `LinkedAddress` — one wallet can have many child addresses. Prisma enforces referential integrity at the DB level.

---

## How This Maps to Real Blockchain Infrastructure

MetaMask and Rainbow both allow you to link multiple addresses under a single "account". That linkage is exactly the `Wallet → LinkedAddress` relation modeled here. Prisma-style schemas are common in blockchain startups because the type-safety prevents entire classes of bugs when handling address strings and numeric amounts.

### Why This Matters for Blockchain

Blockchain data has strict invariants: addresses are always 42-character hex strings, amounts are always non-negative. An ORM that enforces these at the type level catches bad data before it reaches the database. The migration system also means you can evolve your schema (add a `chainId` column, rename a field) with full rollback support — critical for production systems indexing live mainnet data.

---

[Previous: Lesson 01](../01-sql-basics/README.md) | [Next: Lesson 03](../03-mongodb-documents/README.md)
