---
name: loading-state-design
title: Loading States That Don't Flicker
description: Choose between no indicator, a spinner, a skeleton and a progress bar, and time them so fast loads never flash.
author:
  name: UI Skillbook
  url: https://uiskillbook.com
categories:
  - interaction
  - performance
agents:
  - claude-code
  - codex
  - cursor
  - opencode
  - universal
tasks:
  - dashboard
  - data-table
  - other
tags:
  - loading
  - skeleton
  - spinner
  - perceived-performance
version: 1.0.0
updated_at: "2027-01-02"
license: MIT
curated: true
---

# Loading States That Don't Flicker

A loading state has one job: show that the product is working without making the wait feel longer. Most generated interfaces show a spinner for everything, which flashes on fast loads, moves the layout on slow ones and hides content the user was already reading.

## When to use

- A page, panel or table that fetches data.
- A button that saves, sends or deletes.
- A search or filter that refreshes results already on screen.
- An upload, export or import that takes more than a few seconds.

## Principles

- **Fast loads need no indicator.** Something that appears and vanishes in a blink reads as a glitch.
- **First load and refresh are different.** On first load there is nothing to show. On refresh there is, so keep it.
- **Hold the space.** Content should arrive where the placeholder was, at the same size.
- **Every wait can fail.** A loading state with no error state can spin forever.

## Instructions

1. Pick the indicator by what is being loaded:

   | Situation | Show |
   | --- | --- |
   | First load, layout is known | Skeleton in the shape of the real content |
   | First load, layout is unknown | One spinner in the content area |
   | Refreshing content already on screen | Keep the old content and add a small inline indicator |
   | Button action | Spinner inside the button, at the same button width |
   | Long task with measurable progress | Progress bar with a count or percentage |

2. Delay the indicator by about 200ms. If the data arrives first, never show it.
3. Once it is visible, keep it for about 400ms so it doesn't flash. Treat both numbers as starting points and adjust them on a real connection.
4. Build the skeleton from the real component's layout: same padding, row height and column widths. Show only as many rows as fit on screen.
5. Block a second submit while a button is pending, and keep the button focusable with `aria-disabled` rather than `disabled`, so keyboard users don't lose their place.
6. Put `aria-busy="true"` on the region that is loading, hide skeleton shapes with `aria-hidden="true"`, and announce the wait once in a `role="status"` element that is already on the page, outside the busy region.
7. Under `prefers-reduced-motion: reduce`, stop the shimmer and keep the static placeholder.
8. Add the failure path in the same change: say what failed, offer "Try again", and keep anything the user typed.

## Examples

```tsx
import { useEffect, useRef, useState } from "react";

/** True only for waits longer than `delay`, then for at least `minimum` ms. */
export function useDelayedPending(pending: boolean, delay = 200, minimum = 400) {
  const [visible, setVisible] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    if (pending === visible) return;
    const wait = pending ? delay : Math.max(0, minimum - (Date.now() - shownAt.current));
    const timer = setTimeout(() => {
      if (pending) shownAt.current = Date.now();
      setVisible(pending);
    }, wait);
    return () => clearTimeout(timer);
  }, [pending, visible, delay, minimum]);

  return visible;
}
```

```tsx
// Refresh: the old rows stay readable, and only the status line changes.
// The status sits outside the busy region, because assistive tech may hold back changes inside it.
<p role="status">{showPending ? "Updating results…" : ""}</p>
<section aria-busy={isRefreshing}>
  <ResultsTable rows={rows} />
</section>
```

## Avoid

- Don't replace a full page with a spinner when only one panel is loading.
- Don't show a skeleton for a refresh. It removes content the user was reading.
- Don't fill a progress bar on a timer. If progress can't be measured, use an indeterminate indicator.
- Don't put a separate spinner in every card of a grid. Use one loading state for the region.
- Don't swap a button's label for a bare spinner without keeping an accessible name.

## References

- [WAI-ARIA `aria-busy`](https://www.w3.org/TR/wai-aria-1.2/#aria-busy)
- [WCAG 2.2: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- [Nielsen Norman Group: Response time limits](https://www.nngroup.com/articles/response-times-3-important-limits/)
