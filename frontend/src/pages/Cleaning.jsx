import { useState } from "react";
import OperationForm from "../Components/OperationForm";
import PageHeader from "../Components/PageHeader";
import UploadBox from "../Components/UploadBox";
import { useDataset } from "../context/datasetContext";
import api, { getErrorMessage } from "../services/api";
import { OPERATIONS, buildOperation, describeChange } from "../services/operations";

function Workspace() {
    const { dataset, busy, setBusy, applyOperation, applyUndo } = useDataset();
    const [active, setActive] = useState(null);
    const [values, setValues] = useState({});
    const [pending, setPending] = useState(null);
    const [message, setMessage] = useState(null);
    const { report, sessionId, history, undoDepth, expired } = dataset;

    const operation = OPERATIONS.find((item) => item.id === active);
    const plan = active ? buildOperation(active, values, dataset) : null;
    const locked = busy || expired;

    const choose = (id) => {
        setActive(id);
        setValues({});
        setPending(null);
        setMessage(null);
    };

    const change = (next) => {
        setValues(next);
        setPending(null);
    };

    const run = async (task) => {
        setBusy(true);
        setMessage(null);
        try {
            await task();
        } catch (error) {
            const unconfirmed = !error.response || error.response.status >= 500;
            setMessage({
                error: true,
                text: unconfirmed
                    ? "The server did not confirm this operation. Check the Dataset page before retrying."
                    : getErrorMessage(error),
            });
        } finally {
            setBusy(false);
        }
    };

    const confirm = () => run(async () => {
        const { send, label, rename } = pending;
        const { data } = await send(sessionId);
        applyOperation(sessionId, data, { label, rename });
        const blanked = active === "text" && data.total_missing > report.total_missing;
        setMessage({
            error: blanked,
            text: blanked
                ? `${data.total_missing - report.total_missing} non-text values were blanked. Use Undo to restore them.`
                : `Done: ${label}. ${describeChange(report, data)}`,
        });
        setPending(null);
        setValues({});
    });

    const undo = () => run(async () => {
        const { data } = await api.post("/clean/undo", null, { params: { session_id: sessionId } });
        applyUndo(sessionId, data);
        setPending(null);
        setValues({});
        setMessage({ text: `Undone: ${history.at(-1).label}. ${describeChange(report, data)}` });
    });

    return (
        <>
            <div className="op-grid">
                {OPERATIONS.map((item) => (
                    <button
                        key={item.id}
                        className={item.id === active ? "panel op-card active" : "panel op-card"}
                        aria-pressed={item.id === active}
                        disabled={busy}
                        onClick={() => choose(item.id)}
                    >
                        <strong>{item.title}</strong>
                        <small>{item.hint(report)}</small>
                        <span>Configure →</span>
                    </button>
                ))}
            </div>

            <div className="undo-row">
                <button className="btn" onClick={undo} disabled={locked || !undoDepth}>Undo Last Action</button>
                <span className="muted">{undoDepth ? `Last: ${history.at(-1).label}` : "Nothing to undo"}</span>
            </div>

            {message && (
                <p className={message.error ? "panel notice notice-error" : "panel notice"} role="status">
                    {message.text}
                </p>
            )}

            <section className="panel">
                <h2>{operation ? operation.title : "Operation Configuration"}</h2>
                {!operation && <p className="muted">Select an operation above. Nothing changes until you confirm it.</p>}
                {operation && (
                    <>
                        <OperationForm id={active} values={values} report={report} onChange={change} />
                        {pending ? (
                            <div className="confirm">
                                <p>{pending.summary}</p>
                                {pending.warnings.map((warning) => <p key={warning} className="error">{warning}</p>)}
                                <div className="actions">
                                    <button className="btn btn-primary" onClick={confirm} disabled={locked}>
                                        {busy ? "Applying…" : "Confirm"}
                                    </button>
                                    <button className="btn" onClick={() => setPending(null)} disabled={busy}>Cancel</button>
                                </div>
                            </div>
                        ) : (
                            <div className="actions">
                                <button className="btn btn-primary" onClick={() => setPending(plan)} disabled={locked || !!plan.blocked}>
                                    Apply Cleaning
                                </button>
                                {plan.blocked && <span className="muted">{plan.blocked}</span>}
                            </div>
                        )}
                    </>
                )}
            </section>
        </>
    );
}

function Cleaning() {
    const { dataset } = useDataset();

    return (
        <>
            <PageHeader title="Data Cleaning" subtitle="Select an operation" />
            {dataset ? <Workspace key={dataset.sessionId} /> : <UploadBox />}
        </>
    );
}

export default Cleaning;
