import { useMemo } from "react";
import { valueAt } from "@fnet/app-state";
import { useSelector, shallowEqual } from "./use-selector";

/**
 * Selects a value from the state using a dot-notation path
 * @param {string} path - Dot-notation path (e.g., 'a.b.c')
 * @param {function} [transform] - Optional transform function to apply to the selected value
 * @returns {any} The selected value from state
 */
export const usePathSelector = (path, transform) => {
  const selector = useMemo(
    () => state => {
      const value = valueAt(state.default, path);
      return transform ? transform(value) : value;
    },
    [path, transform]
  );

  // shallowEqual: a transform may build a new object or array each time
  return useSelector(selector, shallowEqual);
};

/**
 * Creates a memoized selector function
 * @param {string} path - Dot-notation path to select from state
 * @param {function} computeFn - Function to compute derived data from the selected value
 * @returns {function} A selector function that can be used with useSelector
 */
export const createSelector = (path, computeFn) => {
  let computed = false;
  let lastInput;
  let lastResult;

  return state => {
    const input = valueAt(state.default, path);

    // The same value as last time: what was computed from it still holds.
    if (computed && Object.is(input, lastInput)) return lastResult;

    lastResult = computeFn(input);
    lastInput = input;
    computed = true;
    return lastResult;
  };
};

/**
 * Hook for computing derived state from a path
 * @param {string} path - Dot-notation path to select from state
 * @param {function} computeFn - Function to compute derived data from the selected value
 * @returns {any} The computed derived state
 */
export const useDerivedState = (path, computeFn) => {
  const selector = useMemo(() => createSelector(path, computeFn), [path, computeFn]);
  return useSelector(selector, shallowEqual);
};

/**
 * Selects multiple values from state using a map of paths
 * @param {Object} pathMap - Object with keys as aliases and values as dot-notation paths
 * @returns {Object} Object with the same keys as pathMap and values from state
 */
export const useMultiSelector = (pathMap) => {
  // The map is usually written in place, a new object each time: its content decides.
  const key = JSON.stringify(pathMap);

  const selector = useMemo(() => {
    const entries = Object.entries(pathMap);
    return state => {
      const result = {};
      for (const [name, path] of entries) {
        const value = valueAt(state.default, path);
        if (value !== undefined) result[name] = value;
      }
      return result;
    };
  }, [key]);

  return useSelector(selector, shallowEqual);
};
