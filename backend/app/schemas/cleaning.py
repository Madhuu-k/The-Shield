from pydantic import BaseModel
from typing import Optional, Literal, Any


class FillMissingRequest(BaseModel):
    session_id: str
    column: str
    method: Literal["mean", "median", "mode", "custom"]
    custom_value: Optional[Any] = None


class ConvertDatatypeRequest(BaseModel):
    session_id: str
    column: str
    target_type: Literal[
        "integer",
        "float",
        "string",
        "boolean",
        "datetime"
    ]