// Values to answer with when there is nothing: always the same object, so that a selector
// which falls back to one of them does not make its reader draw again.
const empty_object = {};
const empty_array = [];
const empty_function = () => { };

export {
    empty_object,
    empty_array,
    empty_function
}
