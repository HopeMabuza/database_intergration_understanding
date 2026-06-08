async function insertWatchlistEntry(db, { userId, address, label, tags }) {
  throw new Error('not implemented');
}

async function getWatchlistByUser(db, userId) {
  throw new Error('not implemented');
}

async function updateLabel(db, userId, address, newLabel) {
  throw new Error('not implemented');
}

async function deleteEntry(db, userId, address) {
  throw new Error('not implemented');
}

module.exports = { insertWatchlistEntry, getWatchlistByUser, updateLabel, deleteEntry };
