import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/errors';

export default function useFetch(fetcher) {
  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState({
    fetcher: null,
    token: -1,
    data: null,
    meta: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetcher({ signal: controller.signal })
      .then((response) => {
        setResult({
          fetcher,
          token: reloadToken,
          data: response.data.data,
          meta: response.data.meta ?? null,
          error: null,
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setResult({ fetcher, token: reloadToken, data: null, meta: null, error: getErrorMessage(error) });
      });

    return () => controller.abort();
  }, [fetcher, reloadToken]);

  const refetch = useCallback(() => setReloadToken((token) => token + 1), []);

  return {
    data: result.data,
    meta: result.meta,
    error: result.error,
    loading: result.fetcher !== fetcher || result.token !== reloadToken,
    refetch,
  };
}