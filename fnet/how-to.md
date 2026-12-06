# Using @fnet/react-app-state

## Write

```js
import { updateStore, addToStore, removeFromStore, clearStore, batchStore } from '@fnet/react-app-state';

updateStore('user.name', 'Ada');                                // set; what is missing is created
updateStore('items.[].done', true, item => item.id === 2);      // in the items a finder accepts
addToStore('items.[]', { id: 3 });                              // at the end of an array
removeFromStore('items.[]', item => item.id === 1);             // out of an array
removeFromStore('user.name');                                   // a key
batchStore(() => { updateStore('a', 1); updateStore('b', 2); }); // several writes, one drawing
clearStore();
```

Each write answers whether anything changed. They work in a component and outside one.

## Read in a component

```jsx
import { useSelector, usePathSelector, useDerivedState, useMultiSelector, shallowEqual } from '@fnet/react-app-state';

const name = useSelector(state => state.default.user?.name);       // a selector
const items = usePathSelector('cart.items');                       // a path
const ids = usePathSelector('cart.items', list => (list || []).map(item => item.id)); // with a transform
const active = useDerivedState('products', onlyActive);            // computed once for a value
const { name, total } = useMultiSelector({ name: 'user.name', total: 'cart.total' }); // several paths
```

A selector that builds a new object each time needs `shallowEqual` as its second argument:
`useSelector(state => ({ name: state.default.user.name }), shallowEqual)`.

## Read outside a component

```js
import { getState, getStateValue, watchStore } from '@fnet/react-app-state';

getStateValue('cart.items.0.name');
const stop = watchStore('cart.total', (total, previous) => { ... });
```

## A store of its own

```jsx
import { Provider, createStore, useStore } from '@fnet/react-app-state';

const store = createStore({ step: 1 });

<Provider store={store}>
  <Wizard />   {/* the hooks in here read this store */}
</Provider>

const store = useStore();          // in a component: the store the nearest Provider names
store.core.update('step', 2);      // its writes: update, add, remove, clear, batch, watch
```

## From an earlier release

Everything that was exported until 0.1.25 still is: `Provider`, `Store`, `Action`,
`useSelector`, the selector hooks, the shortcuts. `Store.dispatch(Action.update('a.b', 1))`
works as before, and so does a selector written as `state => state.default.a`.
