async function createWallet(prisma, { address, label }) {
  throw new Error('not implemented');
}

async function findWalletByAddress(prisma, address) {
  throw new Error('not implemented');
}

async function linkAddress(prisma, walletId, childAddress) {
  throw new Error('not implemented');
}

async function addToWatchlist(prisma, { userId, address, note }) {
  throw new Error('not implemented');
}

module.exports = { createWallet, findWalletByAddress, linkAddress, addToWatchlist };
