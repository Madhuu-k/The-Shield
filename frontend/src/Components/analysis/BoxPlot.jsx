import { useState } from "react";
import { formatNumber } from "../../utils";

const MAX_POINTS = 500;

// stats: one column's IQR result, summary: that column's entry in report.statistics
function BoxPlot({ name, stats, summary }) {
    const [zoom, setZoom] = useState(false);
    const { q1, q3, lower_bound: low, upper_bound: high, outlier_rows: outliers } = stats;
    const median = summary?.["50%"] ?? null;
    const min = summary?.min ?? Math.min(q1, ...outliers.map((o) => o.value));
    const max = summary?.max ?? Math.max(q3, ...outliers.map((o) => o.value));

    // the API does not give the furthest non-outlier value, so whiskers stop at the fence
    const whiskerLow = Math.max(min, low);
    const whiskerHigh = Math.min(max, high);

    // far outliers can squash the box, so zooming fits the axis to the whiskers
    const start = zoom ? whiskerLow : min;
    const end = zoom ? whiskerHigh : max;
    const span = end - start || 1;
    const x = (value) => `${3 + ((value - start) / span) * 94}%`;
    const width = `${((q3 - q1) / span) * 94}%`;
    const distinct = [...new Set(outliers.map((o) => o.value))];
    const points = distinct.filter((value) => value >= start && value <= end).slice(0, MAX_POINTS);

    return (
        <figure className="boxplot">
            {outliers.length > 0 && (
                <label className="checkbox">
                    <input type="checkbox" checked={zoom} onChange={(e) => setZoom(e.target.checked)} />
                    Zoom to the box (hides outliers outside the whiskers)
                </label>
            )}
            <svg
                width="100%"
                height="120"
                role="img"
                aria-label={`Box plot of ${name}: Q1 ${formatNumber(q1)}, median ${formatNumber(median)}, Q3 ${formatNumber(q3)}, ${stats.outlier_count} outliers`}
            >
                <line className="whisker" x1={x(whiskerLow)} x2={x(q1)} y1="60" y2="60" />
                <line className="whisker" x1={x(q3)} x2={x(whiskerHigh)} y1="60" y2="60" />
                <line className="whisker" x1={x(whiskerLow)} x2={x(whiskerLow)} y1="44" y2="76" />
                <line className="whisker" x1={x(whiskerHigh)} x2={x(whiskerHigh)} y1="44" y2="76" />
                <rect className="box" x={x(q1)} width={width} y="30" height="60">
                    <title>{`Q1 ${formatNumber(q1)} to Q3 ${formatNumber(q3)}`}</title>
                </rect>
                {median !== null && (
                    <line className="median" x1={x(median)} x2={x(median)} y1="30" y2="90">
                        <title>{`Median ${formatNumber(median)}`}</title>
                    </line>
                )}
                {points.map((value) => (
                    <circle key={value} className="outlier" cx={x(value)} cy="60" r="4">
                        <title>{`Outlier ${formatNumber(value)}`}</title>
                    </circle>
                ))}
            </svg>
            <div className="axis"><span>{formatNumber(start)}</span><span>{formatNumber(end)}</span></div>
            <figcaption>
                Box: Q1 to Q3. Line in box: median. Whiskers: data range, cut off at the 1.5 × IQR bounds. Circles: outliers.
                {distinct.length > MAX_POINTS && ` Only the first ${MAX_POINTS} distinct outlier values are drawn.`}
            </figcaption>
        </figure>
    );
}

export default BoxPlot;
