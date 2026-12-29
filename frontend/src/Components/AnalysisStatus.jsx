function AnalysisStatus({ loading, error, retry }) {
    if (loading) return <p className="empty" role="status">Analyzing…</p>;
    if (!error) return null;

    return (
        <div className="empty">
            <p className="error" role="alert">{error}</p>
            <button className="btn" onClick={retry}>Retry</button>
        </div>
    );
}

export default AnalysisStatus;
