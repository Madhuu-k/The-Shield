export const formatNumber = (value) => {
    if (value === null || value === undefined) return "—";
    if (typeof value !== "number") {
        // tidy ISO timestamps from datetime columns
        return String(value).replace(/T00:00:00$/, "").replace(/^(\d{4}-\d{2}-\d{2})T/, "$1 ");
    }
    return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
};

export const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

// pandas dtype string -> readable type and chart group
export const describeType = (dtype) => {
    if (/^u?int/i.test(dtype)) return { label: "Integer", group: "Numeric" };
    if (/^float/i.test(dtype)) return { label: "Float", group: "Numeric" };
    if (/^bool/i.test(dtype)) return { label: "Boolean", group: "Boolean" };
    if (/^datetime/i.test(dtype)) return { label: "Datetime", group: "Datetime" };
    if (/^(str|string|object)/i.test(dtype)) return { label: "Text", group: "Text" };
    return { label: dtype, group: "Other" };
};
