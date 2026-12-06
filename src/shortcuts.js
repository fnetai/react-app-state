import { Store } from "./store";

/**
 * The writes and reads of the store of the application, in one call each.
 * They work anywhere, in a component or outside one.
 */

/**
 * Updates state at the specified path
 * @param {string} path - Dot-notation path (e.g., 'a.b.c')
 * @param {any} value - Value to set at the path
 * @param {function|function[]} [finder] - Which items, for a path through an array (`items.[].done`)
 * @returns {boolean} Whether anything changed
 */
export const updateStore = (path, value, finder) => Store.core.update(path, value, finder);

/**
 * Adds a value to the array at the path (`items.[]`)
 * @param {string} path - Dot-notation path that ends in `[]`
 * @param {any} value - Value to add
 * @param {function|function[]} [finder] - Which items, for a path through another array
 * @returns {boolean} Whether anything changed
 */
export const addToStore = (path, value, finder) => Store.core.add(path, value, finder);

/**
 * Removes a key, or the items of an array a finder accepts (`items.[]`)
 * @param {string} path - Dot-notation path
 * @param {function|function[]} [finder] - Which items
 * @returns {boolean} Whether anything changed
 */
export const removeFromStore = (path, finder) => Store.core.remove(path, finder);

/**
 * Clears the entire state
 * @returns {boolean} Whether anything changed
 */
export const clearStore = () => Store.core.clear();

/**
 * Several writes, told once: the components that read them are drawn once.
 * @param {function} writes - A function that makes the writes
 * @returns {any} What the function returns
 */
export const batchStore = (writes) => Store.core.batch(writes);

/**
 * Gets the current state
 * @returns {Object} The current state
 */
export const getState = () => Store.core.getState();

/**
 * Gets a value from the current state at the specified path
 * @param {string} path - Dot-notation path (e.g., 'a.b.c')
 * @returns {any} The value at the path
 */
export const getStateValue = (path) => Store.core.get(path);

/**
 * Hears when the value at one path changes, outside a component
 * @param {string} path - Dot-notation path
 * @param {function} listener - Gets the value and the one before it
 * @returns {function} Call it to stop
 */
export const watchStore = (path, listener) => Store.core.watch(path, listener);
