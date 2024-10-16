# @flownet/react-app-state Developer Guide

## Overview
`@flownet/react-app-state` is a state management library designed for React applications. It leverages Redux Toolkit to provide a structured and efficient way to manage the state of an application. The core functionality of this library allows developers to easily add, update, remove, and clear sections of the application state through a series of predefined actions and a Redux store.

## Installation
To include `@flownet/react-app-state` in your project, you can install it via npm or yarn:

```bash
npm install @flownet/react-app-state
```

or

```bash
yarn add @flownet/react-app-state
```

## Usage

### Setting Up
To start using the library, you need to integrate the provided `ReduxProvider` and `store` in your application.

```jsx
import React from 'react';
import ReactDOM from 'react-dom';
import { Provider as ReduxProvider, Store as store } from '@flownet/react-app-state';

function App() {
  return (
    <ReduxProvider>
      <YourComponent />
    </ReduxProvider>
  );
}

ReactDOM.render(<App />, document.getElementById('root'));
```

### Modifying State
The library offers actions to manage the state by using the `Action` export. Here's how you can use these actions:

```jsx
import { Action } from '@flownet/react-app-state';
import { useDispatch } from 'react-redux';

function YourComponent() {
  const dispatch = useDispatch();

  const addItem = () => {
    dispatch(Action.add('items', { id: 1, name: 'New Item' }));
  };

  const updateItem = () => {
    dispatch(Action.update('items', { id: 1, name: 'Updated Item' }, item => item.id === 1));
  };

  const removeItem = () => {
    dispatch(Action.remove('items', item => item.id === 1));
  };

  const clearAll = () => {
    dispatch(Action.clear());
  };

  return (
    <div>
      <button onClick={addItem}>Add Item</button>
      <button onClick={updateItem}>Update Item</button>
      <button onClick={removeItem}>Remove Item</button>
      <button onClick={clearAll}>Clear All</button>
    </div>
  );
}
```

## Examples

### Adding an Item
Add an item to a list by dispatching the `add` action:

```javascript
dispatch(Action.add('items', { id: 1, name: 'Item 1' }));
```

### Updating an Item
Update specific items using a finder function:

```javascript
dispatch(Action.update('items', { name: 'Updated Item' }, item => item.id === 1));
```

### Removing an Item
Remove items by specifying a finder function:

```javascript
dispatch(Action.remove('items', item => item.id === 1));
```

### Clearing the State
Clear the entire state using the `clear` action:

```javascript
dispatch(Action.clear());
```

## Acknowledgement
This library utilizes `react-redux` and `@reduxjs/toolkit` to facilitate state management in React applications. These dependencies make it simple to integrate a robust Redux store within your React project.