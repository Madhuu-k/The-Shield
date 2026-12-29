const STATS = [["Rows", "1,000"], ["Columns", "12"], ["Missing", "45"], ["Duplicates", "0"]];
const BARS = [["Salary", 88], ["Age", 54], ["City", 31], ["Joined", 14]];

// A drawn mock of the dashboard with made-up numbers, not a live view
function ProductPreview() {
    return (
        <figure className="preview-mock">
            <div className="mock-bar">
                <img src="/logo.png" alt="" width="20" height="20" />
                <span>Dashboard</span>
                <span className="mock-file">sales.csv</span>
            </div>
            <div className="mock-stats">
                {STATS.map(([label, value]) => (
                    <div key={label}>
                        <small>{label}</small>
                        <strong>{value}</strong>
                    </div>
                ))}
            </div>
            <div className="mock-chart">
                <small>Missing values by column</small>
                {BARS.map(([label, width]) => (
                    <div key={label} className="mock-row">
                        <span>{label}</span>
                        <span className="mock-track"><span style={{ width: `${width}%` }} /></span>
                    </div>
                ))}
            </div>
            <figcaption>Illustrative preview with sample numbers</figcaption>
        </figure>
    );
}

export default ProductPreview;
