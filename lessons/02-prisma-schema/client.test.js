const { PrismaClient } = require('@prisma/client');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { createWallet, findWalletByAddress, linkAddress, addToWatchlist } = require('./client');

const TEST_DB = path.join(__dirname, 'test.db');

let prisma;

beforeAll(() => {
  process.env.DATABASE_URL = `file:${TEST_DB}`;
  execSync('npx prisma migrate deploy', {
    cwd: __dirname,
    env: { ...process.env, DATABASE_URL: `file:${TEST_DB}` },
    stdio: 'pipe',
  });
  prisma = new PrismaClient({ datasources: { db: { url: `file:${TEST_DB}` } } });
});

afterAll(async () => {
  await prisma.$disconnect();
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
});

beforeEach(async () => {
  await prisma.watchlistEntry.deleteMany();
  await prisma.linkedAddress.deleteMany();
  await prisma.wallet.deleteMany();
});

const ADDR_A = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
const ADDR_B = '0xBE0eB53F46cd790Cd13851d5EFf43D12404d33E8';

test('createWallet returns a wallet with id and createdAt', async () => {
  const wallet = await createWallet(prisma, { address: ADDR_A, label: 'Vitalik' });
  expect(wallet.id).toBeGreaterThan(0);
  expect(wallet.address).toBe(ADDR_A);
  expect(wallet.createdAt).toBeDefined();
});

test('findWalletByAddress returns wallet with linkedAddresses', async () => {
  const created = await createWallet(prisma, { address: ADDR_A });
  await linkAddress(prisma, created.id, ADDR_B);
  const found = await findWalletByAddress(prisma, ADDR_A);
  expect(found.address).toBe(ADDR_A);
  expect(found.linkedAddresses).toHaveLength(1);
  expect(found.linkedAddresses[0].address).toBe(ADDR_B);
});

test('findWalletByAddress returns null for unknown address', async () => {
  const result = await findWalletByAddress(prisma, '0x0000000000000000000000000000000000000000');
  expect(result).toBeNull();
});

test('duplicate wallet address throws', async () => {
  await createWallet(prisma, { address: ADDR_A });
  await expect(createWallet(prisma, { address: ADDR_A })).rejects.toThrow();
});

test('addToWatchlist stores a watchlist entry', async () => {
  const entry = await addToWatchlist(prisma, { userId: 'user1', address: ADDR_A, note: 'whale' });
  expect(entry.userId).toBe('user1');
  expect(entry.note).toBe('whale');
});

test('duplicate (userId, address) watchlist entry throws', async () => {
  await addToWatchlist(prisma, { userId: 'user1', address: ADDR_A });
  await expect(addToWatchlist(prisma, { userId: 'user1', address: ADDR_A })).rejects.toThrow();
});
