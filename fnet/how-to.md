# Developer Guide for @fnet/react-app-state

## Overview

The `@fnet/react-app-state` library is designed to provide a flexible and efficient way to manage and interact with application state within React applications, utilizing Redux under the hood. It offers a set of hooks and utilities that simplify the handling of complex state management, focus on usage efficiency, and support for optimizations through memoization. Key features include:

- Custom hooks for state selection and derived state computation.
- Action creators for modifying the application state.
- Easy integration with existing React and Redux setups.
- Optimized selector utilities with built-in memoization.

## Table of Contents

1. [Installation](#installation)
2. [Basic Usage](#basic-usage)
   - [Setting Up the Provider](#setting-up-the-provider)
   - [Modifying State](#modifying-state)
     - [Using Action Creators](#using-action-creators)
     - [Using Shortcut Functions](#using-shortcut-functions)
   - [Selecting State](#selecting-state)
3. [Selector Utilities](#selector-utilities)
   - [usePathSelector](#usepathselector)
   - [useDerivedState](#usederivedstate)
   - [useMultiSelector](#usemultiselector)
   - [createSelector](#createselector)
4. [Advanced Usage](#advanced-usage)
   - [Working with Arrays](#working-with-arrays)
   - [Performance Optimization](#performance-optimization)
5. [Examples](#examples)
   - [Form Management](#form-management)
   - [Filtered List](#filtered-list)
   - [Shopping Cart](#shopping-cart)

## Installation

To get started with `@fnet/react-app-state`, you can install it via npm or yarn. Here's how:

Using npm:

```bash
npm install @fnet/react-app-state
```

Using yarn:

```bash
yarn add @fnet/react-app-state
```

## Basic Usage

### Setting Up the Provider

To use the library, wrap your React component tree with the `Provider` from `@fnet/react-app-state`. This sets up the Redux store and makes it available to all components in your application.

```jsx
import React from 'react';
import { Provider } from '@fnet/react-app-state';

function App() {
  return (
    <Provider>
      <MyComponent />
    </Provider>
  );
}
```

### Modifying State

You can modify state in two ways: using the traditional Redux approach with `Store.dispatch` and `Action` creators, or using the more concise shortcut functions.

#### Using Action Creators

```jsx
import React from 'react';
import Store, { Action } from '@fnet/react-app-state';

function MyComponent() {
  // Update state
  const handleUpdate = () => {
    Store.dispatch(Action.update('user', {
      name: 'John Doe',
      email: 'john@example.com'
    }));
  };

  // Add to state
  const handleAdd = () => {
    const newItem = { id: Date.now(), name: 'New Item' };
    Store.dispatch(Action.add('items', newItem));
  };

  // Remove from state
  const handleRemove = (id) => {
    Store.dispatch(Action.remove('items', item => item.id === id));
  };

  // Clear state
  const handleClear = () => {
    Store.dispatch(Action.clear());
  };

  return (
    <div>
      <button onClick={handleUpdate}>Update User</button>
      <button onClick={handleAdd}>Add Item</button>
      <button onClick={() => handleRemove(123)}>Remove Item</button>
      <button onClick={handleClear}>Clear State</button>
    </div>
  );
}
```

#### Using Shortcut Functions

For a more concise syntax, you can use the shortcut functions that combine `Store.dispatch` and `Action` creators:

```jsx
import React from 'react';
import {
  updateStore,
  clearStore,
  getState,
  getStateValue
} from '@fnet/react-app-state';

function MyComponent() {
  // Update state
  const handleUpdate = () => {
    updateStore('user', {
      name: 'John Doe',
      email: 'john@example.com'
    });
  };

  // Add to state
  const handleAdd = () => {
    // Get current items
    const currentItems = getStateValue('items') || [];

    // Create new item
    const newItem = { id: Date.now(), name: 'New Item' };

    // Add new item to the array
    const updatedItems = [...currentItems, newItem];

    // Update the state
    updateStore('items', updatedItems);
  };

  // Remove from state
  const handleRemove = (id) => {
    // Get current items
    const currentItems = getStateValue('items') || [];

    // Filter out the item with the given id
    const updatedItems = currentItems.filter(item => item.id !== id);

    // Update the state
    updateStore('items', updatedItems);
  };

  // Clear state
  const handleClear = () => {
    clearStore();
  };

  // Get entire state
  const handleLogState = () => {
    console.log(getState());
  };

  // Get specific value from state
  const handleGetUser = () => {
    const user = getStateValue('user');
    console.log(user);
  };

  return (
    <div>
      <button onClick={handleUpdate}>Update User</button>
      <button onClick={handleAdd}>Add Item</button>
      <button onClick={() => handleRemove(123)}>Remove Item</button>
      <button onClick={handleClear}>Clear State</button>
      <button onClick={handleLogState}>Log State</button>
      <button onClick={handleGetUser}>Log User</button>
    </div>
  );
}
```

### Selecting State

Use the various selector hooks to access state in your components:

```jsx
import React from 'react';
import { usePathSelector, useDerivedState, useMultiSelector } from '@fnet/react-app-state';

function MyComponent() {
  // Basic path selection
  const user = usePathSelector('user');

  // Derived state
  const itemCount = useDerivedState('items', items => items?.length || 0);

  // Multiple selections
  const { profile, settings } = useMultiSelector({
    profile: 'user.profile',
    settings: 'app.settings'
  });

  return (
    <div>
      <h2>Welcome, {user?.name}</h2>
      <p>You have {itemCount} items</p>
      <p>Theme: {settings?.theme}</p>
    </div>
  );
}
```

## Selector Utilities

### usePathSelector

The `usePathSelector` hook allows you to select values from the state using a dot-notation path. It also supports an optional transform function to modify the selected value.

```jsx
import React from 'react';
import { usePathSelector } from '@fnet/react-app-state';

function UserProfile() {
  // Basic usage
  const username = usePathSelector('user.name');

  // With transform function
  const uppercaseName = usePathSelector('user.name', name =>
    name ? name.toUpperCase() : ''
  );

  return (
    <div>
      <p>Username: {username}</p>
      <p>Uppercase: {uppercaseName}</p>
    </div>
  );
}
```

### useDerivedState

The `useDerivedState` hook computes derived values from the state. It's perfect for calculations, filtering, or any transformation that depends on state values.

```jsx
import React from 'react';
import { useDerivedState } from '@fnet/react-app-state';

function CartSummary() {
  // Calculate cart total
  const cartTotal = useDerivedState('cart.items', items =>
    items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0
  );

  // Calculate discounted total
  const discountedTotal = useDerivedState('cart.items', items => {
    const total = items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0;
    return total > 100 ? total * 0.9 : total; // 10% discount over $100
  });

  return (
    <div>
      <p>Cart Total: ${cartTotal}</p>
      <p>Discounted Total: ${discountedTotal}</p>
    </div>
  );
}
```

### useMultiSelector

The `useMultiSelector` hook allows you to select multiple values from the state in a single hook call, which is more efficient than using multiple separate selectors.

```jsx
import React from 'react';
import { useMultiSelector } from '@fnet/react-app-state';

function Dashboard() {
  // Select multiple values at once
  const { user, notifications, cartItems } = useMultiSelector({
    user: 'user',
    notifications: 'notifications.unread',
    cartItems: 'cart.items'
  });

  return (
    <div>
      <h2>Welcome, {user?.name}</h2>
      <p>You have {notifications} unread notifications</p>
      <p>{cartItems?.length || 0} items in your cart</p>
    </div>
  );
}
```

### createSelector

The `createSelector` function creates memoized selectors that only recompute when their inputs change. This is crucial for performance optimization when working with derived data.

```jsx
import React from 'react';
import { useSelector, createSelector } from '@fnet/react-app-state';

function ProductList() {
  // Create a memoized selector for active products
  const selectActiveProducts = React.useMemo(() =>
    createSelector('products', products =>
      products?.filter(p => p.active) || []
    ),
  []);

  // Use the selector
  const activeProducts = useSelector(selectActiveProducts);

  return (
    <div>
      <h2>Active Products</h2>
      <ul>
        {activeProducts.map(product => (
          <li key={product.id}>{product.name}</li>
        ))}
      </ul>
    </div>
  );
}
```

## Advanced Usage

### Working with Arrays

You can work with arrays in the state using finder functions to update or remove specific items:

```jsx
import React from 'react';
import Store, { Action } from '@fnet/react-app-state';

function ArrayExample() {
  // Function to find an item by ID
  const findById = (id) => (item) => item.id === id;

  // Update an item in an array
  const handleUpdateItem = (id, newData) => {
    Store.dispatch(Action.update('items', newData, findById(id)));
  };

  // Remove an item from an array
  const handleRemoveItem = (id) => {
    Store.dispatch(Action.remove('items', findById(id)));
  };

  return (
    <div>
      <button onClick={() => handleUpdateItem(123, { id: 123, name: 'Updated Item' })}>
        Update Item
      </button>
      <button onClick={() => handleRemoveItem(123)}>
        Remove Item
      </button>
    </div>
  );
}
```

### Performance Optimization

When selectors return new references (objects or arrays), use memoization to prevent unnecessary rerenders:

```jsx
import React from 'react';
import { usePathSelector } from '@fnet/react-app-state';

function OptimizedComponent() {
  // usePathSelector is already memoized internally
  const items = usePathSelector('items');

  // Use useMemo for complex computations
  const processedItems = React.useMemo(() => {
    return items?.map(item => ({
      ...item,
      processed: true,
      total: item.price * item.quantity
    }));
  }, [items]);

  return (
    <div>
      {processedItems?.map(item => (
        <div key={item.id}>
          {item.name}: ${item.total}
        </div>
      ))}
    </div>
  );
}
```

## Examples

### Form Management

```jsx
import React from 'react';
import Store, { Action, usePathSelector } from '@fnet/react-app-state';

function UserForm() {
  // Select form state
  const user = usePathSelector('user', user => user || {});

  // Handle input changes
  const handleChange = (field, value) => {
    Store.dispatch(Action.update(`user.${field}`, value));
  };

  // Submit form
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted with:', user);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Name:</label>
        <input
          type="text"
          value={user.name || ''}
          onChange={(e) => handleChange('name', e.target.value)}
        />
      </div>
      <div>
        <label>Email:</label>
        <input
          type="email"
          value={user.email || ''}
          onChange={(e) => handleChange('email', e.target.value)}
        />
      </div>
      <button type="submit">Save</button>
    </form>
  );
}
```

### Filtered List

```jsx
import React from 'react';
import Store, { Action, useDerivedState, usePathSelector } from '@fnet/react-app-state';

function FilteredList() {
  // Select products and filter state
  const products = usePathSelector('products', products => products || []);
  const filter = usePathSelector('filter', filter => filter || '');

  // Compute filtered products
  const filteredProducts = useDerivedState('products', (products) => {
    if (!products || !filter) return products || [];
    return products.filter(product =>
      product.name.toLowerCase().includes(filter.toLowerCase())
    );
  });

  // Handle filter changes
  const handleFilterChange = (e) => {
    Store.dispatch(Action.update('filter', e.target.value));
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Search products..."
        value={filter}
        onChange={handleFilterChange}
      />

      <ul>
        {filteredProducts.map(product => (
          <li key={product.id}>{product.name} - ${product.price}</li>
        ))}
      </ul>
    </div>
  );
}
```

### Shopping Cart

```jsx
import React from 'react';
import Store, { Action, usePathSelector, useDerivedState } from '@fnet/react-app-state';

function ShoppingCart() {
  // Select cart items
  const cartItems = usePathSelector('cart.items', items => items || []);

  // Calculate cart total
  const cartTotal = useDerivedState('cart.items', items =>
    items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0
  );

  // Add item to cart
  const handleAddItem = (product) => {
    // Check if product already in cart
    const existingItem = cartItems.find(item => item.id === product.id);

    if (existingItem) {
      // Increase quantity
      const updatedItem = {
        ...existingItem,
        quantity: existingItem.quantity + 1
      };

      Store.dispatch(Action.update('cart.items', updatedItem, item => item.id === product.id));
    } else {
      // Add new item
      const newItem = {
        ...product,
        quantity: 1
      };

      Store.dispatch(Action.add('cart.items', newItem));
    }
  };

  // Remove item from cart
  const handleRemoveItem = (itemId) => {
    Store.dispatch(Action.remove('cart.items', item => item.id === itemId));
  };

  // Update quantity
  const handleUpdateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      handleRemoveItem(itemId);
    } else {
      Store.dispatch(
        Action.update(
          'cart.items',
          item => ({ ...item, quantity }),
          item => item.id === itemId
        )
      );
    }
  };

  return (
    <div>
      <h2>Shopping Cart</h2>

      {cartItems.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          <ul>
            {cartItems.map(item => (
              <li key={item.id}>
                <span>{item.name}</span>
                <span>${item.price} x {item.quantity} = ${item.price * item.quantity}</span>
                <button onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}>-</button>
                <button onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}>+</button>
                <button onClick={() => handleRemoveItem(item.id)}>Remove</button>
              </li>
            ))}
          </ul>

          <div>
            <strong>Total: ${cartTotal}</strong>
          </div>
        </>
      )}
    </div>
  );
}
```

This guide covers the basic setup and usage of the `@fnet/react-app-state` library, enabling React developers to efficiently manage and interact with the application state. With a focus on practical examples and actionable instructions, this guide aims to help you incorporate this library into your projects with ease.