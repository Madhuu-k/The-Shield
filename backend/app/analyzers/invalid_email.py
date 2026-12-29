import pandas as pd
import re


EMAIL_PATTERN = re.compile(
    r"^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@"
    r"[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?"
    r"(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$"
)


def analyze_email_column(df: pd.DataFrame, column: str):

    if column not in df.columns:
        raise ValueError(f"Column '{column}' does not exist.")

    values = df[column]

    valid_count = 0
    invalid_count = 0
    missing_count = 0

    invalid_rows = []

    for index, value in values.items():

        if pd.isna(value):
            missing_count += 1
            continue

        email = str(value).strip()

        if EMAIL_PATTERN.fullmatch(email):
            valid_count += 1

        else:
            invalid_count += 1

            invalid_rows.append({
                "row": int(index),
                "value": email
            })

    total_values = valid_count + invalid_count

    valid_percentage = (
        round((valid_count / total_values) * 100, 2)
        if total_values > 0 else 0
    )

    invalid_percentage = (
        round((invalid_count / total_values) * 100, 2)
        if total_values > 0 else 0
    )

    return {
        "column": column,
        "total_values": total_values,
        "valid_count": valid_count,
        "invalid_count": invalid_count,
        "missing_count": missing_count,
        "valid_percentage": valid_percentage,
        "invalid_percentage": invalid_percentage,
        "invalid_rows": invalid_rows
    }