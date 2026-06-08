const { createDb, markBlockIndexed, getLastIndexed, findGaps, getResumePoint } = require('./sync');

let db;
const CHAIN = 1;

beforeEach(() => { db = createDb(); });
afterEach(() => { db.close(); });

test('getLastIndexed returns 0 when nothing indexed', () => {
  expect(getLastIndexed(db, CHAIN)).toBe(0);
});

test('markBlockIndexed updates last_indexed', () => {
  markBlockIndexed(db, CHAIN, 5);
  expect(getLastIndexed(db, CHAIN)).toBe(5);
  markBlockIndexed(db, CHAIN, 10);
  expect(getLastIndexed(db, CHAIN)).toBe(10);
});

test('marking an older block does not decrease last_indexed', () => {
  markBlockIndexed(db, CHAIN, 10);
  markBlockIndexed(db, CHAIN, 5);
  expect(getLastIndexed(db, CHAIN)).toBe(10);
});

test('getResumePoint returns 1 when nothing indexed', () => {
  expect(getResumePoint(db, CHAIN)).toBe(1);
});

test('getResumePoint returns last_indexed + 1', () => {
  markBlockIndexed(db, CHAIN, 15);
  expect(getResumePoint(db, CHAIN)).toBe(16);
});

test('findGaps returns empty for contiguous range', () => {
  for (let i = 1; i <= 10; i++) markBlockIndexed(db, CHAIN, i);
  expect(findGaps(db, CHAIN)).toEqual([]);
});

test('findGaps detects missing blocks 11-15', () => {
  for (let i = 1; i <= 10; i++) markBlockIndexed(db, CHAIN, i);
  for (let i = 16; i <= 20; i++) markBlockIndexed(db, CHAIN, i);
  const gaps = findGaps(db, CHAIN);
  expect(gaps).toHaveLength(5);
  expect(gaps).toContain(11);
  expect(gaps).toContain(15);
  expect(gaps).not.toContain(10);
  expect(gaps).not.toContain(16);
});

test('findGaps returns empty when no blocks indexed', () => {
  expect(findGaps(db, CHAIN)).toEqual([]);
});

test('findGaps for a single block returns empty', () => {
  markBlockIndexed(db, CHAIN, 7);
  expect(findGaps(db, CHAIN)).toEqual([]);
});
