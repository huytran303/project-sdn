import { Pagination } from 'react-bootstrap';

// Phan trang rut gon: Prev/Next + trang dau/cuoi + vai trang quanh trang hien tai
function PaginationBar({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const items = [];
  const start = Math.max(1, page - 1);
  const end = Math.min(totalPages, page + 1);

  if (start > 1) {
    items.push(1);
    if (start > 2) items.push('ellipsis-start');
  }
  for (let p = start; p <= end; p += 1) items.push(p);
  if (end < totalPages) {
    if (end < totalPages - 1) items.push('ellipsis-end');
    items.push(totalPages);
  }

  return (
    <Pagination className="justify-content-center">
      <Pagination.Prev disabled={page <= 1} onClick={() => onChange(page - 1)} />
      {items.map((item) =>
        typeof item === 'number' ? (
          <Pagination.Item key={item} active={item === page} onClick={() => onChange(item)}>
            {item}
          </Pagination.Item>
        ) : (
          <Pagination.Ellipsis key={item} disabled />
        )
      )}
      <Pagination.Next disabled={page >= totalPages} onClick={() => onChange(page + 1)} />
    </Pagination>
  );
}

export default PaginationBar;
