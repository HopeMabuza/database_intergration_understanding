const { createDb, insertWallet, getWalletByAddress, listWallets, updateBalance } = require('./db');

let db;

beforeEach(() => {
  db = createDb();
});

afterEach(() => {
  db.close();
});

const WALLET_A = {
  address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
  label: 'Vitalik',
  balance: 96000.5,
  createdAt: '2024-01-01T00:00:00Z',
};

const WALLET_B = {
  address: '0xBE0eB53F46cd790Cd13851d5EFf43D12404d33E8',
  label: 'Binance 8',
  balance: 1800000,
  createdAt: '2024-01-02T00:00:00Z',
};

test('insertWallet returns a numeric id', () => {
  const id = insertWallet(db, WALLET_A);
  expect(typeof id).toBe('number');
  expect(id).toBeGreaterThan(0);
});

test('getWalletByAddress returns the inserted row', () => {
  insertWallet(db, WALLET_A);
  const row = getWalletByAddress(db, WALLET_A.address);
  expect(row.address).toBe(WALLET_A.address);
  expect(row.label).toBe('Vitalik');
  expect(row.balance).toBeCloseTo(96000.5);
});

test('getWalletByAddress returns null for unknown address', () => {
  const row = getWalletByAddress(db, '0x0000000000000000000000000000000000000000');
  expect(row).toBeNull();
});

test('duplicate address throws UNIQUE constraint error', () => {
  insertWallet(db, WALLET_A);
  expect(() => insertWallet(db, WALLET_A)).toThrow();
});

test('listWallets returns rows ordered by created_at ASC', () => {
  insertWallet(db, WALLET_B);
  insertWallet(db, WALLET_A);
  const rows = listWallets(db);
  expect(rows.length).toBe(2);
  expect(rows[0].address).toBe(WALLET_A.address);
  expect(rows[1].address).toBe(WALLET_B.address);
});

test('updateBalance changes the stored value', () => {
  insertWallet(db, WALLET_A);
  const changed = updateBalance(db, WALLET_A.address, 99999);
  expect(changed).toBe(1);
  const row = getWalletByAddress(db, WALLET_A.address);
  expect(row.balance).toBe(99999);
});

test('updateBalance on unknown address returns 0', () => {
  const changed = updateBalance(db, '0x000000000000000000000000000000000000dead', 100);
  expect(changed).toBe(0);
});

test('listWallets returns empty array when no wallets', () => {
  const rows = listWallets(db);
  expect(rows).toEqual([]);
});
