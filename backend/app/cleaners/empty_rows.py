import pandas as pd

def remove_empty_rows(df):
    return df.dropna(how="all")

