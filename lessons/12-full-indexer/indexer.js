const Database = require('better-sqlite3');
const { ethers } = require('ethers');

function createDb() {
  throw new Error('not implemented');
}

function indexBlock(db, rawBlock, chainId) {
  throw new Error('not implemented');
}

module.exports = { createDb, indexBlock };
