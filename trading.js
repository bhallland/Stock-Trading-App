(function (root, factory) {
  const trading = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = trading;
  else root.Trading = trading;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const stocks = Object.freeze({
    ACME: Object.freeze({ name: 'Acme Example', price: 5000 }),
    BIRCH: Object.freeze({ name: 'Birch Example', price: 12500 }),
    CEDAR: Object.freeze({ name: 'Cedar Example', price: 2500 })
  });
  const startingCash = 1000000;

  function newAccount() {
    return { cash: startingCash, holdings: {}, history: [] };
  }

  function isValidAccount(account) {
    if (!account || !Number.isSafeInteger(account.cash) || account.cash < 0 ||
        account.cash > startingCash || !account.holdings ||
        typeof account.holdings !== 'object' || Array.isArray(account.holdings) ||
        !Array.isArray(account.history)) return false;
    return Object.entries(account.holdings).every(([symbol, quantity]) =>
      Object.hasOwn(stocks, symbol) && Number.isSafeInteger(quantity) && quantity > 0 &&
      quantity <= startingCash / stocks[symbol].price
    ) && account.history.every(trade =>
      trade && (trade.action === 'buy' || trade.action === 'sell') &&
      Object.hasOwn(stocks, trade.symbol) && Number.isSafeInteger(trade.quantity) &&
      trade.quantity > 0 && trade.quantity <= startingCash / stocks[trade.symbol].price
    ) && account.cash + holdingsValue(account) <= startingCash;
  }

  function holdingsValue(account) {
    return Object.entries(account.holdings).reduce(
      (total, [symbol, quantity]) => total + stocks[symbol].price * quantity, 0
    );
  }

  function trade(account, action, symbol, quantity) {
    if (!isValidAccount(account)) throw new Error('The practice account is invalid. Reset it to continue.');
    if (action !== 'buy' && action !== 'sell') throw new Error('Choose to buy or sell.');
    if (!Object.hasOwn(stocks, symbol)) throw new Error('Choose a listed stock.');
    if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new Error('Enter a positive whole number of shares.');
    const cost = stocks[symbol].price * quantity;
    if (!Number.isSafeInteger(cost)) throw new Error('The number of shares is too large.');
    const owned = account.holdings[symbol] || 0;
    if (action === 'buy' && cost > account.cash) throw new Error('Not enough virtual cash for this purchase.');
    if (action === 'sell' && quantity > owned) throw new Error('You cannot sell more shares than you own.');
    const holdings = { ...account.holdings };
    const remaining = action === 'buy' ? owned + quantity : owned - quantity;
    if (remaining) holdings[symbol] = remaining;
    else delete holdings[symbol];
    return {
      cash: account.cash + (action === 'buy' ? -cost : cost),
      holdings,
      history: [{ action, symbol, quantity }, ...account.history]
    };
  }

  return { stocks, newAccount, isValidAccount, holdingsValue, trade };
});
