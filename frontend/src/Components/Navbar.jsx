import { useDataset } from "../context/datasetContext";

function Navbar() {
    const { dataset } = useDataset();

    return (
        <header className="navbar">
            <a className="brand" href="#/dashboard">
                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                    <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                    <path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                </svg>
                <span>THE SHIELD</span>
            </a>
            <div className={dataset ? "status status-live" : "status"}>
                <span className="status-dot" />
                <span className="status-text">{dataset ? dataset.fileName : "No dataset loaded"}</span>
            </div>
        </header>
    );
}

export default Navbar;
