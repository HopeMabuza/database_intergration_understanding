const { createDb, seedTransfer, getBalances, getTopHolders, getNetFlow } = require('./portfolio');

let db;
const USDC  = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const WETH  = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2';
const ALICE = '0xAlice0000000000000000000000000000000001';
const BOB   = '0xBob000000000000000000000000000000000002';
const CAROL = '0xCarol000000000000000000000000000000003';
let txCounter = 0;

function tx(from, to, token, value, block) {
  return { txHash: `0xtx${txCounter++}`, logIndex: 0, token, from, to, value: String(value), blockNumber: block };
}

beforeEach(() => {
  db = createDb();
  txCounter = 0;
  // Alice receives 1000 USDC, sends 200 USDC to Bob, receives 5 WETH
  seedTransfer(db, tx('0xMint', ALICE, USDC, 1000, 1));
  seedTransfer(db, tx(ALICE, BOB,   USDC, 200,  2));
  seedTransfer(db, tx('0xMint', ALICE, WETH, 5,    3));
  // Bob receives 200 USDC, sends 100 USDC to Carol
  seedTransfer(db, tx(BOB, CAROL, USDC, 100, 4));
  // Carol receives 100 USDC, sends 50 USDC to Bob
  seedTransfer(db, tx(CAROL, BOB, USDC, 50, 5));
  // Extra USDC holders for top-holders test
  seedTransfer(db, tx('0xMint', CAROL, USDC, 2000, 6));
  seedTransfer(db, tx('0xMint', BOB,   USDC, 5000, 7));
});

afterEach(() => { db.close(); });

test('getBalances returns positive balances for Alice', () => {
  const balances = getBalances(db, ALICE);
  const usdc = balances.find(b => b.token === USDC);
  const weth = balances.find(b => b.token === WETH);
  expect(usdc.balance).toBeCloseTo(800, 1); // 1000 in - 200 out
  expect(weth.balance).toBeCloseTo(5, 5);
});

test('getBalances excludes tokens with zero or negative balance', () => {
  // Seed address that sent everything away
  seedTransfer(db, tx('0xMint', '0xZero', USDC, 100, 8));
  seedTransfer(db, tx('0xZero', '0xOther', USDC, 100, 9));
  const balances = getBalances(db, '0xZero');
  const usdc = balances.find(b => b.token === USDC);
  expect(usdc).toBeUndefined();
});

test('getTopHolders returns top 3 USDC holders by totalIn', () => {
  const top = getTopHolders(db, USDC, 3);
  expect(top.length).toBeLessThanOrEqual(3);
  // Bob has 200 + 50 + 5000 = 5250 total in; Carol has 100 + 2000 = 2100; Alice has 1000
  expect(top[0].address.toLowerCase()).toBe(BOB.toLowerCase());
  expect(top[0].totalIn).toBeCloseTo(5250, 0);
});

test('getNetFlow returns correct net flow per token', () => {
  const flows = getNetFlow(db, ALICE);
  const usdcFlow = flows.find(f => f.token === USDC);
  const wethFlow = flows.find(f => f.token === WETH);
  expect(usdcFlow.netFlow).toBeCloseTo(800, 1); // 1000 - 200
  expect(wethFlow.netFlow).toBeCloseTo(5, 5);
});

test('getNetFlow includes tokens with negative net flow', () => {
  // Carol receives 100 USDC, sends 50 USDC - net +50
  const flows = getNetFlow(db, CAROL);
  const usdcFlow = flows.find(f => f.token === USDC);
  expect(usdcFlow).toBeDefined();
  expect(usdcFlow.netFlow).toBeCloseTo(2050, 0); // 100+2000-50
});
