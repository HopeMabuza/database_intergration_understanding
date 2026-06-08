const { ethers } = require('ethers');
const { createDb, indexBlock } = require('./indexer');

let db;
const CHAIN = 1;

const ERC20_TRANSFER_TOPIC = ethers.id('Transfer(address,address,uint256)');
const SWAP_TOPIC = ethers.id('Swap(address,uint256,uint256,uint256,uint256,address)');

const TOKEN  = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const POOL   = '0xPoolAddress000000000000000000000000000001';
const FROM   = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
const TO     = '0xBE0eB53F46cd790Cd13851d5EFf43D12404d33E8';
const VALUE  = BigInt('1000000000000000000');
const ZERO   = '0x0000000000000000000000000000000000000000';

function makeTransferLog(from, to, value, tokenAddr, logIndex) {
  const iface = new ethers.Interface(['event Transfer(address indexed from, address indexed to, uint256 value)']);
  return {
    topics: [
      ERC20_TRANSFER_TOPIC,
      ethers.zeroPadValue(from, 32),
      ethers.zeroPadValue(to, 32),
    ],
    data: ethers.AbiCoder.defaultAbiCoder().encode(['uint256'], [value]),
    address: tokenAddr,
    logIndex,
  };
}

function makeSwapLog(pool, logIndex) {
  const iface = new ethers.Interface(['event Swap(address indexed sender, uint256 amount0In, uint256 amount1In, uint256 amount0Out, uint256 amount1Out, address indexed to)']);
  return {
    topics: [
      SWAP_TOPIC,
      ethers.zeroPadValue(FROM, 32),
      ethers.zeroPadValue(TO, 32),
    ],
    data: ethers.AbiCoder.defaultAbiCoder().encode(
      ['uint256', 'uint256', 'uint256', 'uint256'],
      [BigInt('1000'), BigInt('0'), BigInt('0'), BigInt('2000')]
    ),
    address: pool,
    logIndex,
  };
}

const MOCK_BLOCK = {
  number: 18000000,
  hash: '0xblockhash',
  parentHash: '0xparenthash',
  timestamp: 1700000000,
  transactions: [
    {
      hash: '0xtx1',
      from: FROM,
      to: TOKEN,
      value: '0',
      logs: [
        makeTransferLog(FROM, TO, VALUE, TOKEN, 0),
        makeSwapLog(POOL, 1),
      ],
    },
    {
      hash: '0xtx2',
      from: FROM,
      to: TOKEN,
      value: '0',
      logs: [
        makeTransferLog(ZERO, FROM, VALUE * 2n, TOKEN, 0),
      ],
    },
  ],
};

beforeEach(() => { db = createDb(); });
afterEach(() => { db.close(); });

test('indexBlock returns correct insertion counts', () => {
  const result = indexBlock(db, MOCK_BLOCK, CHAIN);
  expect(result.blocksInserted).toBe(1);
  expect(result.txsInserted).toBe(2);
  expect(result.transfersInserted).toBe(2);
  expect(result.swapsInserted).toBe(1);
});

test('block row exists after indexBlock', () => {
  indexBlock(db, MOCK_BLOCK, CHAIN);
  const row = db.prepare('SELECT * FROM blocks WHERE number = ?').get(18000000);
  expect(row).toBeDefined();
  expect(row.hash).toBe('0xblockhash');
});

test('all transactions are stored', () => {
  indexBlock(db, MOCK_BLOCK, CHAIN);
  const rows = db.prepare('SELECT * FROM transactions').all();
  expect(rows).toHaveLength(2);
});

test('all transfers are stored', () => {
  indexBlock(db, MOCK_BLOCK, CHAIN);
  const rows = db.prepare('SELECT * FROM erc20_transfers').all();
  expect(rows).toHaveLength(2);
});

test('swap is stored', () => {
  indexBlock(db, MOCK_BLOCK, CHAIN);
  const rows = db.prepare('SELECT * FROM swaps').all();
  expect(rows).toHaveLength(1);
});

test('sync_state is updated', () => {
  indexBlock(db, MOCK_BLOCK, CHAIN);
  const state = db.prepare('SELECT * FROM sync_state WHERE chain_id = ?').get(CHAIN);
  expect(state.last_indexed).toBe(18000000);
});

test('atomicity: nothing is committed if a log parse fails', () => {
  const badBlock = {
    ...MOCK_BLOCK,
    number: 18000001,
    hash: '0xbad',
    transactions: [
      {
        hash: '0xtxbad',
        from: FROM,
        to: TOKEN,
        value: '0',
        logs: [
          // Malformed: correct Transfer topic but garbage data
          { topics: [ERC20_TRANSFER_TOPIC, ethers.zeroPadValue(FROM, 32), ethers.zeroPadValue(TO, 32)], data: '0xinvalid', address: TOKEN, logIndex: 0 },
        ],
      },
    ],
  };
  expect(() => indexBlock(db, badBlock, CHAIN)).toThrow();
  const blocks = db.prepare('SELECT * FROM blocks WHERE number = 18000001').all();
  expect(blocks).toHaveLength(0);
});
