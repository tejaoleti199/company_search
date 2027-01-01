const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { search, distance } = require('../search.js');

function parseCSV(text) {
  const rows = [];
  let row = [], value = '', quoted = false;
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') value += char;
      else if (text[i + 1] === '"') { value += '"'; i++; }
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ',') { row.push(value); value = ''; }
    else if (char === '\n') { row.push(value); rows.push(row); row = []; value = ''; }
    else value += char;
  }
  if (value || row.length) row.push(value);
  if (row.length) rows.push(row);
  const [header, ...body] = rows;
  return body.map(values => Object.fromEntries(header.map((key, i) => [key, values[i] || ''])));
}

const companies = parseCSV(fs.readFileSync(require('node:path').join(__dirname, '..', 'companies.csv'), 'utf8'));

test('CSV contains 600 companies and all required fields', () => {
  assert.equal(companies.length, 600);
  for (const company of companies) {
    for (const field of ['company_number', 'name', 'old_name', 'state', 'incorporated', 'status', 'paid_up_capital_inr']) {
      assert.ok(field in company, `Missing ${field}`);
    }
  }
});

test('misspelled current name ranks a matching company first', () => {
  const results = search(companies, 'Kaveriya Tradng');
  assert.ok(results.length > 0);
  assert.match(results[0].company.name, /Kaveriya Trading/i);
});

test('old name finds the current company and identifies the match source', () => {
  const results = search(companies, 'Everline Foods');
  assert.equal(results.length, 1);
  assert.equal(results[0].company.company_number, 'U91543WB1991PTC100411');
  assert.equal(results[0].via, 'old');
});

test('company number finds the exact company', () => {
  const results = search(companies, 'U63241UP2023PTC100000');
  assert.equal(results[0].company.name, 'Chandika Textiles Private Limited');
  assert.equal(results[0].via, 'number');
});

test('unknown query produces no ordinary match', () => {
  assert.equal(search(companies, 'zzzzzzzzzzzzzz').length, 0);
});

test('transposed letters count as a nearby Damerau-Levenshtein distance', () => {
  assert.equal(distance('tradng', 'trading'), 1);
  assert.equal(distance('ab', 'ba'), 1);
});
