import type React from 'react';

import { Docs } from 'frankenstein-build-tools';
import { useArgs } from 'storybook/preview-api';

import type { Meta, StoryObj } from '@storybook/react-vite';

import FilterOverviewToggle from './FilterOverviewToggle';

const meta = {
  title: '@helsenorge/designsystem-react/Components/Filter/FilterOverviewToggle',
  component: FilterOverviewToggle,
  parameters: {
    docs: {
      page: (): React.ReactNode => <Docs component={FilterOverviewToggle} />,
    },
  },
  args: {
    label: [{ text: 'Vis kun ulest' }],
    checked: false,
  },
  argTypes: {
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof FilterOverviewToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args): React.JSX.Element => {
    const [{ checked }, updateArgs] = useArgs();

    return <FilterOverviewToggle {...args} checked={checked} onChange={e => updateArgs({ checked: e.target.checked })} />;
  },
};
