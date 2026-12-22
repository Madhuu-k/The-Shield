from io import StringIO
from fastapi import HTTPException
from fastapi.responses import StreamingResponse

from app.services.session_manager import get_dataframe

def download_dataset(session_id : str):
    df = get_dataframe(session_id)
    
    if df is None:
        raise HTTPException(
            status_code=400,
            detail="Session not found"
        )
        
    output = StringIO()
    df.to_csv(output, index=False)
    output.seek(0)
    
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=cleaned_dataset.csv"
        }
    )