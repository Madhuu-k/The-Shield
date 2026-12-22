import pandas as pd
import numpy as np

from app.analyzers.datatype import get_data_types, get_colons, get_rows
from app.analyzers.duplicates import duplicated_records, duplicated_rows
from app.analyzers.missing_values import missing_per_column, total_missing
from app.analyzers.statistics import get_statistics


def sanitize_data(data):
    if isinstance(data, dict):
        return {
            str(key): sanitize_data(value)
            for key, value in data.items()
        }

    if isinstance(data, (list, tuple)):
        return [sanitize_data(value) for value in data]

    if isinstance(data, (float, np.floating)):
        return float(data) if np.isfinite(data) else None

    if isinstance(data, np.integer):
        return int(data)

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