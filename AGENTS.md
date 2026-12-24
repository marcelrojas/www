# Agent Guidelines

## Browser Support Policy

**Browser Support:** Baseline Newly Available — progressive enhancement only, with **zero external polyfills** (do not add `invokers-polyfill`, `@oddbird/popover-polyfill`, or similar runtime polyfills).

- Prefer native HTML/CSS APIs (`<dialog>`, `closedby`, `command`/`commandfor`, `<details name="...">`, `scrollbar-width`/`scrollbar-color`, `light-dark()`, `font-size-adjust`, `fetchpriority`).
- Treat Limited-availability features as progressive enhancement where older browsers degrade cleanly to working native behavior.
- Use CSS `@supports` fallbacks (such as `@supports not (scrollbar-width: none)`) when concise and zero-JS.
