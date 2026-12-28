import pandas as pd


def convert_datatype(df: pd.DataFrame, column: str, target_type: str):

    # 1. Validate column existence
    if column not in df.columns:
        raise ValueError(f"Column '{column}' does not exist.")

    # 2. Validate target datatype
    valid_types = {
        "integer",
        "float",
        "string",
        "boolean",
        "datetime"
    }

    if target_type not in valid_types:
        raise ValueError(f"Unsupported target datatype: {target_type}")

    # 3. Create a copy to protect the original DataFrame
    cleaned_df = df.copy()

    try:

        if target_type == "integer":
            converted = pd.to_numeric(
                cleaned_df[column],
                errors="raise"
            )

            if converted.isna().any():
                raise ValueError(
                    "Column contains missing values. Handle them before integer conversion."
                )

            if (converted % 1 != 0).any():
                raise ValueError(
                    "Column contains decimal values that cannot be converted to integers."
                )

            cleaned_df[column] = converted.astype("int64")

        elif target_type == "float":
            cleaned_df[column] = pd.to_numeric(
                cleaned_df[column],
                errors="raise"
            ).astype(float)

        elif target_type == "string":
            cleaned_df[column] = cleaned_df[column].astype("string")

        elif target_type == "boolean":

            mapping = {
                "true": True,
                "false": False,
                "1": True,
                "0": False,
                "yes": True,
                "no": False
            }

            converted = cleaned_df[column].astype("string").str.lower().str.strip()

            invalid_values = converted.dropna()[
                ~converted.dropna().isin(mapping)
            ]

            if not invalid_values.empty:
                raise ValueError(
                    f"Invalid boolean values found: {invalid_values.unique().tolist()}"
                )

            cleaned_df[column] = converted.map(mapping).astype("boolean")

        elif target_type == "datetime":
            cleaned_df[column] = pd.to_datetime(
                cleaned_df[column],
                errors="raise"
            )

    except (ValueError, TypeError, OverflowError) as error:
        raise ValueError(
            f"Cannot convert column '{column}' to {target_type}: {str(error)}"
        )

    return cleaned_df