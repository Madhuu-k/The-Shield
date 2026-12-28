export const isMissing = (value) => value === null || value === undefined || value === "";

export const formatCell = (value) => {
    if (value instanceof Date) {
        return value.toISOString().replace("T00:00:00.000Z", "").replace("T", " ").replace(/(\.000)?Z$/, "");
    }
    return String(value);
};

function DataTable({ columns, types, rows, offset, selected, onSelect }) {
    return (
        <div className="table-scroll preview">
            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        {columns.map((column, index) => (
                            <th key={column} className={index === selected ? "selected" : undefined}>
                                <button onClick={() => onSelect(index)} aria-pressed={index === selected}>
                                    {column}
                                    <small>{types[index]}</small>
                                </button>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, rowIndex) => (
                        <tr key={offset + rowIndex}>
                            <td className="row-number">{offset + rowIndex + 1}</td>
                            {columns.map((column, index) => (
                                <td key={column} className={index === selected ? "selected" : undefined}>
                                    {isMissing(row[index])
                                        ? <span className="null">NULL</span>
                                        : formatCell(row[index])}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default DataTable;
