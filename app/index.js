import React from 'react';
import Store, {
    Action,
    Provider,
    useSelector,
    usePathSelector,
    useDerivedState,
    useMultiSelector,
    createSelector,
    // New shortcut functions
    updateStore,
    addToStore,
    removeFromStore,
    clearStore,
    getState,
    getStateValue
} from '../src';

// Styles for our test app
const styles = {
    container: {
        fontFamily: 'Arial, sans-serif',
        maxWidth: '800px',
        margin: '0 auto',
        padding: '20px',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    header: {
        textAlign: 'center',
        color: '#333',
        borderBottom: '1px solid #ddd',
        paddingBottom: '10px',
        marginBottom: '20px'
    },
    section: {
        backgroundColor: 'white',
        padding: '15px',
        borderRadius: '5px',
        marginBottom: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    },
    sectionHeader: {
        borderBottom: '1px solid #eee',
        paddingBottom: '8px',
        marginTop: '0',
        color: '#444'
    },
    value: {
        padding: '10px',
        backgroundColor: '#f9f9f9',
        borderRadius: '4px',
        border: '1px solid #eee',
        fontFamily: 'monospace'
    },
    button: {
        backgroundColor: '#4CAF50',
        border: 'none',
        color: 'white',
        padding: '8px 16px',
        textAlign: 'center',
        textDecoration: 'none',
        display: 'inline-block',
        fontSize: '14px',
        margin: '4px 2px',
        cursor: 'pointer',
        borderRadius: '4px'
    },
    dangerButton: {
        backgroundColor: '#f44336'
    },
    infoButton: {
        backgroundColor: '#2196F3'
    },
    warningButton: {
        backgroundColor: '#ff9800'
    },
    buttonGroup: {
        display: 'flex',
        gap: '8px',
        marginTop: '10px'
    },
    cartItem: {
        display: 'flex',
        justifyContent: 'space-between',
        padding: '8px 0',
        borderBottom: '1px solid #eee'
    },
    cartList: {
        marginBottom: '15px'
    },
    userInfo: {
        display: 'flex',
        flexDirection: 'column',
        gap: '5px'
    }
};

// Custom button component
const Button = ({ onClick, children, variant, ...props }) => {
    const buttonStyle = {
        ...styles.button,
        ...(variant === 'danger' ? styles.dangerButton : {}),
        ...(variant === 'info' ? styles.infoButton : {}),
        ...(variant === 'warning' ? styles.warningButton : {})
    };

    return (
        <button
            style={buttonStyle}
            onClick={onClick}
            {...props}
        >
            {children}
        </button>
    );
};

const Test = () => {
    // Original example using standard useSelector
    const somepath = useSelector(state => state.default.a?.b?.c);

    // New examples using our selector utilities
    const pathValue = usePathSelector('a.b.c');

    // Path selector with transform
    const transformedValue = usePathSelector('a.b.c', value =>
        value ? `Transformed: ${value}` : undefined
    );

    // Get cart items for display
    const cartItems = usePathSelector('cart.items', items => items || []);

    // Create a memoized selector for active products
    const selectActiveProducts = React.useMemo(() =>
        createSelector('products', products =>
            products?.filter(p => p.active) || []
        ),
    []);

    // Use the memoized selector
    const activeProducts = useSelector(selectActiveProducts);

    // Setup some additional data for our examples
    React.useEffect(() => {
        // Set up cart items
        Store.dispatch(Action.update('cart.items', [
            { id: 1, name: 'Product 1', price: 10, quantity: 2 },
            { id: 2, name: 'Product 2', price: 15, quantity: 1 }
        ]));

        // Set up user data
        Store.dispatch(Action.update('user', {
            name: 'John Doe',
            email: 'john@example.com'
        }));

        // Set up products
        Store.dispatch(Action.update('products', [
            { id: 1, name: 'Active Product 1', price: 10, active: true },
            { id: 2, name: 'Inactive Product', price: 15, active: false },
            { id: 3, name: 'Active Product 2', price: 20, active: true }
        ]));
    }, []);

    // Update the timestamp every second
    React.useEffect(() => {
        const interval = setInterval(() => {
            Store.dispatch(Action.update('a.b.c', new Date().toISOString()));
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    // Derived state example - calculate cart total
    const cartTotal = useDerivedState('cart.items', items =>
        items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0
    );

    // Multi selector example
    const { user, timestamp } = useMultiSelector({
        user: 'user',
        timestamp: 'a.b.c'
    });

    // Test action handlers using shortcut functions
    const handleUpdateCart = () => {
        // Using updateStore instead of Store.dispatch(Action.update())
        updateStore('cart.items', [
            { id: 1, name: 'Product 1', price: 10, quantity: 5 },
            { id: 2, name: 'Product 2', price: 15, quantity: 3 },
            { id: 3, name: 'Product 3', price: 20, quantity: 2 }
        ]);
    };

    const handleUpdateUser = () => {
        // Using updateStore instead of Store.dispatch(Action.update())
        updateStore('user', {
            name: 'Jane Smith',
            email: 'jane@example.com',
            role: 'Admin'
        });
    };

    // Use usePathSelector to get products instead of Store.getState()
    const products = usePathSelector('products', products => products || []);

    // We can also use getStateValue to get current state
    const getCurrentProducts = () => getStateValue('products') || [];

    const handleToggleProduct = (id) => {
        // Update the active status of the product with the given id
        const updatedProducts = products.map(product =>
            product.id === id ? { ...product, active: !product.active } : product
        );
        // Using updateStore instead of Store.dispatch(Action.update())
        updateStore('products', updatedProducts);
    };

    const handleClearState = () => {
        // Using clearStore instead of Store.dispatch(Action.clear())
        clearStore();
    };

    // Example of adding a new product
    const handleAddProduct = () => {
        const newProduct = {
            id: Date.now(),
            name: `New Product ${Math.floor(Math.random() * 100)}`,
            price: Math.floor(Math.random() * 50) + 10,
            active: true
        };

        // Get current products
        const currentProducts = [...products];

        // Add new product to the array
        currentProducts.push(newProduct);

        // Update the products array
        updateStore('products', currentProducts);
    };

    // Example of removing a product
    const handleRemoveProduct = (id) => {
        // Get current products
        const currentProducts = [...products];

        // Filter out the product with the given id
        const updatedProducts = currentProducts.filter(product => product.id !== id);

        // Update the products array
        updateStore('products', updatedProducts);
    };

    return (
        <div data-puppet-id="app-container" style={styles.container}>
            <h1 data-puppet-id="app-title" data-puppet-tags="heading title" style={styles.header}>
                React App State Demo
            </h1>

            {/* Standard useSelector Section */}
            <div
                data-puppet-id="standard-selector-section"
                data-puppet-tags="section selector"
                style={styles.section}
            >
                <h2 style={styles.sectionHeader}>Standard useSelector</h2>
                <p data-puppet-id="standard-selector-value" style={styles.value}>{somepath}</p>
            </div>

            {/* usePathSelector Section */}
            <div
                data-puppet-id="path-selector-section"
                data-puppet-tags="section selector"
                style={styles.section}
            >
                <h2 style={styles.sectionHeader}>usePathSelector</h2>
                <p data-puppet-id="path-selector-value" style={styles.value}>{pathValue}</p>
            </div>

            {/* usePathSelector with transform Section */}
            <div
                data-puppet-id="transform-section"
                data-puppet-tags="section selector transform"
                style={styles.section}
            >
                <h2 style={styles.sectionHeader}>usePathSelector with transform</h2>
                <p data-puppet-id="transform-selector-value" style={styles.value}>{transformedValue}</p>
            </div>

            {/* useDerivedState Section */}
            <div
                data-puppet-id="derived-state-section"
                data-puppet-tags="section selector derived"
                style={styles.section}
            >
                <h2 style={styles.sectionHeader}>useDerivedState (Cart Total)</h2>
                <div style={styles.cartList}>
                    {cartItems && cartItems.length > 0 ? cartItems.map(item => (
                        <div key={item.id} style={styles.cartItem} data-puppet-id={`cart-item-${item.id}`}>
                            <span>{item.name}</span>
                            <span>${item.price} × {item.quantity} = ${item.price * item.quantity}</span>
                        </div>
                    )) : <p>No items in cart</p>}
                </div>
                <p data-puppet-id="cart-total-value" style={styles.value}>Total: ${cartTotal}</p>
                <div style={styles.buttonGroup}>
                    <Button
                        data-puppet-id="update-cart-button"
                        data-puppet-tags="button action cart"
                        onClick={handleUpdateCart}
                    >
                        Update Cart
                    </Button>
                </div>
            </div>

            {/* useMultiSelector Section */}
            <div
                data-puppet-id="multi-selector-section"
                data-puppet-tags="section selector multi"
                style={styles.section}
            >
                <h2 style={styles.sectionHeader}>useMultiSelector</h2>
                <div data-puppet-id="user-info" style={styles.userInfo}>
                    <p data-puppet-id="user-name-value" style={styles.value}>Name: {user?.name}</p>
                    <p data-puppet-id="user-email-value" style={styles.value}>Email: {user?.email}</p>
                    {user?.role && (
                        <p data-puppet-id="user-role-value" style={styles.value}>Role: {user.role}</p>
                    )}
                </div>
                <p data-puppet-id="timestamp-value" style={styles.value}>Timestamp: {timestamp}</p>
                <div style={styles.buttonGroup}>
                    <Button
                        data-puppet-id="update-user-button"
                        data-puppet-tags="button action user"
                        onClick={handleUpdateUser}
                        variant="info"
                    >
                        Update User
                    </Button>
                </div>
            </div>

            {/* createSelector Section */}
            <div
                data-puppet-id="create-selector-section"
                data-puppet-tags="section selector memoized"
                style={styles.section}
            >
                <h2 style={styles.sectionHeader}>createSelector (Active Products)</h2>
                <div>
                    {activeProducts && activeProducts.length > 0 ? activeProducts.map(product => (
                        <div key={product.id} style={styles.cartItem} data-puppet-id={`product-${product.id}`}>
                            <span>{product.name}</span>
                            <Button
                                data-puppet-id={`toggle-product-${product.id}`}
                                data-puppet-tags="button action product"
                                onClick={() => handleToggleProduct(product.id)}
                                variant="warning"
                                style={{padding: '4px 8px'}}
                            >
                                Deactivate
                            </Button>
                        </div>
                    )) : <p>No active products</p>}

                    {/* Show inactive products too */}
                    {(() => {
                        const inactiveProducts = usePathSelector('products', products =>
                            (products || []).filter(p => !p.active)
                        );
                        return inactiveProducts && inactiveProducts.length > 0 ? inactiveProducts.map(product => (
                            <div key={product.id} style={{...styles.cartItem, opacity: 0.5}} data-puppet-id={`product-${product.id}`}>
                                <span>{product.name} (Inactive)</span>
                                <Button
                                    data-puppet-id={`toggle-product-${product.id}`}
                                    data-puppet-tags="button action product"
                                    onClick={() => handleToggleProduct(product.id)}
                                    style={{padding: '4px 8px'}}
                                >
                                    Activate
                                </Button>
                            </div>
                        )) : <p>No inactive products</p>;
                    })()}
                </div>
            </div>

            {/* Shortcuts Section */}
            <div
                data-puppet-id="shortcuts-section"
                data-puppet-tags="section shortcuts"
                style={styles.section}
            >
                <h2 style={styles.sectionHeader}>Shortcut Functions</h2>
                <p style={{marginBottom: '10px'}}>
                    These buttons use the new shortcut functions instead of Store.dispatch(Action.*)
                </p>
                <div style={styles.buttonGroup}>
                    <Button
                        data-puppet-id="add-product-button"
                        data-puppet-tags="button action add"
                        onClick={handleAddProduct}
                        variant="info"
                    >
                        Add Random Product
                    </Button>
                    <Button
                        data-puppet-id="remove-product-button"
                        data-puppet-tags="button action remove"
                        onClick={() => {
                            // Get first product id
                            const firstProduct = getCurrentProducts()[0];
                            if (firstProduct) {
                                handleRemoveProduct(firstProduct.id);
                            } else {
                                alert('No products to remove');
                            }
                        }}
                        variant="warning"
                    >
                        Remove First Product
                    </Button>
                </div>
                <div style={{marginTop: '10px'}}>
                    <p style={{fontStyle: 'italic', fontSize: '14px'}}>
                        Note: These shortcuts make the code more concise and readable:
                    </p>
                    <pre style={{background: '#f5f5f5', padding: '10px', borderRadius: '4px', fontSize: '12px'}}>
                        {`// Instead of:
Store.dispatch(Action.update('path', value));

// You can use:
updateStore('path', value);`}
                    </pre>
                </div>
            </div>

            {/* Global Actions */}
            <div
                data-puppet-id="global-actions"
                data-puppet-tags="section actions"
                style={{...styles.section, marginTop: '30px'}}
            >
                <h2 style={styles.sectionHeader}>Global Actions</h2>
                <div style={styles.buttonGroup}>
                    <Button
                        data-puppet-id="clear-state-button"
                        data-puppet-tags="button action clear"
                        onClick={handleClearState}
                        variant="danger"
                    >
                        Clear All State
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default (props) => {
    return (
        <Provider>
            <Test {...props} />
        </Provider>
    );
}