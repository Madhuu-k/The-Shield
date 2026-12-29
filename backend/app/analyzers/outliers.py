import pandas as pd


def analyze_outliers(df: pd.DataFrame):

    numeric_df = df.select_dtypes(include="number")

    results = {}

    for column in numeric_df.columns:

        values = numeric_df[column].dropna()

        if len(values) < 4:
            continue

        q1 = values.quantile(0.25)
        q3 = values.quantile(0.75)

        iqr = q3 - q1

        lower_bound = q1 - (1.5 * iqr)
        upper_bound = q3 + (1.5 * iqr)

        outlier_mask = (
            (numeric_df[column] < lower_bound) |
            (numeric_df[column] > upper_bound)
        )

        outlier_rows = []

        for index, value in numeric_df[column][outlier_mask].items():

            outlier_rows.append({
                "row": int(index),
                "value": float(value)
            })

        total_values = len(values)
        outlier_count = len(outlier_rows)

        outlier_percentage = (
            round((outlier_count / total_values) * 100, 2)
            if total_values else 0
        )

        results[str(column)] = {
            "total_values": total_values,
            "q1": float(q1),
            "q3": float(q3),
            "iqr": float(iqr),
            "lower_bound": float(lower_bound),
            "upper_bound": float(upper_bound),
            "outlier_count": outlier_count,
            "outlier_percentage": outlier_percentage,
            "outlier_rows": outlier_rows
        }

    return {
        "method": "IQR",
        "columns_analyzed": list(results.keys()),
        "outlier_analysis": results
    }