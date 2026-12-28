import { describeType } from "../utils";

// Fixed colour per type, checked for colour-blind separation on the dark surface
const COLORS = {
    Numeric: "#000000",
    Text: "#b38b6d",
    Datetime: "#4b5563",
    Boolean: "#d9cbb8",
    Other: "#d1d5db",
};

const point = (fraction) => {
    const angle = fraction * 2 * Math.PI - Math.PI / 2;
    return `${50 + 48 * Math.cos(angle)} ${50 + 48 * Math.sin(angle)}`;
};

function TypeChart({ dataTypes }) {
    const counts = {};
    Object.values(dataTypes).forEach((dtype) => {
        const { group } = describeType(dtype);
        counts[group] = (counts[group] ?? 0) + 1;
    });

    const total = Object.keys(dataTypes).length;
    const slices = [];
    let start = 0;
    Object.keys(COLORS).forEach((group) => {
        if (!counts[group]) return;
        const end = start + counts[group] / total;
        slices.push({ group, count: counts[group], start, end });
        start = end;
    });

    return (
        <div className="pie">
            <svg viewBox="0 0 100 100" role="img" aria-label="Columns by data type">
                {slices.map(({ group, count, start, end }) => {
                    const shared = { fill: COLORS[group], stroke: "var(--surface-solid)", strokeWidth: 1.2 };
                    const label = <title>{`${group}: ${count} of ${total} columns`}</title>;
                    // a single 100% slice cannot be drawn as an arc
                    return slices.length === 1 ? (
                        <circle key={group} cx="50" cy="50" r="48" {...shared}>{label}</circle>
                    ) : (
                        <path
                            key={group}
                            d={`M50 50 L${point(start)} A48 48 0 ${end - start > 0.5 ? 1 : 0} 1 ${point(end)} Z`}
                            {...shared}
                        >
                            {label}
                        </path>
                    );
                })}
            </svg>
            <ul className="legend">
                {slices.map(({ group, count }) => (
                    <li key={group}>
                        <span className="swatch" style={{ background: COLORS[group] }} />
                        {group}
                        <strong>{count}</strong>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default TypeChart;
