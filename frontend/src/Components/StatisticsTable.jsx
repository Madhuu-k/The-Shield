import { describeType, formatNumber } from "../utils";

function StatisticsTable({ report }) {
    return (
        <section className="panel">
            <h2>Dataset Statistics</h2>
            <div className="table-scroll">
                <table>
                    <thead>
                        <tr><th>Column</th><th>Type</th><th>Mean</th><th>Min</th><th>Max</th></tr>
                    </thead>
                    <tbody>
                        {Object.entries(report.data_types).map(([column, dtype]) => {
                            const stats = report.statistics[column] ?? {};
                            return (
                                <tr key={column}>
                                    <td>{column}</td>
                                    <td>{describeType(dtype).label}</td>
                                    <td>{formatNumber(stats.mean)}</td>
                                    <td>{formatNumber(stats.min)}</td>
                                    <td>{formatNumber(stats.max)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export default StatisticsTable;
