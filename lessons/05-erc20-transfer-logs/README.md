# Lesson 05 — ERC-20 Transfer Logs

## The Core Concept

ERC-20 is the standard for fungible tokens on EVM chains. Every token transfer emits a `Transfer` event:

```solidity
event Transfer(address indexed from, address indexed to, uint256 value);
```

On-chain, this event is stored as a **log** — a structured byte array attached to a transaction receipt. A log has:

- `address` — the contract that emitted it (the token contract)
- `topics` — array of 32-byte indexed fields. `topics[0]` is always the event signature hash. For Transfer: `keccak256("Transfer(address,address,uint256)")`
- `data` — ABI-encoded non-indexed fields (the `value` in Transfer's case)

### Decoding with ethers

```js
const { ethers } = require('ethers');

const ERC20_ABI = ['event Transfer(address indexed from, address indexed to, uint256 value)'];
const iface = new ethers.Interface(ERC20_ABI);

const parsed = iface.parseLog({ topics: log.topics, data: log.data });
const from = parsed.args.from;   // checksummed address string
const to = parsed.args.to;
const value = parsed.args.value; // BigInt
```

`ethers.Interface.parseLog` handles all the ABI decoding — you give it the raw topics and data, it returns typed JavaScript values.

### Storage schema

```sql
CREATE TABLE erc20_transfers (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  tx_hash      TEXT    NOT NULL,
  log_index    INTEGER NOT NULL,
  token        TEXT    NOT NULL,
  from_address TEXT    NOT NULL,
  to_address   TEXT    NOT NULL,
  value        TEXT    NOT NULL,
  block_number INTEGER NOT NULL,
  UNIQUE(tx_hash, log_index)
);
```

`value` is TEXT because ERC-20 amounts can exceed `Number.MAX_SAFE_INTEGER`. Store as string; parse with `BigInt()` when doing arithmetic.

The `(tx_hash, log_index)` unique constraint prevents double-inserts when re-processing a block.

---

## How This Maps to Real Blockchain Infrastructure

This is how Etherscan's "Token Transfers" tab works. Every ERC-20 transfer on mainnet is stored in a table like this. Token holders lists, transfer histories, and balance computations are all queries against this data.

The Graph Protocol's subgraphs are essentially configurable versions of this indexing pipeline — you define which events to index, and The Graph stores them for you.

### Why This Matters for Blockchain

Token balances are not stored anywhere on-chain as a lookup table. To know how much USDC address X holds, you must sum all Transfer logs where `to = X` and subtract all where `from = X` — starting from the genesis block. That summation is only practical if the transfers are already stored in a fast database. This lesson is how you build that index.

---

[Previous: Lesson 04](../04-block-and-tx-storage/README.md) | [Next: Lesson 06](../06-nft-ownership-indexing/README.md)
