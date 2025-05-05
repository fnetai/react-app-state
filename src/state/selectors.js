import { useSelector } from "react-redux";
import { useMemo, useCallback } from "react";
import { empty_object } from "./empty";

/**
 * Selects a value from the state using a dot-notation path
 * @param {string} path - Dot-notation path (e.g., 'a.b.c')
 * @param {function} [transform] - Optional transform function to apply to the selected value
 * @returns {any} The selected value from state
 */
export const usePathSelector = (path, transform) => {
  return useSelector(state => {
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
  });
};

/**
 * Creates a memoized selector function
 * @param {string} path - Dot-notation path to select from state
 * @param {function} computeFn - Function to compute derived data from the selected value
 * @returns {function} A selector function that can be used with useSelector
 */
export const createSelector = (path, computeFn) => {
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
    
    // Apply computation function
    return computeFn(current);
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
  return useSelector(selector);
};

/**
 * Selects multiple values from state using a map of paths
 * @param {Object} pathMap - Object with keys as aliases and values as dot-notation paths
 * @returns {Object} Object with the same keys as pathMap and values from state
 */
export const useMultiSelector = (pathMap) => {
  // Create a memoized selector function
  const selectMultiple = useCallback(state => {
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
  }, [JSON.stringify(pathMap)]);
  
  return useSelector(selectMultiple);
};
