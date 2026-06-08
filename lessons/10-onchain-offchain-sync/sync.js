const Database = require('better-sqlite3');

function createDb() {
  throw new Error('not implemented');
}

function markBlockIndexed(db, chainId, blockNumber) {
  throw new Error('not implemented');
}

function getLastIndexed(db, chainId) {
  throw new Error('not implemented');
}

function findGaps(db, chainId) {
  throw new Error('not implemented');
}

function getResumePoint(db, chainId) {
  throw new Error('not implemented');
}

module.exports = { createDb, markBlockIndexed, getLastIndexed, findGaps, getResumePoint };
