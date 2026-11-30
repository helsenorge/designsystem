import cn from 'classnames';

import type { ToggleProps } from '../../Toggle/Toggle';

import Toggle from '../../Toggle/Toggle';
import FilterOverviewItem from '../FilterOverviewItem/FilterOverviewItem';

import styles from './styles.module.scss';

export interface FilterOverviewToggleProps extends ToggleProps {
  /** Adds custom classes to the wrapper element. */
  wrapperClassName?: string;
  /** Sets the data-testid attribute on the wrapper element. */
  wrapperTestId?: string;
}

/**
 * A single Toggle rendered as a list element in FilterDrawer.Overview, with the same spacing, height and borders as FilterOverviewLinkList.
 */
const FilterOverviewToggle: React.FC<FilterOverviewToggleProps> = props => {
  const { wrapperClassName, wrapperTestId, ...toggleProps } = props;

  return (
    <FilterOverviewItem className={cn(styles['filter-overview-toggle'], wrapperClassName)} testId={wrapperTestId}>
      <Toggle {...toggleProps} />
    </FilterOverviewItem>
  );
};

export default FilterOverviewToggle;
