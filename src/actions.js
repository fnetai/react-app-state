import { empty_array } from "./empty";

/**
 * The writes of the store, as objects for `Store.dispatch`. They are the form the store had
 * when it was built on Redux, and they stay: `Store.dispatch(Action.update('a.b', 1))`.
 * The shortcuts (`updateStore` and the others) say the same in one call.
 */

export const ADD = 'STATE_ADD';
export const REMOVE = 'STATE_REMOVE';
export const UPDATE = 'STATE_UPDATE';
export const CLEAR = 'STATE_CLEAR';

const normalizeFinder = (finder) => {
    if (typeof finder === 'function') return [finder];
    else if (Array.isArray(finder)) return finder;
    else return empty_array;
}

export default {
    add: (path, value, finder) => ({
        type: ADD,
        path,
        value,
        finder: normalizeFinder(finder)
    }),
    remove: (path, finder) => ({
        type: REMOVE,
        path,
        finder: normalizeFinder(finder)
    }),
    update: (path, value, finder) => ({
        type: UPDATE,
        path,
        value,
        finder: normalizeFinder(finder)
    }),
    clear: () => ({
        type: CLEAR
    }),
}
