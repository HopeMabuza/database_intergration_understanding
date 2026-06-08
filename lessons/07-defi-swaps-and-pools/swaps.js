const Database = require('better-sqlite3');

function createDb() {
  throw new Error('not implemented');
}

function recordSwap(db, { pool, sender, amount0In, amount1In, amount0Out, amount1Out, blockNumber, txHash, logIndex }) {
  throw new Error('not implemented');
}

function updatePoolState(db, { pool, reserve0, reserve1, blockNumber }) {
  throw new Error('not implemented');
}

function getPoolState(db, pool) {
  throw new Error('not implemented');
}

function getSwapsByPool(db, pool) {
  throw new Error('not implemented');
}

function computeVWAP(db, pool) {
  throw new Error('not implemented');
}

module.exports = { createDb, recordSwap, updatePoolState, getPoolState, getSwapsByPool, computeVWAP };
