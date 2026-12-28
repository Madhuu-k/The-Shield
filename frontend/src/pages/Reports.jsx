import { useState } from "react";
import PageHeader from "../Components/PageHeader";
import UploadBox from "../Components/UploadBox";
import { useDataset } from "../context/datasetContext";
import api from "../services/api";
import { describeType, formatNumber } from "../utils";

const METRICS = [
    ["Rows", "rows"],
    ["Columns", "columns"],
    ["Missing values", "total_missing"],
    ["Duplicate rows", "duplicate_rows"],
];

// follow each original column through the renames to its current name
function compareColumns(original, current, history) {
    return Object.keys(original.data_types).map((column) => {
        const now = history.reduce(
            (name, { rename }) => (rename && rename[0] === name ? rename[1] : name),
            column,
        );
        const exists = now in current.data_types;
        return {
            column,
            name: now === column ? column : `${column} → ${now}`,
            typeBefore: describeType(original.data_types[column]).label,
            typeAfter: exists ? describeType(current.data_types[now]).label : "Removed",
            missingBefore: original.missing_per_columns[column],
            missingAfter: exists ? current.missing_per_columns[now] : "—",
        };
    });
}

const changed = (before, after) => (before === after ? undefined : "changed");

function Summary() {
    const { dataset } = useDataset();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const { originalReport, report, history, sessionId, fileName, expired } = dataset;

    const download = async () => {
        setBusy(true);
        setError("");
        try {
            const { data } = await api.get(`/download/${sessionId}`, { responseType: "blob" });
            const extension = data.type.startsWith("text/csv") ? "csv" : "xlsx";
            const link = document.createElement("a");
            link.href = URL.createObjectURL(data);
            link.download = `cleaned_${fileName.replace(/\.[^.]+$/, "")}.${extension}`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        } catch {
            setError("Download failed. Check that the backend is running and the session is still active.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <section className="panel">
                <h2>Cleaning Summary</h2>
                <div className="table-scroll">
                    <table>
                        <thead><tr><th>Metric</th><th>Before Cleaning</th><th>After Cleaning</th></tr></thead>
                        <tbody>
                            {METRICS.map(([label, key]) => (
                                <tr key={key}>
                                    <td>{label}</td>
                                    <td>{formatNumber(originalReport[key])}</td>
                                    <td className={changed(originalReport[key], report[key])}>{formatNumber(report[key])}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="actions">
                    <button className="btn btn-primary" onClick={download} disabled={busy || expired}>
                        {busy ? "Preparing…" : "Download Cleaned Dataset"}
                    </button>
                </div>
                {error && <p className="error" role="alert">{error}</p>}
            </section>

            <section className="panel">
                <h2>Column Comparison</h2>
                <div className="table-scroll">
                    <table>
                        <thead><tr><th>Column</th><th>Type before</th><th>Type after</th><th>Missing before</th><th>Missing after</th></tr></thead>
                        <tbody>
                            {compareColumns(originalReport, report, history).map((row) => (
                                <tr key={row.column}>
                                    <td>{row.name}</td>
                                    <td>{row.typeBefore}</td>
                                    <td className={changed(row.typeBefore, row.typeAfter)}>{row.typeAfter}</td>
                                    <td>{row.missingBefore}</td>
                                    <td className={changed(row.missingBefore, row.missingAfter)}>{row.missingAfter}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="panel">
                <h2>Operation History</h2>
                {history.length ? (
                    <ol className="history">
                        {history.map((entry, index) => (
                            <li key={index}>
                                <span>{entry.label}</span>
                                <time>{new Date(entry.time).toLocaleTimeString()}</time>
                            </li>
                        ))}
                    </ol>
                ) : (
                    <p className="muted">No cleaning operations applied yet.</p>
                )}
            </section>
        </>
    );
}

function Reports() {
    const { dataset } = useDataset();

    return (
        <>
            <PageHeader title="Reports" subtitle="Cleaning summary and download" />
            {dataset ? <Summary key={dataset.sessionId} /> : <UploadBox />}
        </>
    );
}

export default Reports;
