import pandas as pd


def fill_missing_values(df, column, method, custom_value=None):

    method = method.lower()

    if column not in df.columns:
        raise ValueError(f"Column '{column}' not found")

    if method == "mean":
        if not pd.api.types.is_numeric_dtype(df[column]):
            raise ValueError("Mean can only be used on numeric columns")

        df[column] = df[column].fillna(df[column].mean())
        

    elif method == "median":
        if not pd.api.types.is_numeric_dtype(df[column]):
            raise ValueError("Median can only be used on numeric columns")

        df[column] = df[column].fillna(df[column].median())
        

    elif method == "mode":
        mode = df[column].mode()

        if not mode.empty:
            df[column] = df[column].fillna(mode.iloc[0])
            

    elif method == "custom":
        if custom_value is None:
            raise ValueError("Custom value is required")

        df[column] = df[column].fillna(custom_value)

    else:
        raise ValueError("Invalid filling method")
    

    return df