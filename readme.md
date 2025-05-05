# @fnet/react-app-state

@fnet/react-app-state is a React utility designed to help manage application state with the use of Redux. This library leverages Redux Toolkit to provide an efficient way of handling application state through various convenient functions and hooks. It simplifies the interaction with the Redux state by providing utilities tailored for complex state selection and manipulation, making it easier for developers to implement state management in their React applications.

## How It Works

This library provides functionality to interact and manage application state through Redux in a structured and efficient manner. It introduces custom hooks and methods that simplify the process of selecting, adding, updating, and removing data in the state using dot-notated paths. The provider component from this library wraps the application to give access to the Redux store, making it possible for the rest of the application to read from and write to the state seamlessly.

## Key Features

- **ReduxProvider**: A wrapper component that connects the React application to the Redux store, enabling state management throughout the app.
- **path-based selection**: Use dot-notation paths to select and manipulate nested data structures easily, enabling more precise state operations.
- **Derived State Hooks**: Create hooks to compute and memoize derived state, optimizing performance by reducing unnecessary renders.
- **Selector Utilities**: Various utilities for creating selectors including path selectors and custom selector functions for more complex logic.
- **Action Creators**: Predefined actions such as add, update, remove, and clear, allowing for effortless manipulation of state data, especially within nested structures.

## Conclusion

@fnet/react-app-state provides a structured and simplified way to work with Redux in React applications, making state management more accessible and efficient. With its emphasis on path-based state manipulation and selection, it offers powerful tools for developers looking to manage complex state structures without the overhead of traditional Redux implementations.