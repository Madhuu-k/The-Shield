import { formatBytes } from "../utils";

function Meter({ label, value }) {
    // floor, so that 99.96% never reads as a clean 100%
    const shown = Math.floor(value * 10) / 10;
    return (
        <div className="meter">
            <div><span>{label}</span><strong>{shown}%</strong></div>
            <span className="bar-track"><span className="bar-fill" style={{ width: `${value}%` }} /></span>
        </div>
    );
}

function Overview({ dataset }) {
    const { report, fileName, fileSize, hasHeader, history } = dataset;
    const cells = report.rows * report.columns;
    const completeness = cells ? 100 * (1 - report.total_missing / cells) : 0;
    const uniqueness = report.rows ? 100 * (1 - report.duplicate_rows / report.rows) : 0;

    return (
        <div className="split">
            <section className="panel">
                <h2>File Information</h2>
                <dl className="facts">
                    <dt>Name</dt><dd>{fileName}</dd>
                    <dt>Format</dt><dd>{fileName.split(".").pop().toUpperCase()}</dd>
                    <dt>Original size</dt><dd>{formatBytes(fileSize)}</dd>
                    <dt>Header row</dt><dd>{hasHeader ? "Yes" : "No"}</dd>
                    <dt>Operations applied</dt><dd>{history.length}</dd>
                </dl>
            </section>
            <section className="panel">
                <h2>Data Quality</h2>
                <Meter label="Completeness (filled cells)" value={completeness} />
                <Meter label="Uniqueness (non-duplicate rows)" value={uniqueness} />
            </section>
        </div>
    );
}

export default Overview;
