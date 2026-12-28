import { fillMethods, missingColumns, textColumns, typeOf } from "../services/operations";

const TARGETS = ["integer", "float", "string", "boolean", "datetime"];
const CASES = [["", "Keep case"], ["lower", "lowercase"], ["upper", "UPPERCASE"], ["title", "Title Case"]];

function Select({ label, value, options, onChange }) {
    return (
        <label className="field">
            {label}
            <select value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
                <option value="" disabled>Select…</option>
                {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
            </select>
        </label>
    );
}

function OperationForm({ id, values, report, onChange }) {
    if (["duplicates", "emptyRows", "emptyColumns"].includes(id)) return null;

    const set = (patch) => onChange({ ...values, ...patch });
    const all = Object.keys(report.data_types);
    const columns = id === "missing" ? missingColumns(report) : id === "text" ? textColumns(report) : all;

    if (!columns.length) {
        return <p className="muted">{id === "missing" ? "There are no missing values." : "There are no text columns."}</p>;
    }

    const describe = (column) =>
        id === "missing"
            ? `${column} (${report.missing_per_columns[column]} missing)`
            : `${column} (${typeOf(report, column)})`;

    return (
        <div className="fields">
            <Select
                label="Column"
                value={values.column}
                options={columns.map((column) => [column, describe(column)])}
                // other choices depend on the column, so start them over
                onChange={(column) => onChange({ column })}
            />
            {id === "missing" && values.column && (
                <Select
                    label="Method"
                    value={values.method}
                    options={fillMethods(report, values.column).map((m) => [m, m === "custom" ? "Custom value" : m[0].toUpperCase() + m.slice(1)])}
                    onChange={(method) => set({ method })}
                />
            )}
            {id === "missing" && values.method === "custom" && (
                <label className="field">
                    Value
                    <input value={values.custom ?? ""} onChange={(e) => set({ custom: e.target.value })} />
                </label>
            )}
            {id === "rename" && (
                <label className="field">
                    New name
                    <input value={values.newName ?? ""} onChange={(e) => set({ newName: e.target.value })} />
                </label>
            )}
            {id === "text" && (
                <>
                    <label className="checkbox">
                        <input type="checkbox" checked={!!values.trim} onChange={(e) => set({ trim: e.target.checked })} />
                        Trim ends
                    </label>
                    <label className="checkbox">
                        <input type="checkbox" checked={!!values.spaces} onChange={(e) => set({ spaces: e.target.checked })} />
                        Collapse extra spaces
                    </label>
                    <label className="field">
                        Letter case
                        <select value={values.case ?? ""} onChange={(e) => set({ case: e.target.value })}>
                            {CASES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                        </select>
                    </label>
                </>
            )}
            {id === "convert" && values.column && (
                <Select
                    label="Target type"
                    value={values.target}
                    options={TARGETS.filter((t) => t !== typeOf(report, values.column).toLowerCase()).map((t) => [t, t])}
                    onChange={(target) => set({ target })}
                />
            )}
        </div>
    );
}

export default OperationForm;
