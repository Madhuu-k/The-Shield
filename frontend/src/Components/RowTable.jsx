import { useState } from "react";
import { formatNumber } from "../../utils";

const PAGE_SIZE = 50;

// records: [{ row, value }] where row is the zero-based row of the uploaded file
function RowTable({ records, valueLabel }) {
    const [page, setPage] = useState(0);
    const lastPage = Math.max(0, Math.ceil(records.length / PAGE_SIZE) - 1);
    const current = Math.min(page, lastPage);
    const offset = current * PAGE_SIZE;

    return (
        <>
            <div className="table-scroll">
                <table>
                    <thead>
                        <tr><th>Row in uploaded file</th><th>{valueLabel}</th></tr>
                    </thead>
                    <tbody>
                        {records.slice(offset, offset + PAGE_SIZE).map(({ row, value }) => (
                            <tr key={row}>
                                <td>{row + 1}</td>
                                <td className="record-value">{typeof value === "number" ? formatNumber(value) : value || "(blank)"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {records.length > PAGE_SIZE && (
                <div className="pager">
                    <span>{formatNumber(offset + 1)}–{formatNumber(Math.min(offset + PAGE_SIZE, records.length))} of {formatNumber(records.length)}</span>
                    <button className="btn" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
                    <button className="btn" disabled={current === lastPage} onClick={() => setPage(current + 1)}>Next</button>
                </div>
            )}
        </>
    );
}

export default RowTable;
