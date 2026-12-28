import pandas as pd
from io import BytesIO
from fastapi import HTTPException, UploadFile


async def read_dataset(file: UploadFile, has_header: bool = True):

    filename = file.filename.lower()

    # Determine whether the first row contains column names
    header_option = 0 if has_header else None

    # Common missing-value indicators
    missing_values = ["?"]

    try:

        if filename.endswith(".csv"):

            df = pd.read_csv(
                file.file,
                header=header_option,
                na_values=missing_values,
                skipinitialspace=True
            )

        elif filename.endswith((".xlsx", ".xls")):

            contents = await file.read()

            df = pd.read_excel(
                BytesIO(contents),
                header=header_option,
                na_values=missing_values
            )

        else:
            raise HTTPException(
                status_code=400,
                detail="Unsupported file type. Upload CSV or Excel."
            )

        # Generate readable column names for headerless datasets
        if not has_header:
            df.columns = [
                f"Column_{i + 1}"
                for i in range(len(df.columns))
            ]

        return df

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to read dataset: {str(error)}"
        )