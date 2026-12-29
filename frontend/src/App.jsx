import { useEffect, useState } from "react";
import Navbar from "./Components/Navbar";
import Sidebar from "./Components/Sidebar";
import Dashboard from "./pages/Dashboard";
import DatasetExplorer from "./pages/DatasetExplorer";
import Cleaning from "./pages/Cleaning";
import Analysis from "./pages/Analysis";
import Reports from "./pages/Reports";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import { useDataset } from "./context/datasetContext";
import "./App.css";

const PAGES = [
    { id: "dashboard", label: "Dashboard", component: Dashboard },
    { id: "dataset", label: "Dataset", component: DatasetExplorer },
    { id: "cleaning", label: "Cleaning", component: Cleaning },
    { id: "analysis", label: "Analysis", component: Analysis },
    { id: "reports", label: "Reports", component: Reports },
];

// these render without the app's navbar and sidebar; an empty hash is the home page
const PUBLIC_PAGES = { "": Landing, "#/": Landing, "#/login": Login };

const pageFromHash = (hash) => PAGES.find((page) => `#/${page.id}` === hash) ?? PAGES[0];

function App(){
    const [hash, setHash] = useState(window.location.hash);

    useEffect(() => {
        const onHashChange = () => {
            setHash(window.location.hash);
            window.scrollTo(0, 0);
        };
        window.addEventListener("hashchange", onHashChange);
        return () => window.removeEventListener("hashchange", onHashChange);
    }, []);

    const PublicPage = PUBLIC_PAGES[hash];
    const page = pageFromHash(hash);
    const Page = page.component;
    const { dataset, clearDataset } = useDataset();

    if (PublicPage) return <PublicPage />;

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
