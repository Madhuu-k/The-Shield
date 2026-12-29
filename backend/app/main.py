import pandas as pd
from fastapi import FastAPI, UploadFile, File, HTTPException
from app.services.analysis_service import generate_report, analyze_email, analyze_dataset_correlation, analyze_dataset_outliers
from app.services.file_service import read_dataset
from app.services.session_manager import create_session, get_dataframe 
from app.services.cleaning_service import (
    remove_duplicates,
    remove_empty_rows_from_session,
    fill_missing_values_from_session,
    remove_empty_columns_from_session,
    rename_column_in_session,
    standardize_text_in_session,
    undo_cleaning_action,
    convert_datatype_in_session
)

from app.schemas.cleaning import FillMissingRequest, ConvertDatatypeRequest
from app.services.download_service import download_dataset
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "application": "THE SHIELD",
        "version": "1.0.0",
        "status": "running"
    }

@app.post("/analyze")
async def analyze( file: UploadFile = File(...), has_header: bool = True):
    df = await read_dataset(
        file,
        has_header=has_header
    )

    filename = file.filename
    extension = filename.rsplit(".", 1)[-1].lower()

    # Export legacy XLS files as XLSX
    file_format = "xlsx" if extension == "xls" else extension

    session_id = create_session(
        df,
        has_header=has_header,
        file_format=file_format,
        filename=filename.rsplit(".", 1)[0]
    )

    report = generate_report(df)

    return {
        "session_id": session_id,
        "filename": filename,
        "has_header": has_header,
        "report": report
    }
    
    
@app.post("/clean/remove-duplicates")
def clean_duplicates(session_id: str):
    return remove_duplicates(session_id)


@app.post("/clean/remove-empty-rows")
def clean_empty_rows(session_id : str):
    return remove_empty_rows_from_session(session_id)


@app.post("/clean/fill-missing")
def fill_missing(request: FillMissingRequest):
    return fill_missing_values_from_session(
        session_id=request.session_id,
        column=request.column,
        method=request.method,
        custom_value=request.custom_value
    )
    

@app.post("/clean/remove-empty-columns")
def clean_empty_columns(session_id: str):
    return remove_empty_columns_from_session(session_id)

@app.post("/clean/rename-column")
def rename_column(session_id: str, old_name: str, new_name: str):
    return rename_column_in_session(session_id, old_name, new_name)


@app.get("/download/{session_id}")
def download(session_id : str):
    return download_dataset(session_id)

@app.post("/clean/standardize-text")
def standardize_text_endpoint(
    session_id: str,
    column: str,
    operations: list[str]
):
    return standardize_text_in_session(
        session_id,
        column,
        operations
    )
    
    
@app.post("/clean/undo")
def undo_cleaning(session_id: str):
    return undo_cleaning_action(session_id)

@app.post("/clean/convert-datatype")
def convert_datatype_endpoint(request: ConvertDatatypeRequest):

    return convert_datatype_in_session(
        session_id=request.session_id,
        column=request.column,
        target_type=request.target_type
    )
    
@app.get("/analyze/invalid-email/{session_id}")
def analyze_invalid_email(session_id: str, column: str):

    df = get_dataframe(session_id)

    if df is None:
        raise HTTPException(
            status_code=404,
            detail="Dataset session not found."
        )

    try:
        return analyze_email(df, column)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
        
@app.get("/analyze/correlation/{session_id}")
def correlation_analysis(
    session_id: str,
    method: str = "pearson"
):

    df = get_dataframe(session_id)

    if df is None:
        raise HTTPException(
            status_code=404,
            detail="Dataset session not found."
        )

    try:
        return analyze_dataset_correlation(df, method)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
        
@app.get("/analyze/outliers/{session_id}")
def outlier_analysis(session_id: str):

    df = get_dataframe(session_id)

    if df is None:
        raise HTTPException(
            status_code=404,
            detail="Dataset session not found."
        )

    return analyze_dataset_outliers(df)