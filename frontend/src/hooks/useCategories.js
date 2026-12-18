import { useCallback, useMemo } from 'react';
import useFetch from './useFetch';
import { listCategories } from '../api/categories.api';
import { categoryLabel } from '../constants/categories';

export default function useCategories() {
  const fetcher = useCallback(({ signal }) => listCategories({ limit: 50 }, { signal }), []);
  const { data, loading } = useFetch(fetcher);

  const options = useMemo(
    () => (data ?? []).map((category) => ({ value: category.id, label: categoryLabel(category.name) })),
    [data],
  );

  return { categories: data ?? [], options, loading };
}