const { ethers } = require('ethers');
const { createDb, parseTransferLog, storeTransfer, getTransfersByToken, getTransfersByAddress } = require('./indexer');

let db;

beforeEach(() => {
  db = createDb();
});

afterEach(() => {
  db.close();
});

// Build a real Transfer log using ethers so the topics are correct
function makeTransferLog(from, to, value, tokenAddress) {
  const iface = new ethers.Interface(['event Transfer(address indexed from, address indexed to, uint256 value)']);
  const fragment = iface.getEvent('Transfer');
  const topics = [
    iface.getEventTopic('Transfer'),
    ethers.zeroPadValue(from, 32),
    ethers.zeroPadValue(to, 32),
  ];
  const data = ethers.AbiCoder.defaultAbiCoder().encode(['uint256'], [value]);
  return { topics, data, address: tokenAddress };
}

const TOKEN = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'; // USDC (mainnet)
const FROM  = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
const TO    = '0xBE0eB53F46cd790Cd13851d5EFf43D12404d33E8';
const VALUE = BigInt('1000000000000000000'); // 1e18

test('parseTransferLog returns correct from/to/value', () => {
  const log = makeTransferLog(FROM, TO, VALUE, TOKEN);
  const result = parseTransferLog(log);
  expect(result.from.toLowerCase()).toBe(FROM.toLowerCase());
  expect(result.to.toLowerCase()).toBe(TO.toLowerCase());
  expect(result.value).toBe(VALUE.toString());
});

test('parseTransferLog throws for non-Transfer log', () => {
  const fakeLog = { topics: ['0xdeadbeef', ethers.zeroPadValue(FROM, 32), ethers.zeroPadValue(TO, 32)], data: '0x', address: TOKEN };
  expect(() => parseTransferLog(fakeLog)).toThrow();
});

test('storeTransfer returns a numeric id', () => {
  const log = makeTransferLog(FROM, TO, VALUE, TOKEN);
  const { from, to, value } = parseTransferLog(log);
  const id = storeTransfer(db, { txHash: '0xtx1', logIndex: 0, token: TOKEN, from, to, value, blockNumber: 18000000 });
  expect(typeof id).toBe('number');
});

test('duplicate (txHash, logIndex) throws', () => {
  const log = makeTransferLog(FROM, TO, VALUE, TOKEN);
  const { from, to, value } = parseTransferLog(log);
  storeTransfer(db, { txHash: '0xtx1', logIndex: 0, token: TOKEN, from, to, value, blockNumber: 18000000 });
  expect(() => storeTransfer(db, { txHash: '0xtx1', logIndex: 0, token: TOKEN, from, to, value, blockNumber: 18000000 })).toThrow();
});

test('getTransfersByToken returns correct rows', () => {
  const log = makeTransferLog(FROM, TO, VALUE, TOKEN);
  const { from, to, value } = parseTransferLog(log);
  storeTransfer(db, { txHash: '0xtx1', logIndex: 0, token: TOKEN, from, to, value, blockNumber: 18000000 });
  storeTransfer(db, { txHash: '0xtx2', logIndex: 0, token: TOKEN, from, to, value, blockNumber: 18000001 });
  const rows = getTransfersByToken(db, TOKEN);
  expect(rows).toHaveLength(2);
});

test('value round-trips correctly as string for large BigInt', () => {
  const huge = BigInt('999999999999999999999999999');
  const log = makeTransferLog(FROM, TO, huge, TOKEN);
  const { value } = parseTransferLog(log);
  storeTransfer(db, { txHash: '0xtx1', logIndex: 0, token: TOKEN, from: FROM, to: TO, value, blockNumber: 1 });
  const [row] = getTransfersByToken(db, TOKEN);
  expect(BigInt(row.value)).toBe(huge);
});

test('getTransfersByAddress returns transfers where address is from OR to', () => {
  const log = makeTransferLog(FROM, TO, VALUE, TOKEN);
  const { from, to, value } = parseTransferLog(log);
  storeTransfer(db, { txHash: '0xtx1', logIndex: 0, token: TOKEN, from, to, value, blockNumber: 1 });
  storeTransfer(db, { txHash: '0xtx2', logIndex: 0, token: TOKEN, from: TO, to: FROM, value, blockNumber: 2 });
  const rows = getTransfersByAddress(db, FROM.toLowerCase());
  expect(rows.length).toBeGreaterThanOrEqual(2);
});
