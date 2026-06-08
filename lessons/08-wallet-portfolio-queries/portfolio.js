const Database = require('better-sqlite3');

function createDb() {
  throw new Error('not implemented');
}

function seedTransfer(db, { txHash, logIndex, token, from, to, value, blockNumber }) {
  throw new Error('not implemented');
}

function getBalances(db, address) {
  throw new Error('not implemented');
}

function getTopHolders(db, token, limit = 10) {
  throw new Error('not implemented');
}

function getNetFlow(db, address) {
  throw new Error('not implemented');
}

module.exports = { createDb, seedTransfer, getBalances, getTopHolders, getNetFlow };
