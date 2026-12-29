import { useState } from "react";
import { useAnalysis } from "../../hooks/useAnalysis";
import { describeType } from "../../utils";
import AnalysisStatus from "./AnalysisStatus";
import CorrelationHeatmap from "./CorrelationHeatmap";

function CorrelationAnalysis({ sessionId, report }) {
    const [method, setMethod] = useState("pearson");
    const numeric = Object.values(report.data_types).filter((type) => describeType(type).group === "Numeric");
    const enough = numeric.length >= 2;

    const { loading, data, error, retry } = useAnalysis(
        enough ? `/analyze/correlation/${sessionId}` : null,
        { method },
        report,
    );

    return (
        <section className="panel">
            <h2>Correlation Analysis</h2>
            {enough ? (
                <>
                    <div className="fields">
                        <label className="field">
                            Method
                            <select value={method} onChange={(e) => setMethod(e.target.value)}>
                                <option value="pearson">Pearson (linear)</option>
                                <option value="spearman">Spearman (rank)</option>
                            </select>
                        </label>
                    </div>
                    <AnalysisStatus loading={loading} error={error} retry={retry} />
                    {data && <CorrelationHeatmap key={data.method} columns={data.columns} matrix={data.correlation_matrix} />}
                </>
            ) : (
                <p className="empty">
                    Correlation needs at least two numeric columns. This dataset has {numeric.length}.
                </p>
            )}
        </section>
    );
}

export default CorrelationAnalysis;
