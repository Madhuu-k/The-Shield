import { useState } from "react";
import api from "../services/api";
import Dashboard from "./Dashboard";

function UploadBox() {
    const [file, setFile] = useState(null);
    const [report, setReport] = useState(null);
    const [sessionId, setSessionId] = useState(null);
    console.log(file);

    const handleAnalyze = async () => {
        try {
            console.log("Button clicked");

            const formData = new FormData();
            formData.append("file", file);

            const response = await api.post("/analyze", formData);

            console.log("Response:", response);
            console.log("Data:", response.data);

            setSessionId(response.data.session_id);
            setReport(response.data.report);

        } catch (err) {
            console.error(err);
        }
    }

    const handleRemoveDuplicates = async () => {
        try {
            const response = await api.post("/clean/remove-duplicates", null,
                {
                    params: {
                        session_id: sessionId
                    }
                }
            );
            console.log(response.data);
            console.log("Current session:", sessionId);
            setReport(response.data);
        }
        catch(err){
            console.log(err)
        }
    }

    const handleDownload = () => {
        if(!sessionId){
            alert("Please Analyze the dataset first");
            return;
        }

        const link = document.createElement("a");
        link.href = `http://127.0.0.1:8000/download/${sessionId}`;
        link.download = "cleaned_dataset.csv";

        document.body.appendChild(link);
        link.click();
        document.body.appendChild(link);
    }

    console.log(sessionId);

    return (
        <div>
            <h2>Upload Dataset</h2>
            <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={(e) => setFile(e.target.files[0])}
            />

            <button onClick={handleAnalyze}>
                Analyze
            </button>
            
            <button onClick={handleRemoveDuplicates}>
                Remove Duplicates
            </button>

            <button onClick={handleDownload}>
                Download Cleaned Datase
            </button>

            {report && (
                 <pre>
                    <Dashboard report={report} />
                 </pre>
            )}
        </div>
    )
    
}

export default UploadBox;