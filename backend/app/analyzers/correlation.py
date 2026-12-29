import pandas as pd


def analyze_correlation(df: pd.DataFrame, method: str = "pearson"):

    if method not in ["pearson", "spearman"]:
        raise ValueError("Method must be pearson or spearman.")

    numeric_df = df.select_dtypes(include="number")

    if numeric_df.shape[1] < 2:
        raise ValueError(
            "At least two numerical columns are required."
        )

    correlation_matrix = numeric_df.corr(method=method)

    return {
        "method": method,
        "columns": correlation_matrix.columns.tolist(),
        "correlation_matrix": correlation_matrix.to_dict()
    }