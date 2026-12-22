import StatCard from "./StatCard";

function Dashboard({ report }){
    return(
        <>
            <StatCard title="Rows" value={report.rows} />
            <StatCard title="Columns" value={report.columns} />
            <StatCard title="Missing Values" value={report.total_missing} />    
            <StatCard title="Duplicate Rows" value={report.duplicate_rows} />
        </>
    );
}

export default Dashboard;