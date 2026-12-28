import { useEffect, useState } from "react";
import { DatasetContext } from "./datasetContext";

const STORAGE_KEY = "shield.dataset";
const MAX_UNDO = 10; // matches the backend's history limit

const loadSaved = () => {
    try {
        return JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    } catch {
        return null;
    }
};

// duplicate_records can be large and no page needs it
const trim = (report) => ({ ...report, duplicate_records: undefined });

function DatasetProvider({ children }) {
    const [dataset, setDataset] = useState(loadSaved);
    const [busy, setBusy] = useState(false); // one cleaning request at a time

    useEffect(() => {
        const expire = () => setDataset((current) => current && { ...current, expired: true });
        window.addEventListener("shield:expired", expire);
        return () => window.removeEventListener("shield:expired", expire);
    }, []);

    useEffect(() => {
        try {
            if (dataset) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
            else sessionStorage.removeItem(STORAGE_KEY);
        } catch {
            // storage unavailable or full: state still works until refresh
        }
    }, [dataset]);

    // data: the /analyze response, file: the uploaded File
    const loadDataset = (data, file) => {
        const report = trim(data.report);
        setDataset({
            sessionId: data.session_id,
            fileName: data.filename,
            fileSize: file.size,
            hasHeader: data.has_header,
            originalReport: report,
            report,
            history: [],
            undoDepth: 0,
        });
    };

    // report: response of any /clean operation, entry: { label, rename? }
    // results for a dataset that has since been replaced are ignored
    const applyOperation = (sessionId, report, entry) =>
        setDataset((current) => current?.sessionId !== sessionId ? current : {
            ...current,
            report: trim(report),
            history: [...current.history, { ...entry, time: Date.now() }],
            undoDepth: Math.min(current.undoDepth + 1, MAX_UNDO),
        });

    // report: response of /clean/undo
    const applyUndo = (sessionId, report) =>
        setDataset((current) => current?.sessionId !== sessionId ? current : {
            ...current,
            report: trim(report),
            history: current.history.slice(0, -1),
            undoDepth: current.undoDepth - 1,
        });

    const clearDataset = () => setDataset(null);

    return (
        <DatasetContext.Provider value={{ dataset, busy, setBusy, loadDataset, applyOperation, applyUndo, clearDataset }}>
            {children}
        </DatasetContext.Provider>
    );
}

export default DatasetProvider;
