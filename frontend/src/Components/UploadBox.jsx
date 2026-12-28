import { useRef, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import { useDataset } from "../context/datasetContext";

const ACCEPTED = /\.(csv|xlsx|xls)$/i;

function UploadBox() {
    const { loadDataset } = useDataset();
    const [hasHeader, setHasHeader] = useState(true);
    const [dragging, setDragging] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const inputRef = useRef(null);

    const analyze = async (file) => {
        if (!file || busy) return;
        if (!ACCEPTED.test(file.name)) {
            setError("Unsupported file type. Choose a CSV, XLS or XLSX file.");
            return;
        }

        setBusy(true);
        setError("");
        try {
            const formData = new FormData();
            formData.append("file", file);
            const response = await api.post("/analyze", formData, {
                params: { has_header: hasHeader },
            });
            loadDataset(response.data, file);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section className="panel">
            <h2>Upload Dataset</h2>
            <div
                className={dragging ? "dropzone dragging" : "dropzone"}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    analyze(e.dataTransfer.files[0]);
                }}
            >
                <p>{busy ? "Analyzing…" : "Drag & drop a file here"}</p>
                <button className="btn btn-primary" disabled={busy} onClick={() => inputRef.current.click()}>
                    Browse Files
                </button>
                <small>CSV, XLS or XLSX</small>
                <input
                    ref={inputRef}
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    hidden
                    onChange={(e) => {
                        analyze(e.target.files[0]);
                        e.target.value = "";
                    }}
                />
            </div>
            <label className="checkbox">
                <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} />
                First row contains column names
            </label>
            {error && <p className="error" role="alert">{error}</p>}
        </section>
    );
}

export default UploadBox;
