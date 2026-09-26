import { useEffect, useRef, useState } from "react";
import { getMakeModels } from "@/lib/catalogue.functions";
import type { MakeRow } from "@/lib/catalogue.types";

type ModelRow = MakeRow["models"][number];

/**
 * Loads a make's models on demand. The site-wide finder data only carries make
 * names so every page stays light.
 */
export function useMakeModels(makeSlug: string) {
  const [models, setModels] = useState<ModelRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const cache = useRef(new Map<string, ModelRow[]>());

  useEffect(() => {
    if (!makeSlug) {
      setModels([]);
      setLoading(false);
      setError(false);
      return;
    }
    const cached = cache.current.get(makeSlug);
    if (cached) {
      setModels(cached);
      setLoading(false);
      setError(false);
      return;
    }
    let active = true;
    setModels([]);
    setLoading(true);
    setError(false);
    getMakeModels({ data: { makeSlug } })
      .then((result) => {
        if (!active) return;
        cache.current.set(makeSlug, result.models);
        setModels(result.models);
      })
      .catch(() => {
        if (active) { setModels([]); setError(true); }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [makeSlug]);

  return { models: cache.current.has(makeSlug) || !loading ? models : [], loading, error };
}
