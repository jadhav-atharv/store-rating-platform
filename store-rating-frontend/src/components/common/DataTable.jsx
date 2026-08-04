import { useState, useEffect } from 'react';

export const DataTable = ({
  columns,
  data,
  totalCount,
  fetchData,
  defaultSortBy = 'created_at',
  defaultOrder = 'desc',
}) => {
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState(defaultSortBy);
  const [order, setOrder] = useState(defaultOrder);
  const limit = 10;
  const totalPages = Math.ceil(totalCount / limit) || 1;

  // Fetch data when sorting or pagination changes
  useEffect(() => {
    fetchData({ page, limit, sortBy, order });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sortBy, order]);

  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(columnKey);
      setOrder('desc'); // Default to descending on new column sort
    }
    setPage(1); // Reset to first page on sort
  };

  const handlePrevPage = () => {
    if (page > 1) setPage((p) => p - 1);
  };

  const handleNextPage = () => {
    if (page < totalPages) setPage((p) => p + 1);
  };

  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => (col.sortable !== false ? handleSort(col.key) : null)}
                style={{ cursor: col.sortable !== false ? 'pointer' : 'default' }}
              >
                {col.label}
                {col.sortable !== false && sortBy === col.key && (
                  <span style={{ marginLeft: '0.5rem' }}>
                    {order === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center', padding: '2rem' }}>
                No records found.
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr key={row.id || idx}>
                {columns.map((col) => (
                  <td key={`${row.id || idx}-${col.key}`}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {totalCount > limit && (
        <div className="pagination">
          <button
            className="btn btn-secondary"
            onClick={handlePrevPage}
            disabled={page === 1}
          >
            Previous
          </button>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Page {page} of {totalPages} (Total: {totalCount})
          </span>
          <button
            className="btn btn-secondary"
            onClick={handleNextPage}
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
