const { createDb, insertBlock, insertTransaction, getBlockByNumber, getTransactionByHash, getTransactionsByBlock } = require('./storage');

let db;

const BLOCK = {
  number: 18000000,
  hash: '0xabc123',
  parentHash: '0xabc122',
  timestamp: 1700000000,
  gasUsed: 15000000,
  gasLimit: 30000000,
};

const TX1 = { hash: '0xtx1', blockNumber: 18000000, fromAddress: '0xFrom1', toAddress: '0xTo1', value: '1000000000000000000', gasUsed: 21000, status: 1 };
const TX2 = { hash: '0xtx2', blockNumber: 18000000, fromAddress: '0xFrom2', toAddress: '0xTo2', value: '0', gasUsed: 50000, status: 1 };
const TX3 = { hash: '0xtx3', blockNumber: 18000000, fromAddress: '0xFrom3', toAddress: null, value: '0', gasUsed: 200000, status: 1 };

beforeEach(() => {
  db = createDb();
});

afterEach(() => {
  db.close();
});

test('insertBlock returns the block number', () => {
  const num = insertBlock(db, BLOCK);
  expect(num).toBe(18000000);
});

test('getBlockByNumber returns inserted block', () => {
  insertBlock(db, BLOCK);
  const row = getBlockByNumber(db, 18000000);
  expect(row.hash).toBe('0xabc123');
  expect(row.parent_hash).toBe('0xabc122');
});

test('getBlockByNumber returns null for unknown block', () => {
  expect(getBlockByNumber(db, 9999999)).toBeNull();
});

test('insertTransaction returns hash', () => {
  insertBlock(db, BLOCK);
  const hash = insertTransaction(db, TX1);
  expect(hash).toBe('0xtx1');
});

test('getTransactionByHash returns correct tx', () => {
  insertBlock(db, BLOCK);
  insertTransaction(db, TX1);
  const row = getTransactionByHash(db, '0xtx1');
  expect(row.from_address).toBe('0xFrom1');
  expect(row.block_number).toBe(18000000);
});

test('getTransactionByHash returns null for unknown hash', () => {
  expect(getTransactionByHash(db, '0xunknown')).toBeNull();
});

test('getTransactionsByBlock returns all 3 txs', () => {
  insertBlock(db, BLOCK);
  insertTransaction(db, TX1);
  insertTransaction(db, TX2);
  insertTransaction(db, TX3);
  const txs = getTransactionsByBlock(db, 18000000);
  expect(txs).toHaveLength(3);
});

test('insertTransaction with invalid blockNumber throws FK error', () => {
  expect(() => insertTransaction(db, { ...TX1, blockNumber: 9999999 })).toThrow();
});
