import { useDataset } from "../context/datasetContext";
import { formatBytes, formatNumber } from "../utils";
import ChartCard from "./ChartCard";
import MissingChart from "./MissingChart";
import Overview from "./Overview";
import StatCard from "./StatCard";
import StatisticsTable from "./StatisticsTable";
import TypeChart from "./TypeChart";

function Dashboard(){
    const { dataset, clearDataset } = useDataset();
    const { report } = dataset;

    const handleNewDataset = () => {
        if (dataset.history.length && !window.confirm("Load another dataset? Cleaning changes you have not downloaded will be lost.")) {
            return;
        }
        clearDataset();
    };

    return(
        <>
            <div className="toolbar">
                <button className="btn" onClick={handleNewDataset}>Load another dataset</button>
            </div>
            <div className="stat-grid">
                <StatCard title="Total Rows" value={formatNumber(report.rows)} />
                <StatCard title="Columns" value={formatNumber(report.columns)} />
                <StatCard title="Missing Values" value={formatNumber(report.total_missing)} />
                <StatCard title="Duplicates" value={formatNumber(report.duplicate_rows)} />
                <StatCard title="File Size" value={formatBytes(dataset.fileSize)} />
            </div>
            <div className="split">
                <ChartCard title="Missing Values Distribution">
                    <MissingChart missing={report.missing_per_columns} rows={report.rows} />
                </ChartCard>
                <ChartCard title="Data Type Distribution">
                    <TypeChart dataTypes={report.data_types} />
                </ChartCard>
            </div>
            <Overview dataset={dataset} />
            <StatisticsTable report={report} />
        </>
    );
}

export default Dashboard;
