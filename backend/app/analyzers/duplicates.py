import pandas as pd

def duplicated_rows(df: pd.DataFrame):
    return int(df.duplicated().sum())

def duplicated_records(df: pd.DataFrame):
    return df[df.duplicated()].to_dict(orient="records") 
