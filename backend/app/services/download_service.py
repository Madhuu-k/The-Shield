from io import StringIO, BytesIO

from fastapi import HTTPException
from fastapi.responses import StreamingResponse

from app.services.session_manager import (
    get_dataframe,
    get_session_metadata
)


def download_dataset(session_id: str):

    df = get_dataframe(session_id)
    metadata = get_session_metadata(session_id)

    if df is None or metadata is None:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )

    has_header = metadata["has_header"]
    file_format = metadata["file_format"]
    filename = metadata["filename"]

    if file_format == "csv":

        output = StringIO()

        df.to_csv(
            output,
            index=False,
            header=has_header
        )

        output.seek(0)

        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={
                "Content-Disposition":
                f'attachment; filename="cleaned_{filename}.csv"'
            }
        )

    elif file_format == "xlsx":

        output = BytesIO()

        df.to_excel(
            output,
            index=False,
            header=has_header,
            engine="openpyxl"
        )

        output.seek(0)

        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={
                "Content-Disposition":
                f'attachment; filename="cleaned_{filename}.xlsx"'
            }
        )

    else:
        raise HTTPException(
            status_code=400,
            detail="Unsupported download format"
        )