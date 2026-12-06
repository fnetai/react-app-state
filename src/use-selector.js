import React from "react";
import { StoreContext } from "./context";

/**
 * What a component reads from the state.
 *
 * `selector` gets `{ default: state }` and answers the part the component needs. The
 * component is drawn again when that part is another value, and only then: a change
 * somewhere else in the state runs the selector and stops there.
 *
 * `isEqual` decides what "another value" means. It is `Object.is` unless given;
 * `shallowEqual` is for a selector that builds a new object or array each time.
 *
 * @param {Function} selector - `state => state.default.user.name`
 * @param {Function} [isEqual] - `(a, b) => boolean`
 * @returns {any} The selected part.
 */
export const useSelector = (selector, isEqual = Object.is) => {
    const store = React.useContext(StoreContext);

    // What was selected last, from which state and with which selector.
    const last = React.useRef(null);

    const select = () => {
        const state = store.getState();
        const known = last.current;

        if (known && known.state === state && known.selector === selector && known.store === store) return known.value;

        const selected = selector(state);
        // The same part as before, by the measure of isEqual: keep the object the component
        // already has, so that React sees no change.
        const value = known && known.store === store && isEqual(known.value, selected) ? known.value : selected;

        last.current = { store, state, selector, value };
        return value;
    };

    return React.useSyncExternalStore(store.subscribe, select, select);
};

/**
 * Whether two values are the same, or objects with the same keys and the same values.
 */
export const shallowEqual = (a, b) => {
    if (Object.is(a, b)) return true;
    if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) return false;

    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;

    for (const key of keysA) {
        if (!Object.hasOwn(b, key) || !Object.is(a[key], b[key])) return false;
    }
    return true;
};
