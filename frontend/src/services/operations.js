import api from "./api";
import { describeType } from "../utils";

export const OPERATIONS = [
    { id: "missing", title: "Missing Values", hint: (r) => `${r.total_missing} missing` },
    { id: "duplicates", title: "Remove Duplicates", hint: (r) => `${r.duplicate_rows} duplicate rows` },
    { id: "emptyRows", title: "Empty Rows", hint: () => "Rows with no values" },
    { id: "rename", title: "Rename Columns", hint: (r) => `${r.columns} columns` },
    { id: "text", title: "Standardize Text", hint: (r) => `${textColumns(r).length} text columns` },
    { id: "convert", title: "Convert Types", hint: () => "Change a datatype" },
    { id: "emptyColumns", title: "Remove Empty Columns", hint: (r) => `${emptyColumns(r).length} empty` },
];

export const typeOf = (report, column) => describeType(report.data_types[column]).label;

export const textColumns = (report) =>
    Object.keys(report.data_types).filter((column) => typeOf(report, column) === "Text");

export const missingColumns = (report) =>
    Object.keys(report.data_types).filter((column) => report.missing_per_columns[column] > 0);

export const emptyColumns = (report) =>
    missingColumns(report).filter((column) => report.missing_per_columns[column] === report.rows);

export const fillMethods = (report, column) => {
    if (report.missing_per_columns[column] === report.rows) return ["custom"];
    const numeric = ["Integer", "Float"].includes(typeOf(report, column));
    return numeric ? ["mean", "median", "mode", "custom"] : ["mode", "custom"];
};

const byQuery = (path, params) => (sessionId) =>
    api.post(path, null, { params: { session_id: sessionId, ...params } });

// Returns { blocked } or { summary, label, warnings, rename?, send(sessionId) }
export function buildOperation(id, values, dataset) {
    const { report, hasHeader } = dataset;
    const columns = Object.keys(report.data_types);
    const plan = (label, send, extra = {}) => ({ label, send, warnings: [], summary: `${label}.`, ...extra });

    if (id === "duplicates") {
        if (!report.duplicate_rows) return { blocked: "There are no duplicate rows." };
        return plan(`Remove ${report.duplicate_rows} duplicate ${report.duplicate_rows === 1 ? "row" : "rows"}`, byQuery("/clean/remove-duplicates"));
    }

    if (id === "emptyRows") {
        return plan("Remove completely empty rows", byQuery("/clean/remove-empty-rows"));
    }

    if (id === "emptyColumns") {
        const empty = emptyColumns(report);
        if (!empty.length) return { blocked: "There are no empty columns." };
        // the backend returns a 500 error if no columns would be left
        if (empty.length === columns.length) return { blocked: "Every column is empty, so none can be removed." };
        return plan(`Remove empty columns: ${empty.join(", ")}`, byQuery("/clean/remove-empty-columns"));
    }

    const { column } = values;
    if (!column) return { blocked: "Choose a column." };

    if (id === "missing") {
        const { method, custom = "" } = values;
        if (!method) return { blocked: "Choose a method." };
        const type = typeOf(report, column);
        const warnings = [];
        let customValue = null;

        if (method === "custom") {
            if (!custom.trim()) return { blocked: "Enter a custom value." };
            customValue = custom;
            const numeric = ["Integer", "Float"].includes(type);
            // send real numbers, or the backend turns the column into text
            if (numeric && Number.isFinite(Number(custom))) customValue = Number(custom);
            else if (numeric) warnings.push(`"${custom}" is not a number. "${column}" will become a text column.`);
            if (type === "Datetime") warnings.push(`"${column}" will no longer be a datetime column until you convert it again.`);
        }

        return plan(
            `Fill missing values in ${column} with ${method === "custom" ? `"${custom}"` : `the ${method}`}`,
            (sessionId) => api.post("/clean/fill-missing", {
                session_id: sessionId, column, method, custom_value: customValue,
            }),
            { warnings },
        );
    }

    if (id === "rename") {
        const name = (values.newName ?? "").trim();
        if (!name) return { blocked: "Enter a new name." };
        if (columns.includes(name)) return { blocked: `A column named "${name}" already exists.` };
        const warnings = [];
        if (!hasHeader) {
            if (/^\d+$/.test(name)) return { blocked: "Use a name that is not only digits." };
            warnings.push("This file was uploaded without a header row, so column names are not written to the download.");
        }
        return plan(
            `Rename ${column} to ${name}`,
            byQuery("/clean/rename-column", { old_name: column, new_name: name }),
            { warnings, rename: [column, name] },
        );
    }

    if (id === "text") {
        const operations = [
            values.trim && "trim",
            values.spaces && "remove_extra_spaces",
            values.case,
        ].filter(Boolean);
        if (!operations.length) return { blocked: "Choose at least one change." };
        const warnings = report.data_types[column] === "object"
            ? [`"${column}" may hold non-text values. The backend blanks them when standardizing; you can Undo.`]
            : [];
        return plan(
            `Standardize text in ${column} (${operations.join(", ").replaceAll("_", " ")})`,
            // the request body is a bare array
            (sessionId) => api.post("/clean/standardize-text", operations, {
                params: { session_id: sessionId, column },
            }),
            { warnings },
        );
    }

    const { target } = values;
    if (!target) return { blocked: "Choose a target type." };
    const source = typeOf(report, column);
    const warnings = [];
    // missing dates would silently become huge negative numbers
    if (source === "Datetime" && ["integer", "float"].includes(target)) {
        return { blocked: "Converting dates to numbers can corrupt missing values, so it is disabled." };
    }
    if (["Integer", "Float"].includes(source) && target === "datetime") {
        warnings.push("Numbers are read as nanoseconds since 1970, which is rarely what you want.");
    }
    return plan(
        `Convert ${column} to ${target}`,
        (sessionId) => api.post("/clean/convert-datatype", { session_id: sessionId, column, target_type: target }),
        { warnings },
    );
}

export function describeChange(before, after) {
    const changes = [
        ["rows", before.rows, after.rows],
        ["columns", before.columns, after.columns],
        ["missing values", before.total_missing, after.total_missing],
        ["duplicate rows", before.duplicate_rows, after.duplicate_rows],
    ]
        .filter(([, from, to]) => from !== to)
        .map(([name, from, to]) => `${name} ${from} → ${to}`);

    return changes.length ? `Changed: ${changes.join(", ")}.` : "Row, column, missing and duplicate counts are unchanged.";
}
