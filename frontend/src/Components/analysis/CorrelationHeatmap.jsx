import { useState } from "react";

// diverging scale: white at 0, black for positive, tan-brown for negative
const POSITIVE = [0, 0, 0];
const NEGATIVE = [150, 90, 50];

const cellStyle = (value) => {
    if (value === null) return undefined;
    const hue = value < 0 ? NEGATIVE : POSITIVE;
    const strength = Math.min(Math.abs(value), 1);
    const rgb = hue.map((channel) => Math.round(255 + (channel - 255) * strength));
    const [r, g, b] = rgb.map((c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
    // pick whichever of black or white text has more contrast
    const dark = 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.179;
    return { background: `rgb(${rgb.join(",")})`, color: dark ? "#ffffff" : "#000000" };
};

const describe = (value) => {
    if (value === null) return "not defined (a column is constant or has too few values)";
    const size = Math.abs(value);
    if (size < 0.1) return `${value.toFixed(3)}, little or no correlation`;
    const strength = size >= 0.7 ? "strong" : size >= 0.4 ? "moderate" : "weak";
    return `${value.toFixed(3)}, ${strength} ${value > 0 ? "positive" : "negative"} correlation`;
};

function CorrelationHeatmap({ columns, matrix }) {
    const [active, setActive] = useState(null);
    const valueOf = (row, column) => matrix[column]?.[row] ?? null;

    return (
        <>
            <p className="heat-detail" aria-live="polite">
                {active
                    ? <><strong>{active[0]} × {active[1]}:</strong> {describe(valueOf(...active))}</>
                    : "Hover over or select a cell for details."}
            </p>
            <div className="table-scroll heatmap">
                <table>
                    <thead>
                        <tr>
                            <td />
                            {columns.map((column) => <th key={column} scope="col">{column}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {columns.map((row) => (
                            <tr key={row}>
                                <th scope="row">{row}</th>
                                {columns.map((column) => {
                                    const value = valueOf(row, column);
                                    return (
                                        <td key={column}>
                                            <button
                                                style={cellStyle(value)}
                                                aria-label={`${row} and ${column}: ${describe(value)}`}
                                                onMouseEnter={() => setActive([row, column])}
                                                onFocus={() => setActive([row, column])}
                                                onClick={() => setActive([row, column])}
                                            >
                                                {value === null ? "—" : value.toFixed(2)}
                                            </button>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="heat-legend">
                <span>−1</span>
                <span
                    className="heat-scale"
                    style={{ background: `linear-gradient(to right, rgb(${NEGATIVE}), #ffffff, rgb(${POSITIVE}))` }}
                />
                <span>+1</span>
            </div>
        </>
    );
}

export default CorrelationHeatmap;
