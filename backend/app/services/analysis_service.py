import pandas as pd
import numpy as np

from app.analyzers.datatype import get_data_types, get_colons, get_rows
from app.analyzers.invalid_email import analyze_email_column    
from app.analyzers.duplicates import duplicated_records, duplicated_rows
from app.analyzers.missing_values import missing_per_column, total_missing
from app.analyzers.statistics import get_statistics
from app.analyzers.outliers import analyze_outliers
from app.analyzers.correlation import analyze_correlation

def sanitize_data(data):
    
    if isinstance(data, dict):
        return {
            str(key): sanitize_data(value)
            for key, value in data.items()
        }

    if isinstance(data, (list, tuple)):
        return [sanitize_data(value) for value in data]

    if isinstance(data, np.ndarray):
        return sanitize_data(data.tolist())

    if isinstance(data, np.generic):
        return sanitize_data(data.item())

    if isinstance(data, pd.DataFrame):
        return sanitize_data(data.to_dict())

    if isinstance(data, pd.Series):
        return sanitize_data(data.to_dict())

    if pd.isna(data):
        return None

    return data


def generate_report(df: pd.DataFrame):
    report = {
        "rows": get_rows(df),
        "columns": get_colons(df),
        "data_types": get_data_types(df),

        "missing_per_columns": missing_per_column(df),
        "total_missing": total_missing(df),

        "duplicate_rows": duplicated_rows(df),
        "duplicate_records": duplicated_records(df),

        "statistics": get_statistics(df)
    }

    return sanitize_data(report)

def analyze_email(df: pd.DataFrame, column: str):
    result = analyze_email_column(df, column)
    return sanitize_data(result)


def analyze_dataset_correlation(df: pd.DataFrame, method: str = "pearson"):
    result = analyze_correlation(df, method)
    return sanitize_data(result)


def analyze_dataset_outliers(df: pd.DataFrame):
    result = analyze_outliers(df)
    return sanitize_data(result)