# Lesson 03 — MongoDB Documents

## The Core Concept

MongoDB is a **document database**. Instead of rows in a table, data is stored as BSON documents — essentially JSON objects with types. A collection is the MongoDB analogue of a SQL table, but documents within the same collection don't need to share an identical shape.

```js
// Insert a watchlist document
await db.collection('watchlists').insertOne({
  userId: 'user_42',
  address: '0xd8dA...',
  label: 'Vitalik',
  tags: ['whale', 'defi'],
  addedAt: new Date(),
});
```

Notice that `tags` is an array embedded directly in the document. In SQL this would require a separate `watchlist_tags` join table. MongoDB's flexible schema lets you embed related data in one place.

### When to use a document database

SQL shines when data is highly structured and relational — blocks, transactions, and event logs have rigid schemas. MongoDB shines for flexible, user-generated data where the shape varies: address labels, user settings, notification preferences, annotations. Blockchain products like Etherscan and Zerion use a mix of both.

### Indexing in MongoDB

```js
await db.collection('watchlists').createIndex({ userId: 1 });
await db.collection('watchlists').createIndex({ userId: 1, address: 1 }, { unique: true });
```

The `{ userId: 1 }` means ascending index on `userId`. Without an index, MongoDB does a full collection scan. With it, queries like `find({ userId: '...' })` are O(log n).

### Querying

```js
// Find all watchlist entries for a user
const entries = await db.collection('watchlists').find({ userId: 'user_42' }).toArray();

// Update a label
await db.collection('watchlists').updateOne(
  { userId: 'user_42', address: '0xd8dA...' },
  { $set: { label: 'Buterin' } }
);
```

---

## How This Maps to Real Blockchain Infrastructure

Etherscan's "Name Tags" and "Labels" features are a perfect example: they store off-chain metadata (human-readable names for addresses) alongside their indexed on-chain data. This off-chain metadata layer is often a document store because the schema varies — some addresses have labels, some have tags, some have social links, some have none.

Zerion's portfolio tracker similarly stores user watchlists and custom labels in a flexible document format.

### Why This Matters for Blockchain

Not everything interesting in a blockchain product is on-chain. User preferences, address annotations, portfolio groupings, and alert settings are all off-chain. A document database is the natural fit for this layer because users add arbitrary fields and the shape evolves continuously. You need both SQL (for the indexed on-chain data) and a document store (for the flexible off-chain metadata) in a complete blockchain data product.

---

[Previous: Lesson 02](../02-prisma-schema/README.md) | [Next: Lesson 04](../04-block-and-tx-storage/README.md)
