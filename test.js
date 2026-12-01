const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const names = [...html.matchAll(/<h2>(.*?)<\/h2>/g)].map(match => match[1]);
assert.equal(names.length, 3);
const cards = names.map(name => ({ hidden: false, querySelector: () => ({ textContent: name }) }));
const search = { value: '', addEventListener: (_, listener) => { search.input = listener; } };
const noResults = { hidden: true };
const document = {
  querySelector: selector => selector === '#search' ? search : noResults,
  querySelectorAll: () => cards,
};
vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], { document });

function check(query, visible, message) {
  search.value = query;
  search.input();
  assert.deepEqual(cards.filter(card => !card.hidden).map(card => card.querySelector().textContent), visible);
  assert.equal(!noResults.hidden, message);
}
check('  ОРИОН  ', ['Орион'], false);
check('несуществующее', [], true);
check('', names, false);
