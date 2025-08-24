from pydantic import BaseModel
from typing import Dict, List, Any, Optional
from datetime import datetime

class DatasetInfo(BaseModel):
    columns: List[str]
    dtypes: Dict[str, str]
    shape: List[int]
    missing_values: Dict[str, int]
    statistics: Dict[str, Any]
    sample_rows: List[Dict[str, Any]]

class ChatCommand(BaseModel):
    command: str
    dataset_id: str

class ChangeLog(BaseModel):
    timestamp: datetime
    operation: str
    details: str
    affected_rows: int
    affected_columns: List[str]

class ProcessingResult(BaseModel):
    success: bool
    message: str
    dataset_id: Optional[str] = None
    dataset_preview: Optional[List[Dict[str, Any]]] = None
    change_log: Optional[ChangeLog] = None
    dataset_info: Optional[DatasetInfo] = None