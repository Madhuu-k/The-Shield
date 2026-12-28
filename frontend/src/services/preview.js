import api from "./api";

// Parses CSV as written by pandas: quoted fields, doubled quotes, newlines inside quotes
function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = "";
    let quoted = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (quoted) {
            if (char !== '"') field += char;
            else if (text[i + 1] === '"') { field += '"'; i++; }
            else quoted = false;
        } else if (char === '"') {
            quoted = true;
        } else if (char === ",") {
            row.push(field);
            field = "";
        } else if (char === "\n") {
            row.push(field);
            rows.push(row);
            row = [];
            field = "";
        } else if (char !== "\r") {
            field += char;
        }
    }
    if (field || row.length) rows.push([...row, field]);
    return rows;
}

// The backend has no preview endpoint, so the current data is read from /download
export async function fetchPreview({ sessionId, hasHeader, report }) {
    const { data: blob } = await api.get(`/download/${sessionId}`, { responseType: "blob" });

    let table;
    if (blob.type.startsWith("text/csv")) {
        table = parseCsv(await blob.text());
    } else {
        const { readSheet } = await import("read-excel-file/browser");
        table = await readSheet(blob, { trim: false }); // keep spaces visible
    }

    // Object.keys reorders number-like names, so prefer the file's own header row
    const names = Object.keys(report.data_types);
    const columns = hasHeader && table.length ? table[0].map(String) : names;
    const body = hasHeader ? table.slice(1) : table;

    // the Excel reader drops empty rows at the end, so pad back to the real row count
    const rows = Array.from({ length: report.rows }, (_, index) => body[index] ?? []);

    return { columns, rows };
}
