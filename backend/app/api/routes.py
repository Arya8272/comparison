from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import StreamingResponse
from app.core.models import ChatCommand, ProcessingResult
from app.services.dataset_service import DatasetService
from app.services.command_parser import CommandParser
from app.services.analysis_service import AnalysisService
import io

router = APIRouter()
dataset_service = DatasetService()
command_parser = CommandParser()
analysis_service = AnalysisService()

@router.post("/upload", response_model=ProcessingResult)
async def upload_dataset(file: UploadFile = File(...)):
    """Upload and analyze dataset with AI insights"""
    try:
        content = await file.read()
        dataset_id, dataset_info = dataset_service.load_dataset(content, file.filename)
        
        # Generate AI insights with quality analysis
        df = dataset_service.datasets[dataset_id]
        quality_analysis = dataset_service.get_data_quality_analysis(dataset_id)
        ai_insights = analysis_service.generate_dataset_insights(df, quality_analysis)
        
        return ProcessingResult(
            success=True,
            message=f"Dataset uploaded successfully! {ai_insights}",
            dataset_id=dataset_id,
            dataset_info=dataset_info,
            dataset_preview=dataset_service.get_dataset_preview(dataset_id)
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/chat", response_model=ProcessingResult)
async def process_command(command: ChatCommand):
    """Process natural language command"""
    try:
        # Get dataset columns for better parsing
        df = dataset_service.datasets.get(command.dataset_id)
        columns = df.columns.tolist() if df is not None else None
        
        parsed_command = command_parser.parse_command(command.command, columns)
        
        if parsed_command['operation'] == 'unknown':
            return ProcessingResult(
                success=False,
                message=parsed_command.get('error', 'Command not recognized')
            )
        
        # Execute the parsed command
        change_log = None
        try:
            if parsed_command['operation'] == 'fill_missing':
                column = parsed_command.get('column')
                if not column:
                    # Try to find a column with missing values
                    df = dataset_service.datasets[command.dataset_id]
                    missing_cols = df.columns[df.isnull().any()].tolist()
                    if missing_cols:
                        column = missing_cols[0]
                    else:
                        return ProcessingResult(
                            success=False,
                            message="No columns with missing values found"
                        )
                
                change_log = dataset_service.fill_missing_values(
                    command.dataset_id,
                    column,
                    parsed_command.get('method', 'mean')
                )
            elif parsed_command['operation'] == 'remove_duplicates':
                change_log = dataset_service.remove_duplicates(command.dataset_id)
            elif parsed_command['operation'] == 'handle_outliers':
                column = parsed_command.get('column')
                if not column:
                    # Find first numeric column
                    df = dataset_service.datasets[command.dataset_id]
                    numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
                    if numeric_cols:
                        column = numeric_cols[0]
                    else:
                        return ProcessingResult(
                            success=False,
                            message="No numeric columns found for outlier detection"
                        )
                
                change_log = dataset_service.handle_outliers(
                    command.dataset_id,
                    column,
                    parsed_command.get('method', 'iqr')
                )
            elif parsed_command['operation'] == 'replace_negative':
                column = parsed_command.get('column')
                if not column:
                    # Find first numeric column with negative values
                    df = dataset_service.datasets[command.dataset_id]
                    for col in df.select_dtypes(include=['number']).columns:
                        if (df[col] < 0).any():
                            column = col
                            break
                    if not column:
                        return ProcessingResult(
                            success=False,
                            message="No columns with negative values found"
                        )
                
                change_log = dataset_service.replace_negative_values(
                    command.dataset_id,
                    column,
                    parsed_command.get('replacement', 'zero')
                )
            elif parsed_command['operation'] == 'standardize_text':
                column = parsed_command.get('column')
                if not column:
                    # Find first text column
                    df = dataset_service.datasets[command.dataset_id]
                    text_cols = df.select_dtypes(include=['object']).columns.tolist()
                    if text_cols:
                        column = text_cols[0]
                    else:
                        return ProcessingResult(
                            success=False,
                            message="No text columns found"
                        )
                
                change_log = dataset_service.standardize_text(
                    command.dataset_id,
                    column,
                    parsed_command.get('method', 'lowercase')
                )
        except ValueError as e:
            return ProcessingResult(
                success=False,
                message=str(e)
            )
        except Exception as e:
            return ProcessingResult(
                success=False,
                message=f"Error executing command: {str(e)}"
            )
        
        return ProcessingResult(
            success=True,
            message="Command executed successfully",
            dataset_id=command.dataset_id,
            dataset_preview=dataset_service.get_dataset_preview(command.dataset_id),
            change_log=change_log
        )
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/dataset/{dataset_id}/info")
async def get_dataset_info(dataset_id: str):
    """Get current dataset information"""
    try:
        df = dataset_service.datasets[dataset_id]
        return dataset_service._get_dataset_info(df)
    except KeyError:
        raise HTTPException(status_code=404, detail="Dataset not found")

@router.get("/dataset/{dataset_id}/logs")
async def get_change_logs(dataset_id: str):
    """Get all change logs for dataset"""
    try:
        return dataset_service.get_change_logs(dataset_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/dataset/{dataset_id}/export")
async def export_dataset(dataset_id: str):
    """Export cleaned dataset as CSV"""
    try:
        csv_data = dataset_service.export_dataset(dataset_id)
        return StreamingResponse(
            io.BytesIO(csv_data),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=cleaned_dataset.csv"}
        )
    except KeyError:
        raise HTTPException(status_code=404, detail="Dataset not found")

@router.get("/dataset/{dataset_id}/compare")
async def compare_dataset(dataset_id: str):
    """Get before/after comparison of dataset"""
    try:
        return dataset_service.get_comparison_data(dataset_id)
    except KeyError:
        raise HTTPException(status_code=404, detail="Dataset not found")

@router.get("/dataset/{dataset_id}/quality")
async def get_data_quality(dataset_id: str):
    """Get comprehensive data quality analysis"""
    try:
        return dataset_service.get_data_quality_analysis(dataset_id)
    except KeyError:
        raise HTTPException(status_code=404, detail="Dataset not found")