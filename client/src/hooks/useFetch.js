import { useCallback, useEffect, useState } from 'react';

// Gọi một hàm service và quản lý data / loading / error.
// deps: mảng phụ thuộc, đổi giá trị thì gọi lại. refetch(): gọi lại thủ công.
export default function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const run = useCallback(fetcher, deps);

  const load = useCallback(() => {
    let active = true;
    setLoading(true);
    setError(null);
    run()
      .then((result) => active && setData(result))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [run]);

  useEffect(() => load(), [load]);

  return { data, setData, loading, error, refetch: load };
}
