import { cx } from '../utils/class-names.js';
import styles from './data-table.module.css';

const cellClass = (column) =>
  cx(column.align === 'right' && styles.right, column.nowrap && styles.nowrap, column.lowPriority && styles.lowPriority, column.wideOnly && styles.wideOnly, column.sticky && styles.sticky, column.menuOnly && styles.menuOnly);

// isWide: bảng nhiều cột, chuyển sang dạng thẻ sớm hơn để không bị ép chữ.
export function DataTable({ caption, columns, rows, rowKey, busy, isWide = false }) {
  return (
    <div className={cx(styles.frame, isWide && styles.wide)}>
      <div className={cx(styles.scroll, busy && styles.busy)} tabIndex={0} role="group" aria-label={caption}>
        <table role="table" className={styles.table}>
          <caption className="sr-only">{caption}</caption>
          <thead role="rowgroup">
            <tr role="row">
              {columns.map((column) => (
                <th key={column.key} role="columnheader" scope="col" className={cellClass(column)}>
                  {column.hideHeader ? <span className="sr-only">{column.header}</span> : column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((row) => (
              <tr key={rowKey(row)} role="row">
                {columns.map((column, index) => (
                  <td key={column.key} role="cell" className={cellClass(column)} data-label={column.hideHeader || index === 0 ? undefined : column.header}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
