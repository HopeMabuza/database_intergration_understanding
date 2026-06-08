const { createDb, recordSwap, updatePoolState, getPoolState, getSwapsByPool, computeVWAP } = require('./swaps');

let db;
const POOL = '0xUniswapPool0000000000000000000000000001';
const SENDER = '0xTrader000000000000000000000000000000001';

beforeEach(() => { db = createDb(); });
afterEach(() => { db.close(); });

function makeSwap(blockNumber, amount0In, amount1Out, txSuffix) {
  return { pool: POOL, sender: SENDER, amount0In: String(amount0In), amount1In: '0', amount0Out: '0', amount1Out: String(amount1Out), blockNumber, txHash: `0xtx${txSuffix}`, logIndex: 0 };
}

test('recordSwap returns a numeric id', () => {
  const id = recordSwap(db, makeSwap(1, 1000, 2000, 1));
  expect(typeof id).toBe('number');
});

test('getSwapsByPool returns swaps ordered by block_number ASC', () => {
  recordSwap(db, makeSwap(3, 1000, 2000, 3));
  recordSwap(db, makeSwap(1, 1000, 2000, 1));
  recordSwap(db, makeSwap(2, 1000, 2000, 2));
  const swaps = getSwapsByPool(db, POOL);
  expect(swaps).toHaveLength(3);
  expect(swaps[0].block_number).toBe(1);
  expect(swaps[2].block_number).toBe(3);
});

test('duplicate (txHash, logIndex) throws', () => {
  recordSwap(db, makeSwap(1, 1000, 2000, 1));
  expect(() => recordSwap(db, makeSwap(1, 1000, 2000, 1))).toThrow();
});

test('updatePoolState upserts correctly', () => {
  updatePoolState(db, { pool: POOL, reserve0: '1000000', reserve1: '2000000', blockNumber: 1 });
  let state = getPoolState(db, POOL);
  expect(state.reserve0).toBe('1000000');
  updatePoolState(db, { pool: POOL, reserve0: '1100000', reserve1: '1900000', blockNumber: 2 });
  state = getPoolState(db, POOL);
  expect(state.reserve0).toBe('1100000');
  expect(state.last_block).toBe(2);
});

test('getPoolState returns null for unknown pool', () => {
  expect(getPoolState(db, '0xUnknown')).toBeNull();
});

test('computeVWAP returns correct price', () => {
  // 3 swaps: always 1000 token0 in, 2000 token1 out → price = 2.0
  recordSwap(db, makeSwap(1, 1000, 2000, 1));
  recordSwap(db, makeSwap(2, 1000, 2000, 2));
  recordSwap(db, makeSwap(3, 1000, 2000, 3));
  const vwap = computeVWAP(db, POOL);
  expect(vwap).toBeCloseTo(2.0, 5);
});

test('computeVWAP returns null with no swaps', () => {
  expect(computeVWAP(db, POOL)).toBeNull();
});

test('5 swaps with varying prices produce correct VWAP', () => {
  // (500 in, 1000 out) x2 + (1000 in, 3000 out) x3
  recordSwap(db, { ...makeSwap(1, 500, 1000, 1), amount0In: '500', amount1Out: '1000' });
  recordSwap(db, { ...makeSwap(2, 500, 1000, 2), amount0In: '500', amount1Out: '1000' });
  recordSwap(db, { ...makeSwap(3, 1000, 3000, 3), amount0In: '1000', amount1Out: '3000' });
  recordSwap(db, { ...makeSwap(4, 1000, 3000, 4), amount0In: '1000', amount1Out: '3000' });
  recordSwap(db, { ...makeSwap(5, 1000, 3000, 5), amount0In: '1000', amount1Out: '3000' });
  // VWAP = (500*2 + 500*2 + 1000*3 + 1000*3 + 1000*3) / (500+500+1000+1000+1000) = 11000/4000 = 2.75
  const vwap = computeVWAP(db, POOL);
  expect(vwap).toBeCloseTo(2.75, 4);
});
