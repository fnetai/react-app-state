
import * as TYPE from "./types";
import { empty_object } from "./empty";

let _cache = {};

const get_cached = (state, action) => {
    switch (action.type) {
        case TYPE.UPDATE:
        case TYPE.ADD:
        case TYPE.REMOVE:
            const path = action.path;
            const cached = _cache[path];
            if (!cached) {
                const newCache = {
                    paths: path.split('.')
                };
                _cache[path] = newCache;
                return newCache;
            }
            else return _cache[path];
        default:
            break;
    }
}

// UPDATE
const update_array = (cached, depth, parent, path, action) => {
    const finder = action.finder[++action.finderIndex];
    const isLastNode = cached.paths.length === depth + 1;
    return parent.map(item => {
        if (!finder(item)) return item;
        else if (isLastNode) return action.value;
        else return update_path(cached, depth + 1, item, cached.paths[depth + 1], action)
    })
}
const update_path = (cached, depth, parent, path, action) => {
    if (path === '' || path === '[]') return update_array(cached, depth, parent, path, action);

    if (cached.paths.length === depth + 1) // IS IT LAST NODE ?
        return {
            ...parent,
            [path]: action.value
        }
    else
        return {
            ...parent,
            [path]: update_path(cached, depth + 1, parent[path] || empty_object, cached.paths[depth + 1], action)
        }
}

// ADD
const add_to_array = (cached, depth, parent, path, action) => {
    if (cached.paths.length === depth + 1) // IS IT LAST NODE ?
        return [...parent, action.value];

    const finder = action.finder[++action.finderIndex];
    return parent.map(item => {
        if (!finder(item)) return item;
        else return add_to_path(cached, depth + 1, item, cached.paths[depth + 1], action)
    })
}

const add_to_path = (cached, depth, parent, path, action) => {
    // Check if we've reached the maximum depth or if we're beyond the path length
    if (depth >= 20 || depth >= cached.paths.length) {
        return action.value;
    }

    if (path === '' || path === '[]')
        return add_to_array(cached, depth, parent, path, action);
    else {
        // Check if we're at the last path segment
        if (depth === cached.paths.length - 1) {
            return {
                ...parent,
                [path]: action.value
            };
        } else {
            // Create a default value based on the next path segment
            const nextPath = cached.paths[depth + 1];
            const defaultValue = nextPath === '' || nextPath === '[]' ? [] : {};

            return {
                ...parent,
                [path]: add_to_path(cached, depth + 1, parent[path] || defaultValue, nextPath, action)
            };
        }
    }
}

// REMOVE
const remove_from_array = (cached, depth, parent, path, action) => {
    const finder = action.finder[++action.finderIndex];

    if (cached.paths.length === depth + 1) // IS IT LAST NODE ?
        return parent.filter(item => !finder(item));

    else return parent.map(item => {
        if (!finder(item)) return item;
        else return remove_from_path(cached, depth + 1, item, cached.paths[depth + 1], action)
    })
}

const remove_from_path = (cached, depth, parent, path, action) => {
    // Check if we've reached the maximum depth or if we're beyond the path length
    if (depth >= 20 || depth >= cached.paths.length) {
        return parent;
    }

    if (path === '' || path === '[]')
        return remove_from_array(cached, depth, parent, path, action);

    // Check if parent[path] exists
    if (parent[path] === undefined || parent[path] === null) {
        return parent;
    }

    // Check if we're at the last path segment
    if (depth === cached.paths.length - 1) {
        // If it's an array and we have a finder, filter the array
        if (Array.isArray(parent[path]) && action.finder && action.finder.length > 0) {
            const finder = action.finder[action.finderIndex + 1];
            if (finder) {
                return {
                    ...parent,
                    [path]: parent[path].filter(item => !finder(item))
                };
            }
        }

        // Otherwise, remove the property
        const { [path]: _, ...rest } = parent;
        return rest;
    }

    return {
        ...parent,
        [path]: remove_from_path(cached, depth + 1, parent[path], cached.paths[depth + 1], action)
    }
}

const common = (state = empty_object, action) => {
    const cached = get_cached(state, action);
    switch (action.type) {
        case TYPE.UPDATE:
            return update_path(cached, 0, state, cached.paths[0], action);
        case TYPE.ADD:
            return add_to_path(cached, 0, state, cached.paths[0], action)
        case TYPE.REMOVE:
            return remove_from_path(cached, 0, state, cached.paths[0], action)
        case TYPE.CLEAR:
            return {};
        default:
            return state;
    }
};

export default (state = {}, action) => {
    return {
        default: common(state['default'], action)
    }
}