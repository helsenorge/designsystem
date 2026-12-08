import cn from 'classnames';

import styles from './styles.module.scss';

export interface FilterOverviewItemProps {
  /** Content of the item. */
  children: React.ReactNode;
  /** Adds custom classes to the element. */
  className?: string;
  /** Sets the data-testid attribute. */
  testId?: string;
}

const FilterOverviewItem: React.FC<FilterOverviewItemProps> = ({ children, className, testId }) => (
  <div className={cn(styles['filter-overview-item'], className)} data-testid={testId}>
    {children}
  </div>
);

export default FilterOverviewItem;
