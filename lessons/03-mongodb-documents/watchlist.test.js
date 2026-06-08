const { MongoMemoryServer } = require('mongodb-memory-server');
const { MongoClient } = require('mongodb');
const { insertWatchlistEntry, getWatchlistByUser, updateLabel, deleteEntry } = require('./watchlist');

let mongod;
let client;
let db;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  client = new MongoClient(mongod.getUri());
  await client.connect();
  db = client.db('blockchain_db');
  await db.collection('watchlists').createIndex({ userId: 1, address: 1 }, { unique: true });
});

afterAll(async () => {
  await client.close();
  await mongod.stop();
});

beforeEach(async () => {
  await db.collection('watchlists').deleteMany({});
});

const USER = 'user_42';
const ADDR_A = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
const ADDR_B = '0xBE0eB53F46cd790Cd13851d5EFf43D12404d33E8';

test('insertWatchlistEntry returns a string id', async () => {
  const id = await insertWatchlistEntry(db, { userId: USER, address: ADDR_A, label: 'Vitalik' });
  expect(typeof id).toBe('string');
  expect(id.length).toBeGreaterThan(0);
});

test('getWatchlistByUser returns inserted entries', async () => {
  await insertWatchlistEntry(db, { userId: USER, address: ADDR_A, label: 'Vitalik', tags: ['whale'] });
  await insertWatchlistEntry(db, { userId: USER, address: ADDR_B, label: 'Binance' });
  const entries = await getWatchlistByUser(db, USER);
  expect(entries).toHaveLength(2);
});

test('getWatchlistByUser returns empty array for unknown user', async () => {
  const entries = await getWatchlistByUser(db, 'nobody');
  expect(entries).toEqual([]);
});

test('duplicate (userId, address) throws', async () => {
  await insertWatchlistEntry(db, { userId: USER, address: ADDR_A });
  await expect(insertWatchlistEntry(db, { userId: USER, address: ADDR_A })).rejects.toThrow();
});

test('updateLabel changes the label field', async () => {
  await insertWatchlistEntry(db, { userId: USER, address: ADDR_A, label: 'Old' });
  const modified = await updateLabel(db, USER, ADDR_A, 'New Label');
  expect(modified).toBe(true);
  const [entry] = await getWatchlistByUser(db, USER);
  expect(entry.label).toBe('New Label');
});

test('updateLabel returns false for non-existent document', async () => {
  const result = await updateLabel(db, USER, ADDR_A, 'anything');
  expect(result).toBe(false);
});

test('deleteEntry removes the document and returns true', async () => {
  await insertWatchlistEntry(db, { userId: USER, address: ADDR_A });
  const deleted = await deleteEntry(db, USER, ADDR_A);
  expect(deleted).toBe(true);
  const entries = await getWatchlistByUser(db, USER);
  expect(entries).toHaveLength(0);
});

test('deleteEntry returns false when document does not exist', async () => {
  const result = await deleteEntry(db, USER, ADDR_A);
  expect(result).toBe(false);
});
