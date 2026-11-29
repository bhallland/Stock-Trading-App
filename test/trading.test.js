const test = require('node:test');
const assert = require('node:assert/strict');
const { newAccount, trade, holdingsValue, isValidAccount } = require('../trading.js');

test('buying and selling updates cash, holdings and history', () => {
  const initial = newAccount();
  const bought = trade(initial, 'buy', 'ACME', 2);
  assert.equal(initial.cash, 1000000);
  assert.equal(bought.cash, 990000);
  assert.equal(holdingsValue(bought), 10000);
  assert.equal(bought.holdings.ACME, 2);
  const sold = trade(bought, 'sell', 'ACME', 2);
  assert.equal(sold.cash, 1000000);
  assert.deepEqual(sold.holdings, {});
  assert.deepEqual(sold.history.map(item => item.action), ['sell', 'buy']);
  assert.ok(isValidAccount(sold));
});

test('invalid trades do not change the account', () => {
  const account = newAccount();
  for (const [action, symbol, quantity] of [
    ['buy', 'ACME', 0], ['buy', 'ACME', 1.5], ['buy', 'ACME', -1],
    ['buy', 'ACME', Number.MAX_SAFE_INTEGER], ['buy', 'ACME', 201],
    ['sell', 'ACME', 1], ['buy', 'UNKNOWN', 1], ['other', 'ACME', 1]
  ]) {
    assert.throws(() => trade(account, action, symbol, quantity));
  }
  assert.deepEqual(account, newAccount());
});

test('invalid saved accounts are rejected', () => {
  assert.equal(isValidAccount(null), false);
  assert.equal(isValidAccount({ cash: -1, holdings: {}, history: [] }), false);
  assert.equal(isValidAccount({ cash: 0, holdings: { UNKNOWN: 1 }, history: [] }), false);
  assert.equal(isValidAccount({ cash: 1000000, holdings: { ACME: 1 }, history: [] }), false);
  assert.equal(isValidAccount({ cash: 0, holdings: {}, history: [{ action: 'buy', symbol: 'ACME', quantity: 0 }] }), false);
});
