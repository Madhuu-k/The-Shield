import { formatNumber } from "../utils";
import { formatCell, isMissing } from "./DataTable";

function ColumnInfo({ name, type, values, stats }) {
    const present = values.filter((value) => !isMissing(value));
    const missing = values.length - present.length;
    const percent = values.length ? ((missing / values.length) * 100).toFixed(1) : "0.0";

    const facts = [
        ["Type", type],
        ["Filled", formatNumber(present.length)],
        ["Missing", `${formatNumber(missing)} (${percent}%)`],
        ["Distinct", formatNumber(new Set(present.map(formatCell)).size)],
        ["Most frequent", stats.top],
        ["Mean", stats.mean],
        ["Median", stats["50%"]],
        ["Std deviation", stats.std],
        ["Min", stats.min],
        ["Max", stats.max],
    ].filter(([, value]) => value !== null && value !== undefined);

    return (
        <section className="panel">
            <h2>Column: {name}</h2>
            <dl className="column-facts">
                {facts.map(([label, value]) => (
                    <div key={label}>
                        <dt>{label}</dt>
                        <dd>{formatNumber(value)}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

export default ColumnInfo;
