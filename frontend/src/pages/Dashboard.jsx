import PageHeader from "../Components/PageHeader";
import UploadBox from "../Components/UploadBox";
import DatasetOverview from "../Components/Dashboard";
import { useDataset } from "../context/datasetContext";

function Dashboard() {
    const { dataset } = useDataset();

    return (
        <>
            <PageHeader title="Dashboard" subtitle="Overview of your uploaded dataset" />
            {dataset ? <DatasetOverview /> : <UploadBox />}
        </>
    );
}

export default Dashboard;
