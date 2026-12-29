import { useState } from "react";
import { useAnalysis } from "../../hooks/useAnalysis";
import { formatNumber } from "../../utils";
import StatCard from "../StatCard";
import AnalysisStatus from "./AnalysisStatus";
import RowTable from "./RowTable";

function EmailAnalysis({ sessionId, report }) {
    const columns = Object.keys(report.data_types);
    const [choice, setChoice] = useState(() => columns.find((name) => /mail/i.test(name)) ?? "");
    const [submitted, setSubmitted] = useState("");
    // a cleaning operation may have renamed or removed the column
    const column = columns.includes(choice) ? choice : "";

    const { loading, data, error, retry } = useAnalysis(
        submitted && submitted === column ? `/analyze/invalid-email/${sessionId}` : null,
        { column: submitted },
        report,
    );

    return (
        <>
            <section className="panel">
                <h2>Invalid Email Analysis</h2>
                {columns.length ? (
                    <div className="fields">
                        <label className="field">
                            Email column
                            <select value={column} onChange={(e) => { setChoice(e.target.value); setSubmitted(""); }}>
                                <option value="" disabled>Select…</option>
                                {columns.map((name) => <option key={name} value={name}>{name}</option>)}
                            </select>
                        </label>
                        <button className="btn btn-primary" disabled={!column || loading} onClick={() => setSubmitted(column)}>
                            Validate
                        </button>
                    </div>
                ) : (
                    <p className="muted">This dataset has no columns.</p>
                )}
                <AnalysisStatus loading={loading} error={error} retry={retry} />
                {!submitted && <p className="muted">Choose a column, then select Validate. Your data is not changed.</p>}
            </section>

            {data && (
                <>
                    <div className="stat-grid">
                        <StatCard title="Checked" value={formatNumber(data.total_values)} />
                        <StatCard title={`Valid · ${data.valid_percentage}%`} value={formatNumber(data.valid_count)} />
                        <StatCard title={`Invalid · ${data.invalid_percentage}%`} value={formatNumber(data.invalid_count)} />
                        <StatCard title="Missing" value={formatNumber(data.missing_count)} />
                    </div>
                    <section className="panel">
                        <h2>Invalid Records</h2>
                        {data.invalid_rows.length ? (
                            <RowTable key={data.column} records={data.invalid_rows} valueLabel={data.column} />
                        ) : (
                            <p className="empty">
                                {data.total_values ? "No invalid emails found." : "This column has no values to check."}
                            </p>
                        )}
                    </section>
                </>
            )}
        </>
    );
}

export default EmailAnalysis;
