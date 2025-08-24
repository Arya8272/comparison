import re
import google.generativeai as genai
import os
from dotenv import load_dotenv
from typing import Dict, Any, Optional
import json

load_dotenv()

class CommandParser:
    """Parse natural language commands for data operations using Gemini AI"""
    
    def __init__(self):
        genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
        self.model = genai.GenerativeModel('gemini-pro')
    
    def parse_command(self, command: str, columns: list = None) -> Dict[str, Any]:
        """Parse natural language command using Gemini AI"""
        try:
            prompt = f"""
You are a data processing assistant. Parse this command into a JSON structure.

Command: "{command}"
Available columns: {columns if columns else 'Unknown'}

Return ONLY a JSON object with these possible operations:

1. Fill missing values:
{{
  "operation": "fill_missing",
  "column": "column_name",
  "method": "mean|median|mode|forward_fill|backward_fill"
}}

2. Remove duplicates:
{{
  "operation": "remove_duplicates"
}}

3. Handle outliers:
{{
  "operation": "handle_outliers",
  "column": "column_name",
  "method": "iqr|zscore|isolation_forest"
}}

4. Replace negative values:
{{
  "operation": "replace_negative",
  "column": "column_name",
  "replacement": "zero|abs|mean"
}}

5. Standardize text:
{{
  "operation": "standardize_text",
  "column": "column_name",
  "method": "lowercase|uppercase|title|strip"
}}

6. Unknown command:
{{
  "operation": "unknown",
  "error": "explanation"
}}

Return only valid JSON, no explanations.
"""
            
            response = self.model.generate_content(prompt)
            result = json.loads(response.text.strip())
            return result
            
        except Exception as e:
            # Fallback to rule-based parsing
            return self._fallback_parse(command)
    
    def _fallback_parse(self, command: str) -> Dict[str, Any]:
        """Fallback rule-based parsing"""
        command = command.lower().strip()
        
        if 'fill' in command and 'missing' in command:
            return self._parse_fill_command(command)
        elif 'remove' in command and 'duplicate' in command:
            return {'operation': 'remove_duplicates'}
        elif 'outlier' in command or 'anomal' in command:
            return self._parse_outlier_command(command)
        elif 'negative' in command and ('replace' in command or 'fix' in command):
            return self._parse_negative_command(command)
        elif any(word in command for word in ['lowercase', 'uppercase', 'title', 'strip', 'standardize']):
            return self._parse_text_command(command)
        else:
            return {'operation': 'unknown', 'error': 'Command not recognized'}
    
    def _parse_negative_command(self, command: str) -> Dict[str, Any]:
        column = self._extract_column(command)
        replacement = 'zero'
        if 'absolute' in command or 'abs' in command: replacement = 'abs'
        elif 'mean' in command: replacement = 'mean'
        
        return {'operation': 'replace_negative', 'column': column, 'replacement': replacement}
    
    def _parse_text_command(self, command: str) -> Dict[str, Any]:
        column = self._extract_column(command)
        method = 'lowercase'
        if 'uppercase' in command: method = 'uppercase'
        elif 'title' in command: method = 'title'
        elif 'strip' in command: method = 'strip'
        
        return {'operation': 'standardize_text', 'column': column, 'method': method}
    
    def _parse_fill_command(self, command: str) -> Dict[str, Any]:
        column = self._extract_column(command)
        method = 'mean'
        if 'median' in command: method = 'median'
        elif 'mode' in command: method = 'mode'
        elif 'forward' in command: method = 'forward_fill'
        elif 'backward' in command: method = 'backward_fill'
        
        return {'operation': 'fill_missing', 'column': column, 'method': method}
    
    def _parse_outlier_command(self, command: str) -> Dict[str, Any]:
        column = self._extract_column(command)
        method = 'iqr'
        if 'zscore' in command or 'z-score' in command: method = 'zscore'
        elif 'isolation' in command: method = 'isolation_forest'
        
        return {'operation': 'handle_outliers', 'column': column, 'method': method}
    
    def _extract_column(self, command: str) -> Optional[str]:
        patterns = [
            r"column ['\"]([^'\"]+)['\"]",
            r"column (\w+)",
            r"in ['\"]([^'\"]+)['\"]", 
            r"in column (\w+)",
            r"for (\w+)",
            r"values in (\w+)",
            r"(\w+) column",
            r"(\w+) with"
        ]
        for pattern in patterns:
            match = re.search(pattern, command, re.IGNORECASE)
            if match: 
                return match.group(1)
        return None