import test from 'node:test';
import assert from 'node:assert/strict';
import { getDashboardRoute, getInitials, getLowestPrice } from './src/utils/formatters.js';

test('getInitials uses the first two non-empty name parts', () => {
  assert.equal(getInitials('  Ada   Lovelace Byron '), 'AL');
  assert.equal(getInitials('eventora'), 'E');
});

test('getLowestPrice returns the lowest listed ticket price and handles empty data', () => {
  assert.equal(getLowestPrice({ ticket_types: [{ price: 900 }, { price: '250' }] }), 250);
  assert.equal(getLowestPrice({ ticket_types: [] }), 0);
  assert.equal(getLowestPrice(null), 0);
});

test('getDashboardRoute selects the route for each role', () => {
  assert.equal(getDashboardRoute('admin'), '/admin-dashboard');
  assert.equal(getDashboardRoute('organizer'), '/organizer-dashboard');
  assert.equal(getDashboardRoute('customer'), '/customer-dashboard');
});
