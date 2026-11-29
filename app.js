(function () {
  'use strict';

  const storageKey = 'stock-trading-practice-v1';
  const { stocks, newAccount, isValidAccount, holdingsValue, trade } = Trading;
  const stock = document.getElementById('stock');
  const quantity = document.getElementById('quantity');
  const message = document.getElementById('message');
  const storageMessage = document.getElementById('storage-message');
  const money = cents => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  let account = newAccount();

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (isValidAccount(parsed)) account = parsed;
      else storageMessage.textContent = 'Saved practice data was invalid. A new account was started.';
    }
  } catch {
    storageMessage.textContent = 'Saved practice data could not be loaded. A new account was started.';
  }

  for (const [symbol, details] of Object.entries(stocks)) {
    const option = document.createElement('option');
    option.value = symbol;
    option.textContent = `${details.name} (${symbol}) — ${money(details.price)} per share`;
    stock.appendChild(option);
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(account));
      storageMessage.textContent = 'Practice data is saved in this browser.';
    } catch {
      storageMessage.textContent = 'Practice data could not be saved in this browser.';
    }
  }

  function listItems(id, entries, emptyText) {
    const list = document.getElementById(id);
    list.replaceChildren();
    for (const text of entries.length ? entries : [emptyText]) {
      const item = document.createElement('li');
      item.textContent = text;
      list.appendChild(item);
    }
  }

  function estimate() {
    const count = Number(quantity.value);
    const cost = stocks[stock.value].price * count;
    document.getElementById('estimate').textContent =
      Number.isSafeInteger(count) && count > 0 && Number.isSafeInteger(cost)
        ? `Estimated total: ${money(cost)}`
        : 'Enter a positive whole number of shares.';
  }

  function render() {
    const value = holdingsValue(account);
    document.getElementById('cash').textContent = money(account.cash);
    document.getElementById('holdings-value').textContent = money(value);
    document.getElementById('total-value').textContent = money(account.cash + value);
    listItems('holdings', Object.entries(account.holdings).map(([symbol, count]) =>
      `${symbol}: ${count} ${count === 1 ? 'share' : 'shares'} · ${money(stocks[symbol].price * count)}`
    ), 'No shares yet. Try buying one above.');
    listItems('history', account.history.map(item =>
      `${item.action === 'buy' ? 'Bought' : 'Sold'} ${item.quantity} ${item.quantity === 1 ? 'share' : 'shares'} of ${item.symbol} for ${money(stocks[item.symbol].price * item.quantity)}`
    ), 'No practice trades yet.');
    estimate();
  }

  stock.addEventListener('change', estimate);
  quantity.addEventListener('input', estimate);
  document.getElementById('trade-form').addEventListener('submit', event => {
    event.preventDefault();
    try {
      const action = event.submitter ? event.submitter.value : 'buy';
      account = trade(account, action, stock.value, Number(quantity.value));
      message.textContent = `${action === 'buy' ? 'Purchase' : 'Sale'} completed using virtual money.`;
      save();
      render();
    } catch (error) {
      message.textContent = error.message;
    }
  });

  document.getElementById('reset').addEventListener('click', () => {
    if (!confirm('Reset your virtual cash, holdings, and trade history?')) return;
    account = newAccount();
    message.textContent = 'Your practice account has been reset.';
    save();
    render();
  });

  render();
})();
