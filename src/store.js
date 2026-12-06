import shared, { createStore as createCoreStore } from "@fnet/app-state";
import { ADD, REMOVE, UPDATE, CLEAR } from "./actions";

/**
 * The store as React reads it.
 *
 * The state itself is kept by @fnet/app-state, which knows no framework. This wraps one of
 * its stores in the three functions the hooks need and the earlier releases had: `dispatch`,
 * `getState` and `subscribe`. `getState()` answers `{ default: state }`, as it always did, so
 * a selector written as `state => state.default.user` keeps working.
 *
 * @param {Object} core - A store of @fnet/app-state.
 * @returns {Object} The store.
 */
export function bindStore(core) {
    let seen;
    let wrapped;

    return {
        /** The store of @fnet/app-state under this one: get, update, add, remove, watch, batch. */
        core,

        /** `{ default: state }`. The same object until a write changes something. */
        getState: () => {
            const state = core.getState();
            if (state !== seen || !wrapped) {
                seen = state;
                wrapped = { default: state };
            }
            return wrapped;
        },

        /** Hear of every change. Returns the function that stops it. */
        subscribe: (listener) => core.subscribe(() => listener()),

        /** Do what an action of `Action` says. Returns the action. */
        dispatch: (action) => {
            switch (action?.type) {
                case UPDATE:
                    core.update(action.path, action.value, action.finder);
                    break;
                case ADD:
                    core.add(action.path, action.value, action.finder);
                    break;
                case REMOVE:
                    core.remove(action.path, action.finder);
                    break;
                case CLEAR:
                    core.clear();
                    break;
                default:
                    break;
            }
            return action;
        }
    };
}

/**
 * A store of its own, for a part that must not share the state of the application: a
 * second application on the page, a component that is used twice, a test. Give it to
 * `<Provider store={...}>`.
 *
 * @param {Object} [initial] - The state to start with.
 * @returns {Object} The store.
 */
export const createStore = (initial) => bindStore(createCoreStore(initial));

// The store of the application: the one everything shares unless a Provider says otherwise.
export const Store = bindStore(shared);
