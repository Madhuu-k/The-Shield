import PageHeader from "../Components/PageHeader";
import UploadBox from "../Components/UploadBox";
import DatasetOverview from "../Components/Dashboard";
import { useDataset } from "../context/datasetContext";

function Dashboard() {
    const { dataset, clearDataset } = useDataset();

    const handleNewDataset = () => {
        if (dataset?.history.length && !window.confirm("Load another dataset? Cleaning changes you have not downloaded will be lost.")) {
            return;
        }
        clearDataset();
    };

    return (
        <>
            <PageHeader title="Dashboard" subtitle="Overview of your uploaded dataset">
                {dataset && (
                    <button className="btn" onClick={handleNewDataset}>Load another dataset</button>
                )}
            </PageHeader>
            {dataset ? <DatasetOverview /> : <UploadBox />}
        </>
    );
}

export default Dashboard;