import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";

// Fetches a read-only analysis. A result is shown only while it matches both the
// request and the current report, so uploads and cleaning operations discard it.
export function useAnalysis(url, params, report) {
    const [result, setResult] = useState({});
    const [attempt, setAttempt] = useState(0);
    const key = url ? JSON.stringify([url, params, attempt]) : null;

    useEffect(() => {
        if (!key) return;
        let cancelled = false;
        const [path, query] = JSON.parse(key);
        api.get(path, { params: query })
            .then(({ data }) => !cancelled && setResult({ key, report, data }))
            .catch((error) => !cancelled && setResult({ key, report, error: getErrorMessage(error) }));
        return () => { cancelled = true; };
    }, [key, report]);

    const current = key !== null && result.key === key && result.report === report;

    return {
        loading: key !== null && !current,
        data: current ? result.data : undefined,
        error: current ? result.error : undefined,
        retry: () => setAttempt((value) => value + 1),
    };
}
