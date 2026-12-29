import { useState } from "react";
import CorrelationAnalysis from "../Components/analysis/CorrelationAnalysis";
import EmailAnalysis from "../Components/analysis/EmailAnalysis";
import OutlierAnalysis from "../Components/analysis/OutlierAnalysis";
import PageHeader from "../Components/PageHeader";
import UploadBox from "../Components/UploadBox";
import { useDataset } from "../context/datasetContext";

const TABS = [
    { id: "email", label: "Invalid Emails", component: EmailAnalysis },
    { id: "correlation", label: "Correlation", component: CorrelationAnalysis },
    { id: "outliers", label: "Outliers", component: OutlierAnalysis },
];

function Analysis() {
    const { dataset } = useDataset();
    const [tab, setTab] = useState(TABS[0].id);
    const View = TABS.find((item) => item.id === tab).component;

    return (
        <>
            <PageHeader title="Analysis" subtitle="Read-only checks on the current dataset" />
            {!dataset && <UploadBox />}
            {dataset && (
                <>
                    <div className="tabs">
                        {TABS.map((item) => (
                            <button
                                key={item.id}
                                className={item.id === tab ? "btn btn-primary" : "btn"}
                                aria-pressed={item.id === tab}
                                onClick={() => setTab(item.id)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                    {/* an expired session is explained by the banner in App */}
                    {!dataset.expired && (
                        <View key={dataset.sessionId} sessionId={dataset.sessionId} report={dataset.report} />
                    )}
                </>
            )}
        </>
    );
}

export default Analysis;
