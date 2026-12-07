---
tags:
  - react-app-state
  - app-state
  - react
  - state
  - flownet
  - reference
  - ux

summary: |
  The reference for `@fnet/react-app-state`: the binding of `@fnet/app-state` for React. It
  covers what it adds to the store (hooks, a Provider, the names of the earlier releases),
  when a component is drawn again, each hook, writing and reading outside a component, a
  store of its own for a part of a page, where Flownet itself uses it, what changed from
  0.1.25 (the store left Redux), the limits and the symptoms.

queries:
  # Questions
  - "What is @fnet/react-app-state?"
  - "How do I keep the state of a React application in Flownet?"
  - "How does a React component read the state of the application?"
  - "When is a component drawn again after the state changed?"
  - "Why is my component drawn on every change of the state?"
  - "Do I need a Provider for @fnet/react-app-state?"
  - "How do I give a part of a page a state of its own?"
  - "What is the difference between @fnet/app-state and @fnet/react-app-state?"
  - "Does @fnet/react-app-state still use Redux?"
  - "What changed in @fnet/react-app-state after 0.1.25?"
  - "How does @fnet/react-app show the next form?"

  # Noun/keyword phrases
  - "@fnet/react-app-state"
  - "useSelector state.default"
  - "usePathSelector"
  - "useDerivedState"
  - "useMultiSelector"
  - "createSelector"
  - "shallowEqual"
  - "updateStore addToStore removeFromStore clearStore"
  - "batchStore watchStore"
  - "Store.dispatch Action.update"
  - "Provider store createStore useStore"
  - "useSyncExternalStore"

  # Imperative/task forms
  - "Read a value of the state in a React component"
  - "Update the state from a component"
  - "Select several paths of the state in one hook"
  - "Compute a value from the state once"
  - "Give two applications on one page a state each"
  - "Move from Redux to @fnet/app-state"

  # Symptoms
  - "A non-serializable value was detected in an action, in the path: finder.0"
  - "finder is not a function"
  - "parent.map is not a function"
  - "addToStore is deprecated"
  - "the component is drawn again although nothing it shows changed"
---

# `@fnet/react-app-state`

The reference for `@fnet/react-app-state` 0.1.26, run with React 18.3 on Node.js 24.12. Each
statement about drawing is a test in `tests/binding.test.mjs`, which draws real components
into a DOM and counts.

## What it is

The state of an application is kept by `@fnet/app-state`: one store, read and written by
paths, with no dependency and no knowledge of a framework. Its reference says what a path
is, what the writes do and what they leave untouched.

`@fnet/react-app-state` binds that store to React. It adds three things:

- **hooks**, so that a component reads a part of the state and is drawn again when that
  part changes;
- **a `Provider`**, for a part of a page that needs a store of its own;
- **the names of the earlier releases** (`Store`, `Action`, the shortcuts), which were built
  on Redux until 0.1.25 and keep working.

It is about 220 lines and depends on `@fnet/app-state` and React 18 or later.

## When a component is drawn again

```jsx
const Name = () => <b>{useSelector(state => state.default.user.name)}</b>;
```

| Then | `Name` is drawn |
| --- | --- |
| `updateStore('cart.total', 5)` | no: the selector answers the same name |
| `updateStore('user.name', 'Grace')` | yes |
| `updateStore('user.name', 'Grace')` again | no: the write changed nothing, nobody is told |

This holds because a write copies only the way to the change (see the reference of
`@fnet/app-state`): `state.default.user` is the same object after a write to `cart`, so
comparing with `Object.is` is enough and costs nothing.

**A selector that builds a new object** answers something new each time, and with
`Object.is` that reads as a change:

```jsx
useSelector(state => ({ name: state.default.user.name }));               // drawn on every change
useSelector(state => ({ name: state.default.user.name }), shallowEqual); // drawn when the name changes
```

The hooks that take a path (`usePathSelector`, `useDerivedState`, `useMultiSelector`)
compare with `shallowEqual` already.

## Reading in a component

| Hook | Gives |
| --- | --- |
| `useSelector(selector, isEqual?)` | what `selector` answers for `{ default: state }`. `isEqual` is `Object.is` unless given |
| `usePathSelector(path, transform?)` | the value at a path; with `transform`, what it makes of the value |
| `useDerivedState(path, compute)` | what `compute` makes of the value at a path. Computed once for a value: another part of the state changing does not compute again |
| `useMultiSelector({ name: path, ... })` | an object with the value of each path; a path that leads nowhere is left out |
| `useStore()` | the store the nearest `Provider` names; the store of the application without one |

```jsx
const items = usePathSelector('cart.items');
const ids = usePathSelector('cart.items', list => (list || []).map(item => item.id));
const active = useDerivedState('products', onlyActive);
const { name, total } = useMultiSelector({ name: 'user.name', total: 'cart.total' });
```

`createSelector(path, compute)` makes the selector `useDerivedState` uses, for
`useSelector(createSelector(...))` or for use outside a component. Keep it in a `useMemo` or
outside the component: a selector made anew on each drawing remembers nothing.

The state under `state.default` is the state of the store. The `default` level is how the
earlier releases shaped it and it stays.

## Writing, and reading outside a component

These work anywhere: in an event handler, in a module, in a function a flow calls.

| Function | Does |
| --- | --- |
| `updateStore(path, value, finder?)` | set the value at a path |
| `addToStore(path, value, finder?)` | `items.[]`: put a value at the end of the array |
| `removeFromStore(path, finder?)` | remove a key, or the items a finder accepts |
| `clearStore()` | empty the state |
| `batchStore(fn)` | several writes, told once: the components are drawn once |
| `getState()` | the state |
| `getStateValue(path)` | the value at a path |
| `watchStore(path, listener)` | call `listener(value, previous)` when the value at the path changes; returns the function that stops it |

Each write answers `true` when the state changed. They act on the store of the application.

## Store and Action

The form the earlier releases had, still there:

```js
import Store, { Action } from '@fnet/react-app-state';

Store.dispatch(Action.update('a.b.c', 1));
Store.dispatch(Action.update('items.[].n', 'B', item => item.id === 2));
Store.dispatch(Action.add('items.[]', { id: 3 }));
Store.dispatch(Action.remove('items.[]', item => item.id === 1));
Store.dispatch(Action.clear());

Store.getState();          // { default: state }, the same object until something changes
Store.subscribe(listener); // every change; returns the function that stops it
Store.core;                // the store of @fnet/app-state under it
```

`Store.dispatch` returns the action. An action can be sent again.

## A store of its own

The hooks read the store of the application by themselves, so an application with one state
needs no `Provider`. (One that has it, because the earlier releases needed it, keeps working.)

A part of a page that must not share that state gets a store of its own:

```jsx
import { Provider, createStore, useStore, useSelector } from '@fnet/react-app-state';

const left = createStore({ n: 1 });
const right = createStore({ n: 10 });

<>
  <Provider store={left}><Counter /></Provider>
  <Provider store={right}><Counter /></Provider>
  <Counter />   {/* reads the store of the application */}
</>

function Counter() {
  const store = useStore();
  const n = useSelector(state => state.default.n);
  return <button onClick={() => store.core.update('n', n + 1)}>{n}</button>;
}
```

A store made by `createStore` has `dispatch`, `getState`, `subscribe` and `core`. Its writes
are on `core` (`update`, `add`, `remove`, `clear`, `batch`, `watch`); the shortcuts
(`updateStore` and the others) always mean the store of the application.

This is for two applications on one page, a component with state that is used twice, and a
test that must not see what another test wrote.

## Where Flownet uses it

- **`@fnet/react-app`**, which shows the forms of a flow, tells its host to draw the next
  form by writing a number: `Store.dispatch(Action.update('formVersion', n))`, read with
  `useSelector(state => state.default.formVersion)`.
- **A flow project with a form step** gets `@fnet/react-app` and `@fnet/react-app-state` as
  dependencies from the build.
- **The app layer of a node** wraps the component in `<Provider>` when the project file has
  `features: react_app_state_enabled: true` (read in the template
  `index-js-with-react-host.njk` of the CLI; not run for this document).

## What changed from 0.1.25

Until 0.1.25 the store was a Redux store (Redux Toolkit, react-redux) with one reducer that
did the path writes. From 0.1.26 the store is `@fnet/app-state`, and this package holds the
hooks only.

| | 0.1.25 | 0.1.26 |
| --- | --- | --- |
| dependencies | `@reduxjs/toolkit`, `react-redux`, `is-function` | `@fnet/app-state` |
| `Provider` | needed around the application | optional; takes a `store` |
| a path with two `[]` when the first finder accepts two items | `finder is not a function` | works |
| the same action object sent twice | `finder is not a function` | works |
| a write through an array that is not there | `parent.map is not a function` | changes nothing |
| a write of the value that is already there | new state, every selector runs | nothing happens |
| `items.0.n` (an index in a path) | turned the array into an object | sets the item |
| an action with a finder, in a development build | Redux warns: `A non-serializable value was detected in an action` | no warning |
| a write in a development build, on a state of 1,200 objects | about 13 ms: Redux Toolkit checks the whole state | under 0.01 ms |
| a write with `NODE_ENV=production` | 0.2 µs | 0.25 µs |
| `addToStore`, `removeFromStore` | warned that they are deprecated | plain shortcuts, like `updateStore` |
| what the shortcuts return | the action | whether anything changed |
| new | | `createStore`, `useStore`, `batchStore`, `watchStore`, `shallowEqual`, `Store.core` |

What no longer exists: the Redux developer tools, and the Redux store itself
(`Store.replaceReducer` and middleware). `Store` has `dispatch`, `getState` and `subscribe`
as before.

## Limits

- **React 18 or later.** The hooks use `useSyncExternalStore`.
- **One selector, one comparison.** `useSelector` compares what the selector answers, not
  what is inside it: an object built in the selector needs `shallowEqual`, and an object
  built two levels deep needs a path hook or a selector that answers the parts.
- **The shortcuts mean the store of the application.** In a part with a store of its own,
  write through `useStore().core`.
- Everything in "Limits" of the reference of `@fnet/app-state` holds here: no dots in keys,
  `[]` is for writes, the state is not frozen.

## Symptoms

| Symptom | Cause | Do |
| --- | --- | --- |
| a component is drawn on every change of the state | its selector builds a new object or array | pass `shallowEqual`, or use `usePathSelector` |
| a component is not drawn after a change | an object of the state was changed in place | write with `updateStore` |
| `A non-serializable value was detected in an action, in the path: finder.0` | 0.1.25 or earlier with a finder | update to 0.1.26 |
| `finder is not a function`, `parent.map is not a function` | 0.1.25 or earlier (see the table above) | update to 0.1.26 |
| a component under a `Provider store={...}` does not see `updateStore(...)` | the shortcut wrote to the store of the application | `useStore().core.update(...)` |

## Tests

`fnode build`, then `frun test`: `tests/binding.test.mjs` runs on the built package
(in the workspace of the project, where `frun test` runs them), with React and a DOM (jsdom) from the same folder, so the package and
the tests share one React.
