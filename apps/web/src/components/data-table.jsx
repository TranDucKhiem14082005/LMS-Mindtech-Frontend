import { cx } from '../utils/class-names.js';
import styles from './data-table.module.css';

const cellClass = (column) =>
  cx(column.align === 'right' && styles.right, column.nowrap && styles.nowrap, column.lowPriority && styles.lowPriority, column.wideOnly && styles.wideOnly, column.sticky && styles.sticky);

export function DataTable({ caption, columns, rows, rowKey, busy }) {
  return (
    <div className={cx(styles.scroll, busy && styles.busy)} tabIndex={0} role="group" aria-label={caption}>
      <table className={styles.table}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={cellClass(column)}>
                {column.hideHeader ? <span className="sr-only">{column.header}</span> : column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td key={column.key} className={cellClass(column)}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
