import pandas as pd


def standardize_text(df: pd.DataFrame, column: str, operations: list):

    # Validate column existence
    if column not in df.columns:
        raise ValueError(f"Column '{column}' does not exist in the DataFrame.")

    # Validate column datatype
    if not (
        pd.api.types.is_object_dtype(df[column])
        or pd.api.types.is_string_dtype(df[column])
    ):
        raise ValueError("Text standardization can only be applied to text columns.")

    # Supported operations
    valid_operations = {
        "trim",
        "remove_extra_spaces",
        "lower",
        "upper",
        "title"
    }

    # Validate operations
    if not operations:
        raise ValueError("At least one standardization operation is required.")

    for operation in operations:
        if operation not in valid_operations:
            raise ValueError(f"Invalid operation: {operation}")

    # Apply operations in the order provided
    for operation in operations:

        if operation == "trim":
            df[column] = df[column].str.strip()

        elif operation == "remove_extra_spaces":
            df[column] = df[column].str.replace(r"\s+", " ", regex=True)

        elif operation == "lower":
            df[column] = df[column].str.lower()

        elif operation == "upper":
            df[column] = df[column].str.upper()

        elif operation == "title":
            df[column] = df[column].str.title()

    return df