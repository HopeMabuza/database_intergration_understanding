const { createDb, applyTransfer, getCurrentOwner, getTransferHistory, getNFTsByOwner } = require('./ownership');

let db;
const CONTRACT = '0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D'; // BAYC
const TOKEN_ID = '1234';
const ZERO = '0x0000000000000000000000000000000000000000';
const ALICE = '0xAlice000000000000000000000000000000000001';
const BOB   = '0xBob00000000000000000000000000000000000002';
const CAROL = '0xCarol0000000000000000000000000000000003';

beforeEach(() => { db = createDb(); });
afterEach(() => { db.close(); });

test('mint: getCurrentOwner returns first recipient', () => {
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: TOKEN_ID, from: ZERO, to: ALICE, blockNumber: 1, txHash: '0xtx1', logIndex: 0 });
  expect(getCurrentOwner(db, CONTRACT, TOKEN_ID).toLowerCase()).toBe(ALICE.toLowerCase());
});

test('three transfers: ownership reflects last recipient', () => {
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: TOKEN_ID, from: ZERO,  to: ALICE, blockNumber: 1, txHash: '0xtx1', logIndex: 0 });
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: TOKEN_ID, from: ALICE, to: BOB,   blockNumber: 2, txHash: '0xtx2', logIndex: 0 });
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: TOKEN_ID, from: BOB,   to: CAROL, blockNumber: 3, txHash: '0xtx3', logIndex: 0 });
  expect(getCurrentOwner(db, CONTRACT, TOKEN_ID).toLowerCase()).toBe(CAROL.toLowerCase());
});

test('nft_ownership has exactly one row for the token after 3 transfers', () => {
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: TOKEN_ID, from: ZERO,  to: ALICE, blockNumber: 1, txHash: '0xtx1', logIndex: 0 });
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: TOKEN_ID, from: ALICE, to: BOB,   blockNumber: 2, txHash: '0xtx2', logIndex: 0 });
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: TOKEN_ID, from: BOB,   to: CAROL, blockNumber: 3, txHash: '0xtx3', logIndex: 0 });
  const history = getTransferHistory(db, CONTRACT, TOKEN_ID);
  expect(history).toHaveLength(3);
  const nfts = getNFTsByOwner(db, CAROL);
  expect(nfts).toHaveLength(1);
});

test('getTransferHistory ordered by block_number ASC', () => {
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: TOKEN_ID, from: ZERO,  to: ALICE, blockNumber: 1, txHash: '0xtx1', logIndex: 0 });
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: TOKEN_ID, from: ALICE, to: BOB,   blockNumber: 2, txHash: '0xtx2', logIndex: 0 });
  const history = getTransferHistory(db, CONTRACT, TOKEN_ID);
  expect(history[0].block_number).toBe(1);
  expect(history[1].block_number).toBe(2);
});

test('getCurrentOwner returns null for unseen tokenId', () => {
  expect(getCurrentOwner(db, CONTRACT, '9999')).toBeNull();
});

test('getNFTsByOwner returns all tokens for that owner', () => {
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: '1', from: ZERO, to: ALICE, blockNumber: 1, txHash: '0xtx1', logIndex: 0 });
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: '2', from: ZERO, to: ALICE, blockNumber: 2, txHash: '0xtx2', logIndex: 0 });
  applyTransfer(db, { tokenContract: CONTRACT, tokenId: '3', from: ZERO, to: BOB,   blockNumber: 3, txHash: '0xtx3', logIndex: 0 });
  expect(getNFTsByOwner(db, ALICE)).toHaveLength(2);
  expect(getNFTsByOwner(db, BOB)).toHaveLength(1);
});
