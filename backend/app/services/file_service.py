import pandas as pd
from io import BytesIO
from fastapi import HTTPException, UploadFile


async def read_dataset(file: UploadFile):
    filename = file.filename.lower()
    if filename.endswith(".csv"):
        return pd.read_csv(file.file)

    elif filename.endswith(".xlsx"):
        contents = await file.read()
        return pd.read_excel(BytesIO(contents))

    elif filename.endswith(".xls"):
        contents = await file.read()
        return pd.read_excel(BytesIO(contents))
    
    else:
        return HTTPException(
            status_code=400,
            detail="Unsupported file type"
        )    