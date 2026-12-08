const test = require('node:test');
const assert = require('node:assert/strict');
const { createCarryState } = require('./carry-state.js');
const makeStorage = () => {
  const map = new Map();
  return { getItem: key => map.get(key), setItem: (key, value) => map.set(key, value) };
};

test('builds one board from two sections without duplicates', () => {
  const carry = createCarryState();
  assert.equal(carry.toggle('overview:balance:12'), true);
  assert.equal(carry.toggle('expenses:groceries:11'), true);
  assert.equal(carry.build(), 2);
  assert.deepEqual(carry.board, ['overview:balance:12', 'expenses:groceries:11']);
  assert.deepEqual(carry.queue, []);
  assert.equal(carry.toggle('overview:balance:12'), false);
  assert.equal(carry.build(), 0);
});

test('persists queue and board; supports reorder, remove, and reset', () => {
  const config = {key:'test', storage:makeStorage()};
  let carry = createCarryState(config);
  carry.toggle('a');
  carry.toggle('b');
  carry.build();
  carry.move(1, -1);
  carry.toggle('c');
  carry = createCarryState(config);
  assert.deepEqual(carry.board, ['b','a']);
  assert.deepEqual(carry.queue, ['c']);
  carry.move(0, -1);
  carry.remove('a');
  carry.discard('c');
  assert.deepEqual(carry.board, ['b']);
  assert.deepEqual(carry.queue, []);
  carry.reset();
  assert.deepEqual(createCarryState(config).board, []);
});

test('sanitizes restored state and handles unavailable storage', () => {
  const storage = makeStorage();
  storage.setItem('test', JSON.stringify({ queue:['a','a','b','invalid'], board:['b','b',42] }));
  const carry = createCarryState({key:'test', storage, isValid:id=>['a','b'].includes(id)});
  assert.deepEqual(carry.queue, ['a']);
  assert.deepEqual(carry.board, ['b']);
  assert.equal(carry.toggle('a'), false);
  assert.equal(carry.toggle('invalid'), false);
  const broken = createCarryState({key:'test', storage:{getItem(){throw Error()},setItem(){throw Error()}}});
  broken.toggle('a');
  assert.equal(broken.build(), 1);
});
