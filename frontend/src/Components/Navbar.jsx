import { useDataset } from "../context/datasetContext";

function Navbar() {
    const { dataset } = useDataset();

    return (
        <header className="navbar">
            <a className="brand" href="#/">
                <img src="/logo.png" alt="" width="36" height="36" />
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
