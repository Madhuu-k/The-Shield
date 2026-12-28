from dbm import error

from fastapi import HTTPException
from fastapi.encoders import jsonable_encoder
import pandas as pd

from app.services.session_manager import get_dataframe, update_dataframe, undo_last_action
from app.cleaners.duplicates import remove_duplicates as duplicate_cleaner
from app.cleaners.empty_rows import remove_empty_rows
from app.cleaners.empty_columns import remove_empty_columns
from app.cleaners.convert_datatype import convert_datatype
from app.cleaners.standardize_text import standardize_text
from app.cleaners.missing import fill_missing_values as missing_cleaner
from app.cleaners.rename_columns import rename_column
from app.services.analysis_service import generate_report


def throw_exception():
    raise HTTPException(
        status_code=404,
        detail="Session not found"
    )


# Calls remove_duplicates function from the duplicates cleaner module and updates the DataFrame in the session manager.
# Used to remove duplicate values from the DataFrame associated with the given session ID.

def remove_duplicates(session_id):
    df = get_dataframe(session_id)

    if df is None:
        throw_exception()

    cleaned_df = duplicate_cleaner(df)

    update_dataframe(session_id, cleaned_df)

    return generate_report(cleaned_df)


# Removes empty rows from the DataFrame associated with the given session ID and updates the session manager.
def remove_empty_rows_from_session(session_id):
    df = get_dataframe(session_id)

    if df is None:
        throw_exception()

    cleaned_df = remove_empty_rows(df)

    update_dataframe(session_id, cleaned_df)

    return generate_report(cleaned_df)


# Removes empty columns from the DataFrame associated with the given session ID and updates the session manager.
def remove_empty_columns_from_session(session_id):
    df = get_dataframe(session_id)

    if df is None:
        throw_exception()

    cleaned_df = remove_empty_columns(df)

    update_dataframe(session_id, cleaned_df)

    return generate_report(cleaned_df)

def fill_missing_values_from_session(
    session_id,
    column,
    method,
    custom_value=None
):
    df = get_dataframe(session_id)

    if df is None:
        throw_exception()

    try:
        filled_df = missing_cleaner(
            df,
            column,
            method,
            custom_value
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    update_dataframe(session_id, filled_df)

    return generate_report(filled_df)


# Rename columns in the DataFrame associated with S.ID
def rename_column_in_session(session_id, old_name, new_name):
    
    df = get_dataframe(session_id)

    if df is None:
        throw_exception()

    try:
        cleaned_df = rename_column(df, old_name, new_name)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    update_dataframe(session_id, cleaned_df)

    return generate_report(cleaned_df)

# Standardizes text values in a selected DataFrame column
def standardize_text_in_session(session_id, column, operations):

    df = get_dataframe(session_id)

    if df is None:
        throw_exception()

    try:
        cleaned_df = standardize_text(
            df,
            column,
            operations
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    update_dataframe(session_id, cleaned_df)

    return generate_report(cleaned_df)

def undo_cleaning_action(session_id):
    
    print("UNDO: Started")

    df = undo_last_action(session_id)

    print("UNDO: Restored DataFrame:", type(df))

    if df is None:
        if get_dataframe(session_id) is None:
            throw_exception()

        raise HTTPException(
            status_code=400,
            detail="No previous cleaning action available to undo."
        )

    report = generate_report(df)

    from fastapi.encoders import jsonable_encoder

    try:
        encoded_report = jsonable_encoder(report)
        print("JSON SERIALIZATION SUCCESSFUL")
    except Exception as error:
        print("JSON SERIALIZATION FAILED:", repr(error))
        print("REPORT:", repr(report))
        raise

    return encoded_report

# Converts the datatype of a selected column
def convert_datatype_in_session(session_id, column, target_type):

    df = get_dataframe(session_id)

    if df is None:
        throw_exception()

    try:
        converted_df = convert_datatype(
            df,
            column,
            target_type
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    update_dataframe(session_id, converted_df)

    return generate_report(converted_df)