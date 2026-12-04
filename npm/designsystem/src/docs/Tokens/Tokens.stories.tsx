import { Docs } from 'frankenstein-build-tools';

import type { Meta, StoryObj } from '@storybook/react-vite';

import TokenItem from './TokenItem';
import TokensList from './TokensList';

const meta = {
  title: '@helsenorge/designsystem-react/scss/Tokens',
  component: TokenItem,
  parameters: {
    docs: {
      page: (): React.JSX.Element => (
        <Docs
          component={TokenItem}
          hideStories
          supernovaLink="https://frankenstein.helsenorge.design/latest/fundament/fargetokens/introduksjon-OFRV166s"
        />
      ),
      description: {
        component: '',
      },
    },
  },
  argTypes: {
    color: {
      control: 'select',
      options: ['blueberry', 'cherry', 'neutral'],
    },
  },
} satisfies Meta<typeof TokenItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <TokensList />,
};
