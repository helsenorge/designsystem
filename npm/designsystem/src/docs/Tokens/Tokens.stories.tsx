import { Docs } from 'frankenstein-build-tools';

import type { Meta, StoryObj } from '@storybook/react-vite';

import TokensExample from './TokensExample';
import TokensList from './TokensList';

const meta = {
  title: '@helsenorge/designsystem-react/scss/Tokens',
  component: TokensExample,
  parameters: {
    docs: {
      page: (): React.JSX.Element => (
        <Docs
          component={TokensExample}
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
} satisfies Meta<typeof TokensExample>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <TokensList />,
};
