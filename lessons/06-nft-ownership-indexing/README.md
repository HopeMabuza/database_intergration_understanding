# Lesson 06 — NFT Ownership Indexing

## The Core Concept

ERC-721 is the standard for non-fungible tokens (NFTs). Like ERC-20, ownership changes are recorded via Transfer events:

```solidity
event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
```

The key difference: `tokenId` is indexed (part of `topics`), and unlike ERC-20, there is no `value` field. Each token is unique — you either own it or you don't.

### The ownership model

NFT ownership is not stored on-chain as a lookup table. The ERC-721 contract maintains an internal mapping, but querying it for thousands of tokens is expensive. Indexers track ownership by replaying Transfer events:

- **Mint**: `from = 0x000...0` (zero address) → token created, `to` is the first owner
- **Transfer**: `from` loses ownership, `to` gains it
- **Burn**: `to = 0x000...0` → token destroyed

### Two tables: current ownership + transfer history

```sql
CREATE TABLE nft_ownership (
  token_contract TEXT    NOT NULL,
  token_id       TEXT    NOT NULL,
  owner          TEXT    NOT NULL,
  block_number   INTEGER NOT NULL,
  PRIMARY KEY (token_contract, token_id)
);

CREATE TABLE nft_transfers (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  token_contract TEXT    NOT NULL,
  token_id       TEXT    NOT NULL,
  from_address   TEXT    NOT NULL,
  to_address     TEXT    NOT NULL,
  block_number   INTEGER NOT NULL,
  tx_hash        TEXT    NOT NULL,
  log_index      INTEGER NOT NULL,
  UNIQUE(tx_hash, log_index)
);
```

`nft_ownership` holds *current* state — one row per `(contract, tokenId)`, upserted on every Transfer. `nft_transfers` holds the full history.

### Upsert pattern

```sql
INSERT INTO nft_ownership (token_contract, token_id, owner, block_number)
VALUES (?, ?, ?, ?)
ON CONFLICT(token_contract, token_id) DO UPDATE SET
  owner = excluded.owner,
  block_number = excluded.block_number;
```

SQLite's `ON CONFLICT ... DO UPDATE` lets you insert-or-replace in a single statement.

---

## How This Maps to Real Blockchain Infrastructure

OpenSea's ownership data is built exactly like this. When you look up who owns a CryptoPunk or a Bored Ape, OpenSea queries a table like `nft_ownership` indexed by `(contract, tokenId)`. The full transfer history tab is backed by `nft_transfers`.

LooksRare, Blur, and every other NFT marketplace maintains the same indexes. The Graph's ERC-721 subgraphs automate this pattern for any contract.

### Why This Matters for Blockchain

On-chain calls to `ownerOf(tokenId)` are limited to one token at a time and require a live RPC connection. An indexed ownership table lets you query "all NFTs owned by address X across 10 contracts" in a single SQL query — something that would require thousands of RPC calls without it.

---

[Previous: Lesson 05](../05-erc20-transfer-logs/README.md) | [Next: Lesson 07](../07-defi-swaps-and-pools/README.md)
