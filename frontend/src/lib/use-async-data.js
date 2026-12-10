"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useAsyncData(fetcher, deps = [], initialData = []) {
  const [state, setState] = useState({
    loading: true,
    error: "",
    data: initialData,
  });
  const [triggerCount, setTriggerCount] = useState(0);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    Promise.resolve()
      .then(() => fetcherRef.current(controller.signal))
      .then((result) => {
        if (!active || controller.signal.aborted) return;
        setState({
          loading: false,
          error: "",
          data: result,
        });
      })
      .catch((err) => {
        if (
          !active ||
          controller.signal.aborted ||
          err?.code === "REQUEST_ABORTED"
        ) {
          return;
        }
        setState((prev) => ({
          loading: false,
          error:
            err?.message ||
            "Unable to load this information right now. Please try again.",
          data: prev.data,
        }));
      });

    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, triggerCount]);

  const reload = useCallback(() => {
    setState((prev) => ({
      ...prev,
      loading: true,
      error: "",
    }));
    setTriggerCount((c) => c + 1);
  }, []);

  const markLoading = useCallback(() => {
    setState((prev) => ({
      ...prev,
      loading: true,
      error: "",
    }));
  }, []);

  return {
    loading: state.loading,
    error: state.error,
    data: state.data,
    reload,
    markLoading,
  };
}
