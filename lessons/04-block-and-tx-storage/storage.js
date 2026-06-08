const Database = require('better-sqlite3');

function createDb() {
  throw new Error('not implemented');
}

function insertBlock(db, block) {
  throw new Error('not implemented');
}

function insertTransaction(db, tx) {
  throw new Error('not implemented');
}

function getBlockByNumber(db, number) {
  throw new Error('not implemented');
}

function getTransactionByHash(db, hash) {
  throw new Error('not implemented');
}

function getTransactionsByBlock(db, blockNumber) {
  throw new Error('not implemented');
}

module.exports = { createDb, insertBlock, insertTransaction, getBlockByNumber, getTransactionByHash, getTransactionsByBlock };
