# Adjustable Touch Support Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add touch event handling to the `Adjustable` plugin so the Font size and Line height controls can be dragged on touch devices.

**Architecture:** Patch the single self-contained `vendor/Adjustable.js` plugin (inlined into the build via `vite.config.mjs`) with `touchstart`/`touchmove`/`touchend`/`touchcancel` handlers that mirror the existing mouse handlers. No other files change.

**Tech Stack:** Vanilla JS (IIFE plugin), no build tooling needed for this change. Note: the project has no automated test framework; verification is via `vite build` plus manual touch emulation in DevTools.

## Global Constraints

- Only modify `vendor/Adjustable.js`. Do not touch `StyleView.js`, templates, models, or sass.
- The touch handlers must mirror the existing mouse logic: same step math (`stepWidth` px per step), same `start`/`end`/`change` event semantics, same `adjusting` class behavior.
- Normal step is 1px for font size and 0.1 for line height (unchanged). Shift/alt modifiers do not apply on touch (event modifiers are absent) — acceptable per spec.
- Keep code style consistent with the existing file (no semicolons omission, use the file's existing helper functions `fire`, `extend`, `slice`).
- Do NOT add comments beyond what is consistent with the file's existing sparse style.

---

### Task 1: Add touch handlers to the Adjustable plugin

**Files:**
- Modify: `vendor/Adjustable.js:191-238` (mouse handlers), `vendor/Adjustable.js:296-297` (init)

**Interfaces:**
- Consumes: existing `_this.fire`, `options.stepWidth`, `options.step`, `setStep(event)`, `this.set(value)`, `this.adjusting`, `lastX`, `element`
- Produces: three new element-scoped handler functions `touchStart`, `touchMove`, `touchEnd` defined in the closure; touch listeners attached in the init section (near line 296).

- [ ] **Step 1: Add the touch handler functions after the mouse handler block**

Insert the following after the `mouseUp` function (currently `vendor/Adjustable.js:227-238`, ending before the "Public interface" comment):

```js
        // Touch Events
        // =====================================================================

        function touchStart(event) {

            _this.adjusting = true;
            _this.fire('start');

            // Touch events retarget to the element where the touch began,
            // so listeners are attached to the element itself.
            element.addEventListener('touchmove', touchMove, { passive: false });
            element.addEventListener('touchend', touchEnd, false);
            element.addEventListener('touchcancel', touchEnd, false);

            lastX = event.touches[0].clientX;
            element.classList.add('adjusting');

            // Prevent synthetic mouse events and text selection.
            event.preventDefault();
        }

        function touchMove(event) {

            event.preventDefault();

            var dx = event.touches[0].clientX - lastX;
            var numOfSteps = Math.round(dx / options.stepWidth);

            if (numOfSteps) {
                var value = currentValue + (options.step * numOfSteps);
                value = strip(value);
                _this.set(value);
                lastX += numOfSteps * options.stepWidth;
            }
        }

        function touchEnd(event) {

            _this.adjusting = false;
            _this.fire('end');

            element.removeEventListener('touchmove', touchMove, false);
            element.removeEventListener('touchend', touchEnd, false);
            element.removeEventListener('touchcancel', touchEnd, false);

            element.classList.remove('adjusting');
        }
```

- [ ] **Step 2: Attach the touchstart listener and enable touch handling in init**

Replace the current init block (currently `vendor/Adjustable.js:296-299`):

```js
        element.addEventListener('mousedown', mouseDown, false);
        element.style.cursor = 'ew-resize';

        this.reset();
```

with:

```js
        element.addEventListener('mousedown', mouseDown, false);
        element.addEventListener('touchstart', touchStart, { passive: false });
        element.style.cursor = 'ew-resize';
        element.style.touchAction = 'none';

        this.reset();
```

- [ ] **Step 3: Verify the file parses and the build succeeds**

Run: `npm run build`
Expected: `vite build` completes with no syntax errors and emits `dist/`.

- [ ] **Step 4: Smoke-test in browser with touch emulation**

Open a DevTools session with device emulation (touch enabled) against the demo page, or run `npm run dev` and load the page. Confirm:
- Dragging the `16px` font-size value with a touch drag changes the value in 1px steps and updates the preview.
- Dragging line height changes in 0.1 steps.
- `start`/`end` semantics still prevent the picker hiding mid-drag (Font size and line height remain usable).
- The page does not scroll/zoom while dragging over the value.

- [ ] **Step 5: Commit**

```bash
git add vendor/Adjustable.js
git commit -m "feat: add touch support to Adjustable drag control"
```

---

**Note:** If the smoke test cannot run in this environment, note it in the PR/commit and flag that a real touch device (or DevTools touch emulation) final check is still required per the spec.
