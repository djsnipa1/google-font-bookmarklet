# Adjustable Touch Support

## Problem

The `Adjustable` plugin (`vendor/Adjustable.js`) makes the Font size and Line height
values adjustable by dragging horizontally, but it only listens for mouse events
(`mousedown`, `mousemove`, `mouseup`). On touch devices these handlers never fire
meaningfully, so dragging does nothing. The user cannot change font size (or line
height) on a touch device, and there is no click, mouse-wheel, or typing fallback.

## Goal

Make the existing `Adjustable` interactions work from a touch screen by adding
touch event handling to the plugin, mirroring the existing mouse logic. This makes
both the Font size and Line height controls touch-usable, since both share the same
plugin. No other wiring, template, or model changes are required.

## Approach

Patch only `vendor/Adjustable.js`. That file is inlined as a global via
`vite.config.mjs` into the build, so fixing it there covers every use of the plugin.

### Touch handlers

Add three handlers mirroring the existing mouse handlers:

- **`touchstart`** — analogous to `mousedown`:
  - `event.preventDefault()` to suppress the synthetic mouse events that the
    browser fires after a touch (prevents double handling and text selection).
  - Record `lastX = event.touches[0].clientX`.
  - Set `adjusting = true`, fire `'start'`, add the `adjusting` class.
  - Attach `touchmove` and `touchend`/`touchcancel` listeners to the element.
- **`touchmove`** — analogous to `mousemove`:
  - Call `event.preventDefault()` so the page does not scroll mid-drag (attach this
    listener with `{ passive: false }`).
  - Apply the same step math as the mouse path
    (`numOfSteps = round(dx / stepWidth)`, then `set(value)`).
  - Update `lastX`.
  - `setStep()` reads `shiftKey`/`altKey`/`ctrlKey`, which are absent on touch
    events, so it falls back to the normal `step` (1px for font size, 0.1 for
    line height). The shift/alt modifiers simply do not apply on touch, which is
    acceptable.
- **`touchend` / `touchcancel`** — analogous to `mouseup`:
  - Set `adjusting = false`, fire `'end'`, remove the listeners, remove the
    `adjusting` class.

### Init changes

- Set `element.style.touchAction = 'none'` so dragging over the span never triggers
  browser pan/zoom gestures.
- Register the `touchmove` listener with `{ passive: false }` to allow
  `preventDefault()`.

## Files

| File | Change |
|------|--------|
| `vendor/Adjustable.js` | Add touchstart/touchmove/touchend/touchcancel handlers and init touch settings |

No other files change.

## Error handling

No new error paths. Touch handling follows the same guards as the existing mouse
handling.

## Testing

Automated testing is not set up for this project. Touch behavior cannot be fully
verified in this environment, so the change will be smoke-tested manually using
DevTools device emulation (touch) on the demo page, with a real touch device as a
final check.
