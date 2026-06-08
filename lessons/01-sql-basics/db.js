const Database = require('better-sqlite3');

function createDb() {
  throw new Error('not implemented');
}

function insertWallet(db, { address, label, balance, createdAt }) {
  throw new Error('not implemented');
}

function getWalletByAddress(db, address) {
  throw new Error('not implemented');
}

function listWallets(db) {
  throw new Error('not implemented');
}

function updateBalance(db, address, newBalance) {
  throw new Error('not implemented');
}

module.exports = { createDb, insertWallet, getWalletByAddress, listWallets, updateBalance };
