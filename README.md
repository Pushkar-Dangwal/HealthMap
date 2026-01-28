# HealthMap

A comprehensive healthcare resource management and prediction system that helps track hospital capacity, predict resource needs, and provide insights for better healthcare planning.

## Overview

HealthMap is a full-stack application consisting of:
- **Frontend**: React-based web application with modern UI
- **Backend**: Express.js API server with authentication and data management
- **ML Model**: Python Flask API for healthcare resource predictions

## Features

- 🏥 Hospital resource tracking and management
- 📊 Predictive analytics for hospital bed and ICU capacity
- 🗺️ Interactive map visualization of healthcare facilities
- 📈 Dashboard with real-time statistics and insights
- 🔒 Secure authentication system
- 📝 Feedback and resource request management

## Technology Stack

### Frontend
- React with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Radix UI components
- React Query for data fetching
- React Hook Form for form management

### Backend
- Node.js with Express.js
- TypeScript
- Drizzle ORM for database management
- Authentication middleware

### ML Model
- Python with Flask
- Pandas for data processing
- Scikit-learn for machine learning
- Joblib for model persistence

## Prerequisites

Before running the application, ensure you have:

- Node.js (v16 or higher)
- Python (v3.8 or higher)
- npm or yarn package manager
- pip for Python packages

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd HealthMap
```

### 2. Frontend Setup
```bash
cd Frontend
npm install
```

### 3. ML Model Setup
```bash
cd Prediction-model
pip install flask pandas scikit-learn joblib
```

## Running the Application

### Start the ML Prediction Service
```bash
cd Prediction-model
python app.py
```
The ML API will be available at `http://localhost:5000`

### Start the Frontend Application
```bash
cd Frontend
npm run dev
```
The application will be available at `http://localhost:5173`

## Project Structure

```
HealthMap/
├── Frontend/                 # React frontend application
│   ├── client/              # Client-side code
│   │   ├── src/
│   │   │   ├── components/  # React components
│   │   │   ├── pages/       # Page components
│   │   │   ├── hooks/       # Custom hooks
│   │   │   └── lib/         # Utilities and API
│   │   └── index.html
│   ├── server/              # Express.js backend
│   └── shared/              # Shared schemas
└── Prediction-model/        # ML prediction service
    ├── app.py               # Flask API server
    ├── *.py                 # ML model files
    ├── *.csv                # Training data
    └── trained_models/      # Pre-trained models
```

## API Endpoints

### ML Prediction API
- `POST /predict` - Get resource predictions based on input data

### Frontend API
- Authentication routes
- Hospital data management
- Resource request handling
- Feedback system

## Data Models

The system predicts various healthcare metrics including:
- Hospital bed requirements (6, 12, 18 months)
- ICU bed requirements (6, 12, 18 months)
- Percentage of available bed utilization
- Resource allocation recommendations

## Features in Detail

### Dashboard
- Real-time statistics and KPIs
- Resource utilization metrics
- Trend analysis and forecasting

### Map View
- Interactive hospital location mapping
- Resource availability visualization
- Geographic distribution insights

### Predictions
- Machine learning-powered forecasting
- Multiple time horizon predictions
- Resource optimization suggestions

### Resource Requests
- Submit and track resource requests
- Priority-based request management
- Approval workflow system

## Development

### Available Scripts

#### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - Type checking
- `npm run db:push` - Push database schema

#### ML Model
- `python app.py` - Start Flask prediction server
- `python train_and_predict.py` - Train new models

## Notes

- This is a college project for healthcare resource management and prediction
- Make sure to configure environment variables and database connections before running the application
- The ML models are pre-trained and ready to use for predictions
