# Lesson 07 — DeFi Swaps & Pools

## The Core Concept

Uniswap V2's core contract emits a `Swap` event every time someone trades:

```solidity
event Swap(
  address indexed sender,
  uint256 amount0In,
  uint256 amount1In,
  uint256 amount0Out,
  uint256 amount1Out,
  address indexed to
);
```

Each pool is a pair of two tokens — `token0` and `token1`. A swap moves some amount of one token in and the other token out. The ratio `amount0Out / amount1In` (or vice versa) is the effective price of the trade.

### Pool state

Alongside swaps, Uniswap V2 emits a `Sync` event after every trade that records the current reserves:

```solidity
event Sync(uint112 reserve0, uint112 reserve1);
```

An indexer applies each Sync to a `pool_state` table, tracking current reserves. This lets you compute the current price without re-reading the contract.

### Price from reserves

In a constant-product AMM, the price of token0 in terms of token1 is:

```
price = reserve1 / reserve0
```

Volume-weighted average price (VWAP) across multiple swaps:

```
VWAP = sum(amount0In * effective_price) / sum(amount0In)
```

---

## How This Maps to Real Blockchain Infrastructure

Uniswap's own analytics at info.uniswap.org is built on top of a The Graph subgraph that indexes Swap and Sync events exactly as described here. Every chart, every volume number, every price history line comes from a database of these events.

DeFi Llama's pool analytics and DEX aggregators like 1inch maintain similar swap databases to compute optimal routes and display historical prices.

### Why This Matters for Blockchain

DeFi's "on-chain finance" still needs off-chain data infrastructure. Price charts, volume metrics, liquidity tracking — none of these are queryable directly from the chain at speed. This lesson shows you exactly how DeFi dashboards work under the hood.

---

[Previous: Lesson 06](../06-nft-ownership-indexing/README.md) | [Next: Lesson 08](../08-wallet-portfolio-queries/README.md)
