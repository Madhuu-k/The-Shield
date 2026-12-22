import pandas as pd

def missing_per_column(df: pd.DataFrame):
    return df.isna().sum().to_dict()

def total_missing(df: pd.DataFrame):
    return int(df.isna().sum().sum())