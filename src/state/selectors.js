import { useSelector } from "react-redux";
import { useMemo, useCallback } from "react";
import { empty_object } from "./empty";
import { shallowEqual } from "react-redux";

/**
 * Creates a path selector function
 * @param {string} path - Dot-notation path to select from state
 * @param {function} [transform] - Optional transform function to apply to the selected value
 * @returns {function} A selector function that can be used with useSelector
 */
const createPathSelector = (path, transform) => {
  return state => {
    const paths = path.split('.');
    let current = state.default;

    // Navigate through the path
    for (let i = 0; i < paths.length; i++) {
      if (current === undefined || current === null) {
        return undefined;
      }
      current = current[paths[i]];
    }

    // Apply transform if provided
    return transform ? transform(current) : current;
  };
};

/**
 * Selects a value from the state using a dot-notation path
 * @param {string} path - Dot-notation path (e.g., 'a.b.c')
 * @param {function} [transform] - Optional transform function to apply to the selected value
 * @returns {any} The selected value from state
 */
export const usePathSelector = (path, transform) => {
  // Memoize the selector function to prevent unnecessary rerenders
  const selector = useMemo(
    () => createPathSelector(path, transform),
    [path, transform]
  );

  // Use shallowEqual for comparing objects and arrays
  return useSelector(selector, shallowEqual);
};

/**
 * Creates a path selector function similar to createPathSelector but for createSelector
 * @param {string} path - Dot-notation path to select from state
 * @returns {function} A selector function that extracts the value at the given path
 */
const createPathExtractor = (path) => {
  const paths = path.split('.');

  return state => {
    let current = state.default;

    // Navigate through the path
    for (let i = 0; i < paths.length; i++) {
      if (current === undefined || current === null) {
        return undefined;
      }
      current = current[paths[i]];
    }

    return current;
  };
};

/**
 * Creates a memoized selector function
 * @param {string} path - Dot-notation path to select from state
 * @param {function} computeFn - Function to compute derived data from the selected value
 * @returns {function} A selector function that can be used with useSelector
 */
export const createSelector = (path, computeFn) => {
  // Create a path extractor
  const extractPath = createPathExtractor(path);

  // Create a memoized selector
  let lastInput = null;
  let lastResult = null;

  return state => {
    const input = extractPath(state);

    // If the input is the same reference, return the memoized result
    if (input === lastInput) {
      return lastResult;
    }

    // Otherwise, compute the new result
    const result = computeFn(input);
    lastInput = input;
    lastResult = result;
    return result;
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
  // Use shallowEqual for comparing objects and arrays
  return useSelector(selector, shallowEqual);
};

/**
 * Selects multiple values from state using a map of paths
 * @param {Object} pathMap - Object with keys as aliases and values as dot-notation paths
 * @returns {Object} Object with the same keys as pathMap and values from state
 */
export const useMultiSelector = (pathMap) => {
  // Stringify pathMap for dependency array
  const pathMapString = useMemo(() => JSON.stringify(pathMap), [pathMap]);

  // Create a memoized selector function
  const selectMultiple = useMemo(() => {
    return state => {
      const result = {};

      for (const [key, path] of Object.entries(pathMap)) {
        const paths = path.split('.');
        let current = state.default;

        // Navigate through the path
        for (let i = 0; i < paths.length; i++) {
          if (current === undefined || current === null) {
            result[key] = undefined;
            break;
          }
          current = current[paths[i]];
        }

        if (current !== undefined) {
          result[key] = current;
        }
      }

      return result;
    };
  }, [pathMapString]);

  // Use shallowEqual for comparing objects and arrays
  return useSelector(selectMultiple, shallowEqual);
};
