import google.generativeai as genai
import os
from dotenv import load_dotenv
import pandas as pd
from typing import Dict, Any

load_dotenv()

class AnalysisService:
    """Generate AI-powered insights about datasets using Gemini"""
    
    def __init__(self):
        genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
        self.model = genai.GenerativeModel('gemini-pro')
    
    def generate_dataset_insights(self, df: pd.DataFrame, quality_issues: Dict[str, Any] = None) -> str:
        """Generate AI insights about the uploaded dataset including quality issues"""
        try:
            # Prepare dataset summary
            summary = {
                'shape': df.shape,
                'columns': df.columns.tolist(),
                'dtypes': df.dtypes.to_dict(),
                'missing_values': df.isnull().sum().to_dict(),
                'sample_data': df.head(3).to_dict('records')
            }
            
            quality_summary = ""
            if quality_issues and quality_issues.get('total_issues', 0) > 0:
                quality_summary = f"""
Data Quality Issues Found:
- Total Issues: {quality_issues['total_issues']}
- Missing Values: {quality_issues['summary']['missing_values']}
- Duplicates: {quality_issues['summary']['duplicates']}
- Negative Values: {quality_issues['summary']['negative_values']}
- Invalid Dates: {quality_issues['summary']['invalid_dates']}
- Outliers: {quality_issues['summary']['outliers']}
"""
            
            prompt = f"""
Analyze this dataset and provide insights in a conversational, helpful tone:

Dataset Summary:
- Shape: {summary['shape'][0]} rows, {summary['shape'][1]} columns
- Columns: {', '.join(summary['columns'])}
- Data types: {summary['dtypes']}
- Missing values: {summary['missing_values']}
- Sample data: {summary['sample_data']}

{quality_summary}

Provide a brief, friendly analysis covering:
1. What type of data this appears to be
2. Key observations about data quality issues
3. Priority cleaning steps based on the issues found
4. Potential insights that could be extracted after cleaning

Keep it concise and actionable, like you're talking to a data analyst.
"""
            
            response = self.model.generate_content(prompt)
            return response.text
            
        except Exception as e:
            issues_text = ""
            if quality_issues and quality_issues.get('total_issues', 0) > 0:
                issues_text = f" I found {quality_issues['total_issues']} data quality issues that need attention."
            return f"I've analyzed your dataset! It has {df.shape[0]} rows and {df.shape[1]} columns.{issues_text} Check the Data Quality section below for detailed analysis and suggestions!"
    
    def generate_command_suggestions(self, df: pd.DataFrame) -> list:
        """Generate smart command suggestions based on dataset"""
        suggestions = []
        
        # Check for missing values
        missing = df.isnull().sum()
        if missing.any():
            col_with_missing = missing[missing > 0].index[0]
            suggestions.append(f"Fill missing values in {col_with_missing} with mean")
        
        # Check for duplicates
        if df.duplicated().any():
            suggestions.append("Remove duplicate rows")
        
        # Check for negative values in numeric columns
        numeric_cols = df.select_dtypes(include=['number']).columns
        for col in numeric_cols:
            if (df[col] < 0).any():
                suggestions.append(f"Replace negative values in {col} with zero")
                break
        
        # Check for text columns that need standardization
        text_cols = df.select_dtypes(include=['object']).columns
        for col in text_cols:
            if df[col].dtype == 'object' and df[col].str.contains(r'[A-Z]', na=False).any():
                suggestions.append(f"Standardize text in {col} to lowercase")
                break
        
        # Check for outliers
        if len(numeric_cols) > 0 and len(suggestions) < 3:
            suggestions.append(f"Handle outliers in {numeric_cols[0]} using IQR method")
        
        return suggestions[:4]  # Return top 4 suggestions