const { createDb, insertBlock, insertTransaction, insertTransfer, detectReorg, rollback } = require('./reorg');

let db;

function makeBlock(n, parentN) {
  return { number: n, hash: `0xhash${n}`, parentHash: parentN ? `0xhash${parentN}` : '0xgenesis' };
}

beforeEach(() => {
  db = createDb();
  // Insert blocks 1-10 (canonical chain)
  for (let i = 1; i <= 10; i++) {
    insertBlock(db, makeBlock(i, i - 1));
  }
  // Insert one transaction in block 8
  insertTransaction(db, { hash: '0xtx_in_8', blockNumber: 8 });
  // Insert one transfer in block 9
  insertTransfer(db, { blockNumber: 9, txHash: '0xtx_in_9', token: '0xToken', from: '0xA', to: '0xB', value: '100' });
});

afterEach(() => { db.close(); });

test('detectReorg returns 0 when no reorg', () => {
  const next = { number: 11, hash: '0xhash11', parentHash: '0xhash10' };
  expect(detectReorg(db, next)).toBe(0);
});

test('detectReorg returns reorg depth when parent_hash mismatch', () => {
  // New block 9 claims parent is block 7 (skipping canonical 8)
  const reorgedBlock8 = { number: 8, hash: '0xhash8_new', parentHash: '0xhash7' };
  const depth = detectReorg(db, reorgedBlock8);
  expect(depth).toBeGreaterThan(0);
});

test('rollback deletes blocks from given number onwards', () => {
  const deleted = rollback(db, 8);
  expect(deleted).toBe(3); // blocks 8, 9, 10
});

test('rollback deletes associated transactions', () => {
  rollback(db, 8);
  // tx in block 8 must be gone
  const row = db.prepare('SELECT * FROM transactions WHERE hash = ?').get('0xtx_in_8');
  expect(row).toBeUndefined();
});

test('rollback deletes associated transfers', () => {
  rollback(db, 8);
  const rows = db.prepare('SELECT * FROM erc20_transfers WHERE block_number >= 8').all();
  expect(rows).toHaveLength(0);
});

test('rollback does not touch blocks before fromBlockNumber', () => {
  rollback(db, 8);
  const remaining = db.prepare('SELECT * FROM blocks WHERE number < 8').all();
  expect(remaining).toHaveLength(7); // blocks 1-7
});

test('new canonical blocks can be inserted after rollback', () => {
  rollback(db, 8);
  expect(() => insertBlock(db, { number: 8, hash: '0xhash8_canon', parentHash: '0xhash7' })).not.toThrow();
  expect(() => insertBlock(db, { number: 9, hash: '0xhash9_canon', parentHash: '0xhash8_canon' })).not.toThrow();
});
