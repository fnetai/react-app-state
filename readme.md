# @flownet/react-app-state

This project provides a simplified state management solution for React applications using Redux. Designed to streamline managing application-level state, this package offers a provider component and a set of actions to update, add, remove, or clear state data seamlessly within your React app.

## How It Works

The package utilizes Redux Toolkit to set up a Redux store with a reducer capable of handling typical state operations such as adding, updating, or removing items. It simplifies the process of dispatching these actions by providing pre-defined action creators. Additionally, a `ReduxProvider` component is included to wrap your React app, making the Redux store available to all components.

## Key Features

- **Redux Store Configuration**: Pre-configures a Redux store with common state management operations.
- **Provider Component**: Offers a `ReduxProvider` to wrap your React application, giving access to the centralized state.
- **State Modifications**: Includes actions to add, update, remove, or clear data within the state.
- **Action Creators**: Simplified dispatching of state actions through concise function calls.

## Conclusion

This project serves as a straightforward solution for managing application state in React using Redux. With pre-configured utilities and actions, it reduces the setup complexity and lets developers focus on developing their application rather than writing extensive state management logic.