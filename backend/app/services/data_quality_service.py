import pandas as pd
import numpy as np
from typing import Dict, List, Any
from datetime import datetime
import re

class DataQualityService:
    """Analyze data quality issues in datasets"""
    
    def analyze_data_quality(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Comprehensive data quality analysis"""
        issues = []
        
        # 1. Missing values
        missing_analysis = self._analyze_missing_values(df)
        if missing_analysis['total_missing'] > 0:
            issues.extend(missing_analysis['issues'])
        
        # 2. Duplicate rows
        duplicate_analysis = self._analyze_duplicates(df)
        if duplicate_analysis['duplicate_count'] > 0:
            issues.extend(duplicate_analysis['issues'])
        
        # 3. Negative values in numeric columns
        negative_analysis = self._analyze_negative_values(df)
        if negative_analysis['negative_count'] > 0:
            issues.extend(negative_analysis['issues'])
        
        # 4. Outliers
        outlier_analysis = self._analyze_outliers(df)
        if outlier_analysis['outlier_count'] > 0:
            issues.extend(outlier_analysis['issues'])
        
        # 5. Invalid dates
        date_analysis = self._analyze_invalid_dates(df)
        if date_analysis['invalid_count'] > 0:
            issues.extend(date_analysis['issues'])
        
        # 6. Text inconsistencies
        text_analysis = self._analyze_text_issues(df)
        if text_analysis['issue_count'] > 0:
            issues.extend(text_analysis['issues'])
        
        return {
            'total_issues': len(issues),
            'issues': issues,
            'summary': {
                'missing_values': missing_analysis['total_missing'],
                'duplicates': duplicate_analysis['duplicate_count'],
                'negative_values': negative_analysis['negative_count'],
                'outliers': outlier_analysis['outlier_count'],
                'invalid_dates': date_analysis['invalid_count'],
                'text_issues': text_analysis['issue_count']
            }
        }
    
    def _analyze_missing_values(self, df: pd.DataFrame) -> Dict[str, Any]:
        missing = df.isnull().sum()
        issues = []
        total_missing = 0
        
        for col, count in missing.items():
            if count > 0:
                total_missing += count
                issues.append({
                    'type': 'missing_values',
                    'column': col,
                    'count': int(count),
                    'severity': 'high' if count > len(df) * 0.5 else 'medium',
                    'description': f'{count} missing values in {col}',
                    'suggestion': f'Fill missing values in {col} with mean/median/mode'
                })
        
        return {'total_missing': total_missing, 'issues': issues}
    
    def _analyze_duplicates(self, df: pd.DataFrame) -> Dict[str, Any]:
        duplicates = df.duplicated()
        duplicate_count = duplicates.sum()
        issues = []
        
        if duplicate_count > 0:
            issues.append({
                'type': 'duplicates',
                'column': 'all',
                'count': int(duplicate_count),
                'severity': 'medium',
                'description': f'{duplicate_count} duplicate rows found',
                'suggestion': 'Remove duplicate rows'
            })
        
        return {'duplicate_count': duplicate_count, 'issues': issues}
    
    def _analyze_negative_values(self, df: pd.DataFrame) -> Dict[str, Any]:
        issues = []
        negative_count = 0
        
        for col in df.select_dtypes(include=[np.number]).columns:
            negatives = (df[col] < 0).sum()
            if negatives > 0:
                negative_count += negatives
                issues.append({
                    'type': 'negative_values',
                    'column': col,
                    'count': int(negatives),
                    'severity': 'medium',
                    'description': f'{negatives} negative values in {col}',
                    'suggestion': f'Replace negative values in {col} with zero or absolute values'
                })
        
        return {'negative_count': negative_count, 'issues': issues}
    
    def _analyze_outliers(self, df: pd.DataFrame) -> Dict[str, Any]:
        issues = []
        outlier_count = 0
        
        for col in df.select_dtypes(include=[np.number]).columns:
            Q1 = df[col].quantile(0.25)
            Q3 = df[col].quantile(0.75)
            IQR = Q3 - Q1
            lower_bound = Q1 - 1.5 * IQR
            upper_bound = Q3 + 1.5 * IQR
            
            outliers = ((df[col] < lower_bound) | (df[col] > upper_bound)).sum()
            if outliers > 0:
                outlier_count += outliers
                issues.append({
                    'type': 'outliers',
                    'column': col,
                    'count': int(outliers),
                    'severity': 'low',
                    'description': f'{outliers} outliers in {col}',
                    'suggestion': f'Handle outliers in {col} using IQR method'
                })
        
        return {'outlier_count': outlier_count, 'issues': issues}
    
    def _analyze_invalid_dates(self, df: pd.DataFrame) -> Dict[str, Any]:
        issues = []
        invalid_count = 0
        
        # Look for columns that might contain dates
        date_patterns = [r'\d{4}-\d{2}-\d{2}', r'\d{2}/\d{2}/\d{4}', r'\d{2}-\d{2}-\d{4}']
        
        for col in df.select_dtypes(include=['object']).columns:
            if 'date' in col.lower() or any(df[col].astype(str).str.contains(pattern, na=False).any() for pattern in date_patterns):
                invalid_dates = 0
                for value in df[col].dropna():
                    if str(value) != 'nan' and not self._is_valid_date(str(value)):
                        invalid_dates += 1
                
                if invalid_dates > 0:
                    invalid_count += invalid_dates
                    issues.append({
                        'type': 'invalid_dates',
                        'column': col,
                        'count': invalid_dates,
                        'severity': 'high',
                        'description': f'{invalid_dates} invalid dates in {col}',
                        'suggestion': f'Fix invalid date formats in {col}'
                    })
        
        return {'invalid_count': invalid_count, 'issues': issues}
    
    def _analyze_text_issues(self, df: pd.DataFrame) -> Dict[str, Any]:
        issues = []
        issue_count = 0
        
        for col in df.select_dtypes(include=['object']).columns:
            # Check for mixed case
            if df[col].dtype == 'object':
                mixed_case = df[col].dropna().apply(lambda x: str(x).islower() != str(x).isupper()).sum()
                if mixed_case > 0:
                    issue_count += 1
                    issues.append({
                        'type': 'text_inconsistency',
                        'column': col,
                        'count': int(mixed_case),
                        'severity': 'low',
                        'description': f'Inconsistent text casing in {col}',
                        'suggestion': f'Standardize text in {col} to lowercase'
                    })
        
        return {'issue_count': issue_count, 'issues': issues}
    
    def _is_valid_date(self, date_str: str) -> bool:
        """Check if a string represents a valid date"""
        date_formats = ['%Y-%m-%d', '%m/%d/%Y', '%d-%m-%Y', '%Y/%m/%d']
        
        for fmt in date_formats:
            try:
                datetime.strptime(date_str, fmt)
                # Additional validation for logical dates
                parsed_date = datetime.strptime(date_str, fmt)
                if parsed_date.year < 1900 or parsed_date.year > 2100:
                    return False
                if parsed_date.month > 12 or parsed_date.day > 31:
                    return False
                return True
            except ValueError:
                continue
        
        return False