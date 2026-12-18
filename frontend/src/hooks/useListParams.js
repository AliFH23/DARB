import { useMemo, useState } from 'react';
import useDebounce from './useDebounce';
import { compact } from '../api/helpers';

export default function useListParams(initialFilters = {}, limit = 10) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState(initialFilters);
  const search = useDebounce(searchInput);

  const params = useMemo(
    () => ({ page, limit, search, ...compact(filters) }),
    [page, limit, search, filters],
  );

  const onSearchChange = (value) => {
    setSearchInput(value);
    setPage(1);
  };

  const onFilterChange = (name, value) => {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  };

  return { params, searchInput, filters, onSearchChange, onFilterChange, setPage };
}