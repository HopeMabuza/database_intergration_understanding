const Database = require('better-sqlite3');

function createDb() {
  throw new Error('not implemented');
}

function applyTransfer(db, { tokenContract, tokenId, from, to, blockNumber, txHash, logIndex }) {
  throw new Error('not implemented');
}

function getCurrentOwner(db, tokenContract, tokenId) {
  throw new Error('not implemented');
}

function getTransferHistory(db, tokenContract, tokenId) {
  throw new Error('not implemented');
}

function getNFTsByOwner(db, owner) {
  throw new Error('not implemented');
}

module.exports = { createDb, applyTransfer, getCurrentOwner, getTransferHistory, getNFTsByOwner };
