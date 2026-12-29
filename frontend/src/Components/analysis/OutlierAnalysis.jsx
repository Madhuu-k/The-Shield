import { useState } from "react";
import { useAnalysis } from "../../hooks/useAnalysis";
import { describeType, formatNumber } from "../../utils";
import StatCard from "../StatCard";
import AnalysisStatus from "./AnalysisStatus";
import BoxPlot from "./BoxPlot";
import RowTable from "./RowTable";

function OutlierAnalysis({ sessionId, report }) {
    const [choice, setChoice] = useState("");
    const { loading, data, error, retry } = useAnalysis(`/analyze/outliers/${sessionId}`, undefined, report);

    if (!data) {
        return (
            <section className="panel">
                <h2>Outlier Detection</h2>
                <AnalysisStatus loading={loading} error={error} retry={retry} />
            </section>
        );
    }

    const columns = data.columns_analyzed;
    // the backend leaves out numeric columns with fewer than 4 values
    const skipped = Object.entries(report.data_types)
        .filter(([name, type]) => describeType(type).group === "Numeric" && !columns.includes(name))
        .map(([name]) => name);
    const note = skipped.length > 0 && (
        <p className="muted">Not analyzed (fewer than 4 values): {skipped.join(", ")}</p>
    );

    if (!columns.length) {
        return (
            <section className="panel">
                <h2>Outlier Detection</h2>
                <p className="empty">No numeric column has at least 4 values to analyze.</p>
                {note}
            </section>
        );
    }

    const column = columns.includes(choice) ? choice : columns[0];
    const stats = data.outlier_analysis[column];

    return (
        <>
            <section className="panel">
                <h2>Outlier Detection ({data.method})</h2>
                <div className="fields">
                    <label className="field">
                        Column
                        <select value={column} onChange={(e) => setChoice(e.target.value)}>
                            {columns.map((name) => (
                                <option key={name} value={name}>
                                    {name} ({data.outlier_analysis[name].outlier_count} outliers)
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
                {note}
                <BoxPlot key={column} name={column} stats={stats} summary={report.statistics[column]} />
            </section>

            <div className="stat-grid outlier-stats">
                <StatCard title={`Outliers · ${stats.outlier_percentage}%`} value={formatNumber(stats.outlier_count)} />
                <StatCard title="Q1" value={formatNumber(stats.q1)} />
                <StatCard title="Q3" value={formatNumber(stats.q3)} />
                <StatCard title="IQR" value={formatNumber(stats.iqr)} />
                <StatCard title="Lower bound" value={formatNumber(stats.lower_bound)} />
                <StatCard title="Upper bound" value={formatNumber(stats.upper_bound)} />
            </div>

            <section className="panel">
                <h2>Outlier Records</h2>
                {stats.outlier_rows.length ? (
                    <RowTable key={column} records={stats.outlier_rows} valueLabel={column} />
                ) : (
                    <p className="empty">No outliers in {column}.</p>
                )}
            </section>
        </>
    );
}

export default OutlierAnalysis;
