import { useEffect, useState } from "react";
import ColumnInfo from "../Components/ColumnInfo";
import DataTable from "../Components/DataTable";
import PageHeader from "../Components/PageHeader";
import UploadBox from "../Components/UploadBox";
import { useDataset } from "../context/datasetContext";
import { fetchPreview } from "../services/preview";
import { describeType, formatNumber } from "../utils";

const PAGE_SIZE = 50;

function Preview({ dataset, onReset }) {
    const [result, setResult] = useState({});
    const [attempt, setAttempt] = useState(0);
    const [page, setPage] = useState(0);
    const [selected, setSelected] = useState(0);
    const { sessionId, hasHeader, report } = dataset;

    // re-read whenever a cleaning operation produces a new report
    useEffect(() => {
        let cancelled = false;
        fetchPreview({ sessionId, hasHeader, report })
            .then((data) => !cancelled && setResult({ report, data }))
            .catch((error) => !cancelled && setResult({ report, error }));
        return () => { cancelled = true; };
    }, [sessionId, hasHeader, report, attempt]);

    if (result.report !== report) {
        return <section className="panel empty">Loading preview…</section>;
    }

    if (result.error) {
        const expired = result.error.response?.status === 404;
        return (
            <section className="panel empty">
                <p className="error" role="alert">
                    {expired
                        ? "This session has expired on the server. Upload the file again."
                        : "Could not load the preview. Check that the backend is running."}
                </p>
                <button
                    className="btn"
                    onClick={expired ? onReset : () => { setResult({}); setAttempt(attempt + 1); }}
                >
                    {expired ? "Upload again" : "Retry"}
                </button>
            </section>
        );
    }

    const { columns, rows } = result.data;
    const types = columns.map((column) => describeType(report.data_types[column] ?? "").label);
    const lastPage = Math.max(0, Math.ceil(rows.length / PAGE_SIZE) - 1);
    // cleaning can remove rows or columns, so keep both in range
    const current = Math.min(page, lastPage);
    const column = Math.min(selected, columns.length - 1);
    const offset = current * PAGE_SIZE;

    return (
        <>
            <section className="panel">
                <h2>Dataset Preview</h2>
                <DataTable
                    columns={columns}
                    types={types}
                    rows={rows.slice(offset, offset + PAGE_SIZE)}
                    offset={offset}
                    selected={column}
                    onSelect={setSelected}
                />
                <div className="pager">
                    <span>
                        {rows.length
                            ? `Rows ${formatNumber(offset + 1)}–${formatNumber(Math.min(offset + PAGE_SIZE, rows.length))} of ${formatNumber(rows.length)}`
                            : "No rows"}
                    </span>
                    <button className="btn" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
                    <button className="btn" disabled={current === lastPage} onClick={() => setPage(current + 1)}>Next</button>
                </div>
            </section>
            {columns.length > 0 && (
                <ColumnInfo
                    name={columns[column]}
                    type={types[column]}
                    values={rows.map((row) => row[column])}
                    stats={report.statistics[columns[column]] ?? {}}
                />
            )}
        </>
    );
}

function DatasetExplorer() {
    const { dataset, clearDataset } = useDataset();

    return (
        <>
            <PageHeader title="Dataset Explorer" subtitle="Inspect rows, columns and datatypes. Select a column name for details." />
            {dataset
                ? <Preview key={dataset.sessionId} dataset={dataset} onReset={clearDataset} />
                : <UploadBox />}
        </>
    );
}

export default DatasetExplorer;
