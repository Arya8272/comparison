import pandas as pd
import numpy as np
from typing import Dict, List, Any, Optional
from datetime import datetime
import uuid
import io
from sklearn.ensemble import IsolationForest
from scipy import stats
from app.core.models import DatasetInfo, ChangeLog
from app.services.data_quality_service import DataQualityService

class DatasetService:
    def __init__(self):
        self.datasets: Dict[str, pd.DataFrame] = {}
        self.original_datasets: Dict[str, pd.DataFrame] = {}
        self.change_logs: Dict[str, List[ChangeLog]] = {}
        self.quality_service = DataQualityService()
    
    def load_dataset(self, file_content: bytes, filename: str) -> tuple[str, DatasetInfo]:
        """Load and analyze dataset from uploaded file"""
        dataset_id = str(uuid.uuid4())
        
        try:
            if filename.endswith('.csv'):
                # Try different encodings and handle various CSV formats
                try:
                    df = pd.read_csv(io.BytesIO(file_content), encoding='utf-8')
                except UnicodeDecodeError:
                    df = pd.read_csv(io.BytesIO(file_content), encoding='latin-1')
            elif filename.endswith(('.xlsx', '.xls')):
                df = pd.read_excel(io.BytesIO(file_content))
            else:
                raise ValueError("Unsupported file format. Please upload CSV or Excel files.")
            
            # Ensure we have data
            if df.empty:
                raise ValueError("The uploaded file is empty")
            
            # Clean column names
            df.columns = df.columns.str.strip()
            
            # Store datasets
            self.datasets[dataset_id] = df.copy()
            self.original_datasets[dataset_id] = df.copy()
            self.change_logs[dataset_id] = []
            
            return dataset_id, self._get_dataset_info(df)
        except Exception as e:
            raise ValueError(f"Error loading dataset: {str(e)}")
    
    def _get_dataset_info(self, df: pd.DataFrame) -> DatasetInfo:
        """Generate comprehensive dataset information"""
        try:
            # Convert numpy types to Python types for JSON serialization
            missing_values = {}
            for col in df.columns:
                missing_count = df[col].isnull().sum()
                missing_values[col] = int(missing_count) if pd.notna(missing_count) else 0
            
            # Get statistics with proper handling
            try:
                stats = df.describe(include='all').fillna('N/A').to_dict()
                # Convert numpy types to Python types
                for col in stats:
                    for stat in stats[col]:
                        if pd.isna(stats[col][stat]):
                            stats[col][stat] = 'N/A'
                        elif isinstance(stats[col][stat], (np.integer, np.floating)):
                            stats[col][stat] = float(stats[col][stat])
            except:
                stats = {}
            
            # Get sample rows with proper null handling
            sample_rows = []
            for _, row in df.head(5).iterrows():
                row_dict = {}
                for col in df.columns:
                    val = row[col]
                    if pd.isna(val):
                        row_dict[col] = None
                    elif isinstance(val, (np.integer, np.floating)):
                        row_dict[col] = float(val) if not np.isnan(val) else None
                    else:
                        row_dict[col] = str(val)
                sample_rows.append(row_dict)
            
            return DatasetInfo(
                columns=df.columns.tolist(),
                dtypes={col: str(dtype) for col, dtype in df.dtypes.items()},
                shape=list(df.shape),
                missing_values=missing_values,
                statistics=stats,
                sample_rows=sample_rows
            )
        except Exception as e:
            # Fallback with minimal info
            return DatasetInfo(
                columns=df.columns.tolist(),
                dtypes={col: str(dtype) for col, dtype in df.dtypes.items()},
                shape=list(df.shape),
                missing_values={col: 0 for col in df.columns},
                statistics={},
                sample_rows=[]
            )
    
    def fill_missing_values(self, dataset_id: str, column: str, method: str) -> ChangeLog:
        """Fill missing values using specified method"""
        df = self.datasets[dataset_id]
        original_missing = df[column].isnull().sum()
        
        if original_missing == 0:
            raise ValueError(f"No missing values found in column '{column}'")
        
        if method == 'mean' and df[column].dtype in ['int64', 'float64']:
            df[column].fillna(df[column].mean(), inplace=True)
        elif method == 'median' and df[column].dtype in ['int64', 'float64']:
            df[column].fillna(df[column].median(), inplace=True)
        elif method == 'mode':
            df[column].fillna(df[column].mode()[0] if not df[column].mode().empty else '', inplace=True)
        elif method == 'forward_fill':
            df[column].fillna(method='ffill', inplace=True)
        elif method == 'backward_fill':
            df[column].fillna(method='bfill', inplace=True)
        
        self.datasets[dataset_id] = df  # Ensure reference is updated
        
        change_log = ChangeLog(
            timestamp=datetime.now(),
            operation=f"Fill missing values - {method}",
            details=f"Filled {original_missing} missing values in column '{column}' using {method}",
            affected_rows=int(original_missing),
            affected_columns=[column]
        )
        
        self.change_logs[dataset_id].append(change_log)
        return change_log
    
    def remove_duplicates(self, dataset_id: str) -> ChangeLog:
        """Remove duplicate rows"""
        df = self.datasets[dataset_id]
        original_count = len(df)
        df.drop_duplicates(inplace=True)
        removed_count = original_count - len(df)
        
        change_log = ChangeLog(
            timestamp=datetime.now(),
            operation="Remove duplicates",
            details=f"Removed {removed_count} duplicate rows",
            affected_rows=removed_count,
            affected_columns=df.columns.tolist()
        )
        
        self.change_logs[dataset_id].append(change_log)
        return change_log
    
    def handle_outliers(self, dataset_id: str, column: str, method: str) -> ChangeLog:
        """Detect and handle outliers using specified method"""
        df = self.datasets[dataset_id]
        original_count = len(df)
        
        if method == 'iqr':
            Q1 = df[column].quantile(0.25)
            Q3 = df[column].quantile(0.75)
            IQR = Q3 - Q1
            lower_bound = Q1 - 1.5 * IQR
            upper_bound = Q3 + 1.5 * IQR
            df = df[(df[column] >= lower_bound) & (df[column] <= upper_bound)]
        
        elif method == 'zscore':
            z_scores = np.abs(stats.zscore(df[column].dropna()))
            df = df[z_scores < 3]
        
        elif method == 'isolation_forest':
            iso_forest = IsolationForest(contamination=0.1, random_state=42)
            outliers = iso_forest.fit_predict(df[[column]].dropna())
            df = df[outliers == 1]
        
        self.datasets[dataset_id] = df
        removed_count = original_count - len(df)
        
        change_log = ChangeLog(
            timestamp=datetime.now(),
            operation=f"Handle outliers - {method}",
            details=f"Removed {removed_count} outliers from column '{column}' using {method}",
            affected_rows=removed_count,
            affected_columns=[column]
        )
        
        self.change_logs[dataset_id].append(change_log)
        return change_log
    
    def replace_negative_values(self, dataset_id: str, column: str, replacement: str = 'zero') -> ChangeLog:
        """Replace negative values in numeric columns"""
        df = self.datasets[dataset_id]
        
        if df[column].dtype not in ['int64', 'float64']:
            raise ValueError(f"Column '{column}' is not numeric")
        
        negative_count = (df[column] < 0).sum()
        if negative_count == 0:
            raise ValueError(f"No negative values found in column '{column}'")
        
        if replacement == 'zero':
            df.loc[df[column] < 0, column] = 0
        elif replacement == 'abs':
            df.loc[df[column] < 0, column] = df[column].abs()
        elif replacement == 'mean':
            positive_mean = df[df[column] >= 0][column].mean()
            df.loc[df[column] < 0, column] = positive_mean
        
        self.datasets[dataset_id] = df
        
        change_log = ChangeLog(
            timestamp=datetime.now(),
            operation=f"Replace negative values - {replacement}",
            details=f"Replaced {negative_count} negative values in column '{column}' with {replacement}",
            affected_rows=int(negative_count),
            affected_columns=[column]
        )
        
        self.change_logs[dataset_id].append(change_log)
        return change_log
    
    def standardize_text(self, dataset_id: str, column: str, operation: str) -> ChangeLog:
        """Standardize text in string columns"""
        df = self.datasets[dataset_id]
        
        if df[column].dtype != 'object':
            raise ValueError(f"Column '{column}' is not a text column")
        
        original_values = df[column].copy()
        
        if operation == 'lowercase':
            df[column] = df[column].str.lower()
        elif operation == 'uppercase':
            df[column] = df[column].str.upper()
        elif operation == 'title':
            df[column] = df[column].str.title()
        elif operation == 'strip':
            df[column] = df[column].str.strip()
        
        changed_count = (original_values != df[column]).sum()
        self.datasets[dataset_id] = df
        
        change_log = ChangeLog(
            timestamp=datetime.now(),
            operation=f"Standardize text - {operation}",
            details=f"Applied {operation} to {changed_count} values in column '{column}'",
            affected_rows=int(changed_count),
            affected_columns=[column]
        )
        
        self.change_logs[dataset_id].append(change_log)
        return change_log
    
    def get_dataset_preview(self, dataset_id: str, rows: int = 10) -> List[Dict[str, Any]]:
        """Get preview of current dataset"""
        df = self.datasets[dataset_id]
        preview = []
        for _, row in df.head(rows).iterrows():
            row_dict = {}
            for col in df.columns:
                val = row[col]
                if pd.isna(val):
                    row_dict[col] = None
                else:
                    row_dict[col] = str(val)
            preview.append(row_dict)
        return preview
    
    def get_data_quality_analysis(self, dataset_id: str) -> Dict[str, Any]:
        """Get comprehensive data quality analysis"""
        df = self.datasets[dataset_id]
        return self.quality_service.analyze_data_quality(df)
    
    def get_comparison_data(self, dataset_id: str, rows: int = 10) -> Dict[str, Any]:
        """Get before/after comparison of dataset"""
        original_df = self.original_datasets[dataset_id]
        current_df = self.datasets[dataset_id]
        
        # Get preview data with proper null handling
        def get_preview(df):
            preview = []
            for _, row in df.head(rows).iterrows():
                row_dict = {}
                for col in df.columns:
                    val = row[col]
                    if pd.isna(val):
                        row_dict[col] = None
                    else:
                        row_dict[col] = str(val)
                preview.append(row_dict)
            return preview
        
        return {
            'original': {
                'preview': get_preview(original_df),
                'info': self._get_dataset_info(original_df)
            },
            'current': {
                'preview': get_preview(current_df),
                'info': self._get_dataset_info(current_df)
            },
            'has_changes': len(self.change_logs.get(dataset_id, [])) > 0
        }
    
    def get_change_logs(self, dataset_id: str) -> List[ChangeLog]:
        """Get all change logs for dataset"""
        return self.change_logs.get(dataset_id, [])
    
    def export_dataset(self, dataset_id: str) -> bytes:
        """Export cleaned dataset as CSV"""
        df = self.datasets[dataset_id]
        return df.to_csv(index=False).encode('utf-8')