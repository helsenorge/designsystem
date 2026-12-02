import { useEffect, useRef } from 'react';

import { deepContains } from '../utils/deepContains';
import { getDocumentActiveElement } from '../utils/focus';

const INTERACTIVE_SELECTOR = 'button, a, [role="button"], [tabindex]';
let lastClickedElement: HTMLElement | null = null;

// Safari (macOS and iOS) doesn't focus buttons on click/tap/VoiceOver activation,
// so document.activeElement is body when a component opens. We remember the click target as a fallback.
if (typeof document !== 'undefined') {
  document.addEventListener(
    'click',
    event => {
      const target = event.composedPath().find(el => el instanceof HTMLElement && el.matches(INTERACTIVE_SELECTOR));
      lastClickedElement = target instanceof HTMLElement ? target : null;
    },
    true
  );
}

/**
 * A hook that stores the currently focused element when the component mounts,
 * and returns focus to it when the component unmounts.
 * Falls back to the last clicked interactive element when nothing is focused (Safari).
 */
export const useReturnFocusOnUnmount = (ref: React.RefObject<HTMLElement | null>): void => {
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Captures which element was focused on mount
    const activeElement = ref.current ? getDocumentActiveElement(ref.current) : null;
    const target = activeElement && activeElement !== document.body ? activeElement : lastClickedElement;
    if (target instanceof HTMLElement) {
      previouslyFocusedElementRef.current = target;
    }

    // Restores focus to the stored element on unmount
    return (): void => {
      if (previouslyFocusedElementRef.current instanceof HTMLElement && deepContains(document, previouslyFocusedElementRef.current)) {
        previouslyFocusedElementRef.current.focus();
      }
    };
  }, []);
};
