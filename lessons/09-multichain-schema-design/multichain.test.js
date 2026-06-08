const { createDb, insertBlock, insertTransfer, getBlocksByChain, getTransfersByChain, getBalanceByChain } = require('./multichain');

let db;
const ETH  = 1;
const POLY = 137;
const USDC_ETH  = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const USDC_POLY = '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174';
const ALICE = '0xAlice0000000000000000000000000000000001';
let idx = 0;

function tf(chainId, from, to, token, value) {
  return { chainId, txHash: `0xtx${idx++}`, logIndex: 0, token, from, to, value: String(value), blockNumber: 1 };
}

beforeEach(() => { db = createDb(); idx = 0; });
afterEach(() => { db.close(); });

test('same block number on different chains does not collide', () => {
  insertBlock(db, { chainId: ETH, number: 18000000, hash: '0xeth', timestamp: 1 });
  expect(() => insertBlock(db, { chainId: POLY, number: 18000000, hash: '0xpoly', timestamp: 2 })).not.toThrow();
});

test('duplicate block on same chain throws', () => {
  insertBlock(db, { chainId: ETH, number: 18000000, hash: '0xeth', timestamp: 1 });
  expect(() => insertBlock(db, { chainId: ETH, number: 18000000, hash: '0xeth2', timestamp: 2 })).toThrow();
});

test('same tx_hash on different chains does not collide', () => {
  insertTransfer(db, { chainId: ETH,  txHash: '0xsamehash', logIndex: 0, token: USDC_ETH,  from: '0xA', to: ALICE, value: '100', blockNumber: 1 });
  expect(() => insertTransfer(db, { chainId: POLY, txHash: '0xsamehash', logIndex: 0, token: USDC_POLY, from: '0xA', to: ALICE, value: '100', blockNumber: 1 })).not.toThrow();
});

test('getBlocksByChain returns only blocks for that chain', () => {
  insertBlock(db, { chainId: ETH,  number: 1, hash: '0xeth1',  timestamp: 1 });
  insertBlock(db, { chainId: ETH,  number: 2, hash: '0xeth2',  timestamp: 2 });
  insertBlock(db, { chainId: POLY, number: 1, hash: '0xpoly1', timestamp: 3 });
  const ethBlocks = getBlocksByChain(db, ETH);
  expect(ethBlocks).toHaveLength(2);
  ethBlocks.forEach(b => expect(b.chain_id).toBe(ETH));
});

test('getTransfersByChain returns only transfers for that chain', () => {
  insertTransfer(db, tf(ETH,  '0xMint', ALICE, USDC_ETH,  1000));
  insertTransfer(db, tf(POLY, '0xMint', ALICE, USDC_POLY, 500));
  expect(getTransfersByChain(db, ETH)).toHaveLength(1);
  expect(getTransfersByChain(db, POLY)).toHaveLength(1);
});

test('getBalanceByChain returns chain-scoped balances', () => {
  insertTransfer(db, tf(ETH,  '0xMint', ALICE, USDC_ETH,  1000));
  insertTransfer(db, tf(POLY, '0xMint', ALICE, USDC_POLY, 500));
  const balances = getBalanceByChain(db, ALICE);
  const ethBal  = balances.find(b => b.chainId === ETH);
  const polyBal = balances.find(b => b.chainId === POLY);
  expect(ethBal.balance).toBeCloseTo(1000, 0);
  expect(polyBal.balance).toBeCloseTo(500, 0);
});
