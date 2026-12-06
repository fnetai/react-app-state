---
tags:
  - react-app-state
  - flownet
  - index
  - state
  - react
  - ux

summary: |
  The index for `@fnet/react-app-state` (repo `fnetai/react-app-state`): the binding of
  `@fnet/app-state` for React, with the hooks that draw a component only when the part of
  the state it reads has changed. It names the reference document and the tests.

queries:
  # Questions
  - "What is the fnetai/react-app-state repo?"
  - "Where is the documentation of @fnet/react-app-state?"
  - "Which version of @fnet/react-app-state do these documents describe?"

  # Noun/keyword phrases
  - "Index of @fnet/react-app-state documents"
  - "fnetai/react-app-state documents"

  # Imperative/task forms
  - "Find the document for the state of a React application"
---

# `@fnet/react-app-state`

The binding of `@fnet/app-state` for React: hooks that read a part of the state of an
application and draw the component again only when that part has changed, a `Provider` for
a part of a page with a store of its own, and the names of the earlier releases.

The documents describe `@fnet/react-app-state` 0.1.26, run with React 18.3 on Node.js 24.12
with the Flownet CLI 1.28.0.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/react-app-state.md` | the reference: what the binding adds to the store, when a component is drawn again, each hook, the writes, `Store` and `Action`, a store of its own, where Flownet uses it, what changed from 0.1.25, limits, symptoms |

The store itself, paths, finders and writes, is in the reference of `@fnet/app-state`
(repo `fnetai/app-state`).

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `store.js` (the store as React reads it), `context.js` (`Provider`, `useStore`), `use-selector.js`, `selectors.js` (the path hooks), `shortcuts.js`, `actions.js` |
| `tests/` | `binding.test.mjs`: components drawn into a DOM, counted |
| `app/` | a page that tries every hook, built with `fnode build --ftag dev` |
