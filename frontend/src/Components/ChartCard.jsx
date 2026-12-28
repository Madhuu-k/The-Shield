function ChartCard({ title, children }) {
    return (
        <section className="panel chart-card">
            <h2>{title}</h2>
            {children}
        </section>
    );
}

export default ChartCard;
