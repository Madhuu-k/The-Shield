import { useEffect, useState } from "react";
import Navbar from "./Components/Navbar";
import Sidebar from "./Components/Sidebar";
import Dashboard from "./pages/Dashboard";
import DatasetExplorer from "./pages/DatasetExplorer";
import Cleaning from "./pages/Cleaning";
import Analysis from "./pages/Analysis";
import Reports from "./pages/Reports";
import { useDataset } from "./context/datasetContext";
import "./App.css";

const PAGES = [
    { id: "dashboard", label: "Dashboard", component: Dashboard },
    { id: "dataset", label: "Dataset", component: DatasetExplorer },
    { id: "cleaning", label: "Cleaning", component: Cleaning },
    { id: "analysis", label: "Analysis", component: Analysis },
    { id: "reports", label: "Reports", component: Reports },
];

const pageFromHash = () =>
    PAGES.find((page) => `#/${page.id}` === window.location.hash) ?? PAGES[0];

function App(){
    const [page, setPage] = useState(pageFromHash);

    useEffect(() => {
        const onHashChange = () => setPage(pageFromHash());
        window.addEventListener("hashchange", onHashChange);
        return () => window.removeEventListener("hashchange", onHashChange);
    }, []);

    const Page = page.component;
    const { dataset, clearDataset } = useDataset();

    return(
        <div className="app">
            <Navbar />
            <Sidebar pages={PAGES} activeId={page.id} />
            <main className="content">
                {dataset?.expired && (
                    <div className="panel banner" role="alert">
                        <span>This session has expired on the server. Upload the file again to continue.</span>
                        <button className="btn" onClick={clearDataset}>Upload again</button>
                    </div>
                )}
                <Page />
            </main>
        </div>
    );
}

export default App;
