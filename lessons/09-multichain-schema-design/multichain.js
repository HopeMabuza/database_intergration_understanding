const Database = require('better-sqlite3');

function createDb() {
  throw new Error('not implemented');
}

function insertBlock(db, { chainId, number, hash, timestamp }) {
  throw new Error('not implemented');
}

function insertTransfer(db, { chainId, txHash, logIndex, token, from, to, value, blockNumber }) {
  throw new Error('not implemented');
}

function getBlocksByChain(db, chainId) {
  throw new Error('not implemented');
}

function getTransfersByChain(db, chainId) {
  throw new Error('not implemented');
}

function getBalanceByChain(db, address) {
  throw new Error('not implemented');
}

module.exports = { createDb, insertBlock, insertTransfer, getBlocksByChain, getTransfersByChain, getBalanceByChain };
