import React from "react";
import { Store } from "./store";

// Which store the hooks read. The store of the application, unless a Provider names another.
const StoreContext = React.createContext(Store);

/**
 * Says which store the hooks below it read.
 *
 * Without a `store` it is the store of the application, which the hooks read anyway: an
 * application with one state does not need a Provider, and one that has it keeps working.
 * With `store={createStore()}` everything below reads that store.
 */
const Provider = ({ store, children }) => {
    return (
        <StoreContext.Provider value={store || Store}>{children}</StoreContext.Provider>
    )
}

/** The store the nearest Provider names; the store of the application without one. */
const useStore = () => React.useContext(StoreContext);

export { Provider, StoreContext, useStore };
