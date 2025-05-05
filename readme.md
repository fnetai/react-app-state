# @fnet/react-app-state

The **@fnet/react-app-state** is a utility for managing application state in React applications using Redux. It simplifies the process of adding, updating, removing, and clearing state within your application by providing a pre-configured store and a set of actions that can be used to modify the state.

## How It Works

The project leverages Redux to manage the state of a React application. It provides actions for updating, adding to, and removing from the application state. Each action is designed to work with paths in the state, allowing for targeted updates. The store is configured to support Redux DevTools, which can help in tracking changes to the application state during development.

## Key Features

- **Pre-Configured Redux Store**: The project includes a ready-to-use Redux store configured with a reducer that handles common state operations.
- **State Management Actions**: The utility provides a set of actions (`add`, `remove`, `update`, `clear`) to manage complex state updates through paths.
- **Context Provider**: Includes a `ReduxProvider` component that wraps the React application, connecting it to the store.
- **Integration with Redux DevTools**: The store is configured to support Redux DevTools, allowing for easier debugging of state changes.
- **Selector Utilities**: Provides path-based selector utilities for easily accessing and deriving state.

## Selector Utilities

The library provides several selector utilities to make it easier to access and derive state:

### usePathSelector

Select a value from the state using a dot-notation path:

```jsx
// Basic usage
const user = usePathSelector('user.profile');

// With transform function
const username = usePathSelector('user.name', name => name?.toUpperCase());
```

### useDerivedState

Compute derived state from a path:

```jsx
const cartTotal = useDerivedState('cart.items', items =>
  items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0
);
```

### useMultiSelector

Select multiple values from state using a map of paths:

```jsx
const { products, notifications } = useMultiSelector({
  products: 'products.list',
  notifications: 'notifications.unread'
});
```

### createSelector

Create a memoized selector function:

```jsx
const selectActiveProducts = createSelector('products.list',
  products => products?.filter(p => p.active) || []
);

// Use with useSelector
const activeProducts = useSelector(selectActiveProducts);
```

## Conclusion

@fnet/react-app-state is a practical tool designed to simplify state management in React applications by leveraging Redux. Its pre-configured store and easy-to-use actions make it easier for developers to manage state changes effectively without the need for extensive setup. This can be particularly useful for developers looking for a straightforward solution to handle application state in a structured manner.
