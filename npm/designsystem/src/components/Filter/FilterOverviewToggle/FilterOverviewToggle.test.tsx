import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import FilterOverviewToggle from './FilterOverviewToggle';

describe('Gitt at FilterOverviewToggle skal vises', (): void => {
  describe('Når FilterOverviewToggle rendres', (): void => {
    test('Så vises toggle med label i wrapper', (): void => {
      render(<FilterOverviewToggle label={[{ text: 'Vis kun ulest' }]} wrapperTestId="wrapper" testId="toggle" />);

      const toggle = screen.getByRole('switch', { name: 'Vis kun ulest' });
      const wrapper = screen.getByTestId('wrapper');

      expect(toggle).toBeVisible();
      expect(wrapper).toContainElement(screen.getByTestId('toggle'));
    });
  });

  describe('Når brukeren klikker på toggle', (): void => {
    test('Så kalles onChange', async (): Promise<void> => {
      const onChange = vi.fn();
      render(<FilterOverviewToggle label={[{ text: 'Vis kun ulest' }]} onChange={onChange} />);

      await userEvent.click(screen.getByRole('switch', { name: 'Vis kun ulest' }));

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('switch', { name: 'Vis kun ulest' })).toBeChecked();
    });
  });
});
