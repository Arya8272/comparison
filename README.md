# AI Dataset Assistant

A modern full-stack application for dataset cleaning and transformation using natural language commands powered by Google Gemini AI.

## 🚀 Features

- 🤖 **AI-Powered Commands**: Natural language processing with Google Gemini
- 📊 **Smart Data Analysis**: Automatic dataset profiling and quality analysis
- 🎨 **Modern UI**: Beautiful, responsive interface with drag-and-drop upload
- 📈 **Real-time Preview**: Live dataset updates and change tracking
- 🔄 **Advanced Cleaning**: Missing values, outliers, duplicates, negative values handling
- 📁 **Export Ready**: Download cleaned datasets instantly
- 🔍 **Compare Feature**: Before/after dataset comparison
- 🛠️ **Data Quality Dashboard**: Comprehensive issue detection and suggestions

## 🛠️ Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **Google Gemini AI**: Natural language understanding
- **Pandas**: Data manipulation and analysis
- **Scikit-learn**: Machine learning utilities
- **Pydantic**: Data validation

### Frontend
- **React**: Modern JavaScript library
- **Axios**: HTTP client
- **CSS3**: Modern styling with gradients and animations

## 📦 Installation

### Prerequisites
- Python 3.8+
- Node.js 14+
- Google Gemini API Key

### Backend Setup
```bash
cd backend
pip install -r requirements.txt

# Create .env file
echo "GEMINI_API_KEY=your_api_key_here" > .env

# Start server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## 🎯 Usage

1. **Upload Dataset**: Drag and drop CSV/Excel files
2. **AI Analysis**: Get instant quality analysis and suggestions
3. **Natural Commands**: Use plain English to clean data
   - "Fill missing values in age with mean"
   - "Remove duplicate rows"
   - "Replace negative values in salary with zero"
   - "Standardize text in name to lowercase"
4. **Compare Changes**: See before/after dataset comparison
5. **Export Results**: Download cleaned dataset

## 📊 Data Quality Detection

The system automatically detects:
- ❌ Missing values
- 👥 Duplicate rows
- ➖ Negative values in numeric columns
- 📅 Invalid date formats
- 📊 Statistical outliers
- 🔤 Text inconsistencies

## 🤖 AI Commands Examples

```
"Fill missing values in column age with mean"
"Remove all duplicate rows"
"Replace negative values in salary with zero"
"Handle outliers in price using IQR method"
"Standardize text in name to title case"
"Fix invalid dates in join_date column"
```

## 🔧 API Endpoints

- `POST /api/upload` - Upload dataset
- `POST /api/chat` - Process natural language commands
- `GET /api/dataset/{id}/quality` - Get data quality analysis
- `GET /api/dataset/{id}/compare` - Compare original vs cleaned data
- `GET /api/dataset/{id}/export` - Export cleaned dataset

## 🎨 Screenshots

### Upload Interface
Modern drag-and-drop interface with real-time feedback.

### AI Chat
Conversational interface for data cleaning commands.

### Data Quality Dashboard
Comprehensive analysis of data issues with actionable suggestions.

### Compare Feature
Side-by-side comparison of original and cleaned datasets.

## 🚀 Deployment

### Backend (FastAPI)
```bash
# Production server
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
```

### Frontend (React)
```bash
npm run build
# Serve build folder with any static server
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Google Gemini AI for natural language processing
- FastAPI for the excellent web framework
- React community for the amazing ecosystem