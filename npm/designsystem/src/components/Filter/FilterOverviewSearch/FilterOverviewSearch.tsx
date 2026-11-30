import cn from 'classnames';

import type { FilterSearchProps } from '../FilterSearch/FilterSearch';

import FilterOverviewItem from '../FilterOverviewItem/FilterOverviewItem';
import FilterSearch from '../FilterSearch/FilterSearch';

import styles from './styles.module.scss';

export interface FilterOverviewSearchProps extends FilterSearchProps {
  /** Adds custom classes to the wrapper element. */
  wrapperClassName?: string;
  /** Sets the data-testid attribute. */
  testId?: string;
}

const FilterOverviewSearch: React.FC<FilterOverviewSearchProps> = props => {
  const { wrapperClassName, testId, ...filterSearchProps } = props;

  return (
    <FilterOverviewItem className={cn(styles['filter-overview-search'], wrapperClassName)} testId={testId}>
      <FilterSearch {...filterSearchProps} />
    </FilterOverviewItem>
  );
};

export default FilterOverviewSearch;
