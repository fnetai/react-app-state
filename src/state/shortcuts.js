import { Store } from "./provider";
import Action from ".";

/**
 * Updates state at the specified path
 * @param {string} path - Dot-notation path (e.g., 'a.b.c')
 * @param {any} value - Value to set at the path
 * @param {function} [finder] - Optional finder function for arrays
 * @returns {Object} The dispatched action
 */
export const updateStore = (path, value, finder) => {
  return Store.dispatch(Action.update(path, value, finder));
};

/**
 * Note: These functions are deprecated and may not work correctly in all cases.
 * It's recommended to use updateStore with array operations instead.
 */

/**
 * Adds value to state at the specified path
 * @deprecated Use updateStore with array operations instead
 * @param {string} path - Dot-notation path (e.g., 'a.b.c')
 * @param {any} value - Value to add at the path
 * @returns {Object} The dispatched action
 */
export const addToStore = (path, value) => {
  console.warn('addToStore is deprecated. Use updateStore with array operations instead.');
  return Store.dispatch(Action.add(path, value));
};

/**
 * Removes value from state at the specified path
 * @deprecated Use updateStore with array operations instead
 * @param {string} path - Dot-notation path (e.g., 'a.b.c')
 * @param {function} [finder] - Optional finder function for arrays
 * @returns {Object} The dispatched action
 */
export const removeFromStore = (path, finder) => {
  console.warn('removeFromStore is deprecated. Use updateStore with array operations instead.');
  return Store.dispatch(Action.remove(path, finder));
};

/**
 * Clears the entire state
 * @returns {Object} The dispatched action
 */
export const clearStore = () => {
  return Store.dispatch(Action.clear());
};

/**
 * Gets the current state
 * @returns {Object} The current state
 */
export const getState = () => {
  return Store.getState().default;
};

/**
 * Gets a value from the current state at the specified path
 * @param {string} path - Dot-notation path (e.g., 'a.b.c')
 * @returns {any} The value at the path
 */
export const getStateValue = (path) => {
  const state = Store.getState().default;
  if (!path) return state;

  const paths = path.split('.');
  let current = state;

  for (let i = 0; i < paths.length; i++) {
    if (current === undefined || current === null) {
      return undefined;
    }
    current = current[paths[i]];
  }

  return current;
};
