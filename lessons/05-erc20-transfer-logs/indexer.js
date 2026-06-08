const Database = require('better-sqlite3');
const { ethers } = require('ethers');

function createDb() {
  throw new Error('not implemented');
}

function parseTransferLog(log) {
  throw new Error('not implemented');
}

function storeTransfer(db, { txHash, logIndex, token, from, to, value, blockNumber }) {
  throw new Error('not implemented');
}

function getTransfersByToken(db, token) {
  throw new Error('not implemented');
}

function getTransfersByAddress(db, address) {
  throw new Error('not implemented');
}

module.exports = { createDb, parseTransferLog, storeTransfer, getTransfersByToken, getTransfersByAddress };
