import { useCallback, useState } from 'react';

import { createPortal } from 'react-dom';

import type { Meta, StoryObj } from '@storybook/react-vite';

import Button from '../components/Button';
import Drawer from '../components/Drawer/Drawer';

const UseReturnFocusOnUnmount: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>{'Åpne komponent med hooken'}</Button>

      {open && (
        <Drawer
          title="Lukk meg"
          isOpen={open}
          onRequestClose={() => {
            setOpen(false);
          }}
        >
          {'Trigger knappen får fokus når jeg lukkes'}
        </Drawer>
      )}
    </>
  );
};

const UseReturnFocusOnUnmountShadowDom: React.FC = () => {
  const [shadowRoot, setShadowRoot] = useState<ShadowRoot | null>(null);
  const [open, setOpen] = useState(false);

  const hostRef = useCallback((host: HTMLDivElement | null) => {
    if (!host || host.shadowRoot) return;
    const root = host.attachShadow({ mode: 'open' });

    document.querySelectorAll('style, link[rel="stylesheet"]').forEach(node => root.appendChild(node.cloneNode(true)));
    setShadowRoot(root);
  }, []);

  return (
    <>
      <Button onClick={() => setOpen(true)}>{'Åpne Drawer i shadow DOM'}</Button>
      <div ref={hostRef} />
      {shadowRoot &&
        open &&
        createPortal(
          <Drawer title="Drawer i shadow DOM" isOpen={open} onRequestClose={() => setOpen(false)}>
            {'Trigger-knappen (utenfor shadow DOM) skal få fokus når jeg lukkes'}
          </Drawer>,
          shadowRoot
        )}
    </>
  );
};

const meta = {
  title: '@helsenorge/designsystem-react/Hooks/useReturnFocusOnUnmount',
  component: UseReturnFocusOnUnmount,
  parameters: {
    docs: {
      description: {
        component:
          'Custom hook for å returnere fokus til elementet som hadde fokus før hooken ble mountet. Returnering skjer ved unmount av hooken.',
      },
      story: {
        inline: false,
        iframeHeight: '40rem',
      },
      source: {
        language: 'tsx',
        code: `
import { useEffect, useRef } from 'react';

/**
 * A hook that stores the currently focused element when the component mounts,
 * and restores focus to it when the component unmounts.
 */
export const usePreviousFocus = (): void => {
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Captures which element was focused on mount
    const activeElement = document.activeElement;
    if (activeElement instanceof HTMLElement) {
      previouslyFocusedElementRef.current = activeElement;
    }

    // Restores focus to the stored element on unmount
    return (): void => {
      if (previouslyFocusedElementRef.current instanceof HTMLElement && deepContains(document, previouslyFocusedElementRef.current)) {
        previouslyFocusedElementRef.current.focus();
      }
    };
  }, []);
};
        `,
      },
    },
    chromatic: { disableSnapshot: true },
  },
} satisfies Meta<typeof UseReturnFocusOnUnmount>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <UseReturnFocusOnUnmount /> };

export const InShadowDom: Story = {
  render: () => <UseReturnFocusOnUnmountShadowDom />,
  parameters: {
    docs: {
      description: {
        story:
          'Trigger-knappen ligger i vanlig DOM, mens Drawer rendres inne i en shadow root (som en web component). Åpne med mus/trykk og lukk Drawer; fokus skal havne på knappen, ikke `body`. Test i Safari.',
      },
    },
  },
};
