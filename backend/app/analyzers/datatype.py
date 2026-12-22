import pandas as pd

def get_data_types(df: pd.DataFrame):
    return df.dtypes.astype(str).to_dict()

def get_rows(df: pd.DataFrame):
    return df.shape[0]

def get_colons(df: pd.DataFrame):
    return df.shape[1]