# @fnet/react-app-state

The state of an application for React: one store, read and written by paths, and components
that are drawn again only when the part they read has changed.

```jsx
import { useSelector, usePathSelector, updateStore, addToStore } from '@fnet/react-app-state';

function Cart() {
  const items = usePathSelector('cart.items') || [];
  const total = useSelector(state => state.default.cart?.total);
  return <p>{items.length} items, {total}</p>;
}

updateStore('cart.total', 10);
addToStore('cart.items.[]', { id: 1, name: 'Tea' });
updateStore('cart.items.[].name', 'Green tea', item => item.id === 1);
```

The store itself is [`@fnet/app-state`](https://github.com/fnetai/app-state), which has no
dependency and knows no framework. This package is its binding for React: the hooks, a
`Provider` for a store of its own, and the names the earlier releases had.

- **Paths, not actions.** `updateStore('user.name', 'Ada')`. `[]` stands for the items of an
  array, and a finder says which.
- **Only what changed is drawn.** A write copies only the way to the change, so a component
  that reads `user` is not drawn when `cart` changes.
- **No Provider needed.** The hooks read the store of the application by themselves. A
  `Provider` is for a part of the page that needs a store of its own.

The reference, with every hook and case:
[.justai/expert/reference/react-app-state.md](https://github.com/fnetai/react-app-state/blob/main/.justai/expert/reference/react-app-state.md).
