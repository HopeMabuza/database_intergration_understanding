const Database = require('better-sqlite3');

function createDb() {
  throw new Error('not implemented');
}

function insertBlock(db, { number, hash, parentHash }) {
  throw new Error('not implemented');
}

function insertTransaction(db, { hash, blockNumber }) {
  throw new Error('not implemented');
}

function insertTransfer(db, { blockNumber, txHash, token, from, to, value }) {
  throw new Error('not implemented');
}

function detectReorg(db, newBlock) {
  throw new Error('not implemented');
}

function rollback(db, fromBlockNumber) {
  throw new Error('not implemented');
}

module.exports = { createDb, insertBlock, insertTransaction, insertTransfer, detectReorg, rollback };
