// Run with: frun test   (after fnode build)
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { React, lib, draw } from './env.mjs';

const {
  Store, Action, Provider, createStore, useStore, useSelector, shallowEqual,
  usePathSelector, useDerivedState, useMultiSelector, createSelector,
  updateStore, addToStore, removeFromStore, clearStore, batchStore, getState, getStateValue, watchStore,
  empty_object, empty_array, empty_function
} = lib;

const h = React.createElement;
const byId = (id) => (item) => item.id === id;

beforeEach(() => clearStore());

test('the names of the earlier releases are all there', () => {
  const earlier = [
    'Provider', 'Store', 'useSelector', 'Action',
    'empty_object', 'empty_array', 'empty_function',
    'usePathSelector', 'createSelector', 'useDerivedState', 'useMultiSelector',
    'updateStore', 'addToStore', 'removeFromStore', 'clearStore', 'getState', 'getStateValue'
  ];
  for (const name of earlier) assert.notEqual(lib[name], undefined, name);
  assert.equal(lib.default, Store);
  assert.deepEqual([empty_object, empty_array], [{}, []]);
  assert.equal(empty_function(), undefined);
});

test('Store.dispatch with the actions, and getState().default', () => {
  const action = Action.update('a.b.c', 1);
  assert.equal(Store.dispatch(action), action);
  assert.deepEqual(Store.getState(), { default: { a: { b: { c: 1 } } } });

  Store.dispatch(Action.update('items', [{ id: 1, n: 'a' }, { id: 2, n: 'b' }]));
  Store.dispatch(Action.update('items.[].n', 'B', byId(2)));
  Store.dispatch(Action.add('items.[]', { id: 3, n: 'c' }));
  Store.dispatch(Action.remove('items.[]', byId(1)));
  assert.deepEqual(getState().items, [{ id: 2, n: 'B' }, { id: 3, n: 'c' }]);

  Store.dispatch(Action.clear());
  assert.deepEqual(getState(), {});
});

test('getState() is the same object until something changes', () => {
  updateStore('n', 1);
  const first = Store.getState();
  assert.equal(Store.getState(), first);
  updateStore('n', 1);
  assert.equal(Store.getState(), first);
  updateStore('n', 2);
  assert.notEqual(Store.getState(), first);
});

test('what failed until 0.1.25 works: nested finders, an action sent twice, a missing array', () => {
  updateStore('g', [
    { open: true, kids: [{ id: 1, v: 0 }, { id: 2, v: 0 }] },
    { open: true, kids: [{ id: 1, v: 0 }, { id: 2, v: 0 }] }
  ]);
  Store.dispatch(Action.update('g.[].kids.[].v', 9, [group => group.open, byId(2)]));
  assert.deepEqual(getState().g.map(group => group.kids.map(kid => kid.v)), [[0, 9], [0, 9]]);

  updateStore('h', [{ id: 1, v: 0 }]);
  const action = Action.update('h.[].v', 1, byId(1));
  Store.dispatch(action);
  Store.dispatch({ ...action, value: 2 });
  Store.dispatch(action);
  assert.equal(getStateValue('h.0.v'), 1);

  assert.doesNotThrow(() => Store.dispatch(Action.update('none.[].v', 1, () => true)));
});

test('the shortcuts', () => {
  assert.equal(updateStore('cart.items', [{ id: 1 }]), true);
  assert.equal(updateStore('cart.items', getStateValue('cart.items')), false);
  addToStore('cart.items.[]', { id: 2 });
  removeFromStore('cart.items.[]', byId(1));
  assert.deepEqual(getStateValue('cart.items'), [{ id: 2 }]);
  assert.equal(getStateValue('nope.x'), undefined);

  const heard = [];
  const stop = watchStore('cart.total', (value, previous) => heard.push([previous, value]));
  updateStore('cart.total', 5);
  stop();
  updateStore('cart.total', 6);
  assert.deepEqual(heard, [[undefined, 5]]);
});

test('a component is drawn again only when what it selects changes', async () => {
  updateStore('user.name', 'Ada');
  updateStore('cart.total', 0);

  let draws = 0;
  const Name = () => { draws++; return h('b', null, useSelector(state => state.default.user.name)); };
  const screen = await draw(h(Name));
  assert.equal(screen.text(), 'Ada');
  assert.equal(draws, 1);

  await screen.during(() => updateStore('cart.total', 5));
  assert.equal(draws, 1, 'a change beside it draws nothing');

  await screen.during(() => updateStore('user.name', 'Grace'));
  assert.equal(screen.text(), 'Grace');
  assert.equal(draws, 2);

  await screen.during(() => updateStore('user.name', 'Grace'));
  assert.equal(draws, 2, 'the same value again draws nothing');

  await screen.remove();
});

test('it works with a Provider around it, as the earlier releases needed', async () => {
  updateStore('n', 1);
  const N = () => h('i', null, String(useSelector(state => state.default.n)));
  const screen = await draw(h(Provider, null, h(N)));
  assert.equal(screen.text(), '1');
  await screen.during(() => Store.dispatch(Action.update('n', 2)));
  assert.equal(screen.text(), '2');
  await screen.remove();
});

test('a selector that builds a new object: Object.is draws on every change, shallowEqual does not', async () => {
  updateStore('user', { name: 'Ada', age: 36 });
  updateStore('other', 0);

  const draws = { plain: 0, shallow: 0 };
  const Plain = () => { draws.plain++; return h('i', null, useSelector(state => ({ name: state.default.user.name })).name); };
  const Shallow = () => { draws.shallow++; return h('i', null, useSelector(state => ({ name: state.default.user.name }), shallowEqual).name); };

  const screen = await draw(h('div', null, h(Plain), h(Shallow)));
  assert.deepEqual(draws, { plain: 1, shallow: 1 });

  await screen.during(() => updateStore('other', 1));
  assert.deepEqual(draws, { plain: 2, shallow: 1 });

  await screen.remove();
});

test('usePathSelector, with and without a transform', async () => {
  updateStore('cart.items', [{ id: 1, price: 10 }, { id: 2, price: 5 }]);
  updateStore('other', 0);

  let draws = 0;
  const Cart = () => {
    draws++;
    const items = usePathSelector('cart.items');
    const ids = usePathSelector('cart.items', list => (list || []).map(item => item.id));
    const missing = usePathSelector('no.such.path');
    return h('i', null, `${items.length}:${ids.join(',')}:${String(missing)}`);
  };

  const screen = await draw(h(Cart));
  assert.equal(screen.text(), '2:1,2:undefined');

  await screen.during(() => updateStore('other', 1));
  assert.equal(draws, 1, 'a transform written in place does not draw by itself');

  await screen.during(() => addToStore('cart.items.[]', { id: 3, price: 1 }));
  assert.equal(screen.text(), '3:1,2,3:undefined');

  await screen.remove();
});

test('useDerivedState computes once for a value', async () => {
  updateStore('products', [{ id: 1, active: true }, { id: 2, active: false }]);
  updateStore('other', 0);

  let computed = 0;
  const active = (products) => { computed++; return (products || []).filter(product => product.active); };
  const Active = () => h('i', null, String(useDerivedState('products', active).length));

  const screen = await draw(h(Active));
  assert.equal(screen.text(), '1');
  const afterFirst = computed;

  await screen.during(() => updateStore('other', 1));
  assert.equal(computed, afterFirst, 'another part of the state does not compute again');

  await screen.during(() => updateStore('products.[].active', true, byId(2)));
  assert.equal(screen.text(), '2');

  await screen.remove();
});

test('createSelector keeps what it computed for the same value', () => {
  updateStore('items', [{ id: 1 }, { id: 2 }]);
  const ids = createSelector('items', items => items.map(item => item.id));
  const state = Store.getState();
  assert.equal(ids(state), ids(state));
  assert.deepEqual(ids(state), [1, 2]);

  const nothing = createSelector('no.such', value => ({ value }));
  assert.deepEqual(nothing(state), { value: undefined });
  assert.equal(nothing(state), nothing(state));
});

test('useMultiSelector reads several paths', async () => {
  updateStore('user.name', 'Ada');
  updateStore('cart.total', 3);
  updateStore('other', 0);

  let draws = 0;
  const Both = () => {
    draws++;
    const { name, total, missing } = useMultiSelector({ name: 'user.name', total: 'cart.total', missing: 'no.such' });
    return h('i', null, `${name}:${total}:${String(missing)}`);
  };

  const screen = await draw(h(Both));
  assert.equal(screen.text(), 'Ada:3:undefined');

  await screen.during(() => updateStore('other', 1));
  assert.equal(draws, 1);

  await screen.during(() => updateStore('cart.total', 4));
  assert.equal(screen.text(), 'Ada:4:undefined');
  assert.equal(draws, 2);

  await screen.remove();
});

test('batchStore: several writes, one drawing', async () => {
  updateStore('a', 0);
  updateStore('b', 0);

  let draws = 0;
  const Sum = () => { draws++; return h('i', null, String(useSelector(state => state.default.a + state.default.b))); };
  const screen = await draw(h(Sum));

  await screen.during(() => batchStore(() => { updateStore('a', 1); updateStore('b', 2); }));
  assert.equal(screen.text(), '3');
  assert.equal(draws, 2);

  await screen.remove();
});

test('a store of its own: two parts of a page that do not share', async () => {
  const left = createStore({ n: 1 });
  const right = createStore({ n: 10 });
  updateStore('n', 100);

  const N = () => {
    const store = useStore();
    return h('button', { onClick: () => store.core.update('n', store.core.get('n') + 1) }, String(useSelector(state => state.default.n)));
  };

  const screen = await draw(h('div', null,
    h(Provider, { store: left }, h(N)),
    h('span', null, '|'),
    h(Provider, { store: right }, h(N)),
    h('span', null, '|'),
    h(N)
  ));
  assert.equal(screen.text(), '1|10|100');

  await screen.during(() => { left.core.update('n', 2); right.dispatch(Action.update('n', 20)); });
  assert.equal(screen.text(), '2|20|100');
  assert.equal(getStateValue('n'), 100);

  await screen.remove();
});

test('the way @fnet/react-app shows the next form', async () => {
  let form = () => h('p', null, 'first');
  const Host = () => {
    const version = useSelector(state => state.default.formVersion);
    const Active = version ? form : React.Fragment;
    return h('div', null, h(Active));
  };

  const screen = await draw(h(Provider, null, h(Host)));
  assert.equal(screen.text(), '');

  await screen.during(() => Store.dispatch(Action.update('formVersion', 1)));
  assert.equal(screen.text(), 'first');

  form = () => h('p', null, 'second');
  await screen.during(() => Store.dispatch(Action.update('formVersion', 2)));
  assert.equal(screen.text(), 'second');

  await screen.remove();
});
