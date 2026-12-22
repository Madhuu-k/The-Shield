import pandas as pd

def remove_empty_columns(df: pd.DataFrame):
    cleaned_df = df.dropna(axis=1, how="all") # axis=1 means drop columns, how="all" means drop if all values are NaN
    return cleaned_df