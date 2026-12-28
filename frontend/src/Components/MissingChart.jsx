function MissingChart({ missing, rows }) {
    const entries = Object.entries(missing)
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) return <p className="empty">No missing values.</p>;

    const max = entries[0][1];

    return (
        <ul className="bars">
            {entries.map(([column, count]) => {
                const percent = ((count / rows) * 100).toFixed(1);
                return (
                    <li key={column} title={`${column}: ${count} missing (${percent}% of rows)`}>
                        <span className="bar-label">{column}</span>
                        <span className="bar-track">
                            <span className="bar-fill" style={{ width: `${(count / max) * 100}%` }} />
                        </span>
                        <span className="bar-value">{count}</span>
                    </li>
                );
            })}
        </ul>
    );
}

export default MissingChart;
