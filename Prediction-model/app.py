from flask import Flask, request, jsonify
import pandas as pd
from hospital_resource_predictor import HospitalResourcePredictor

app = Flask(__name__)
predictor = HospitalResourcePredictor()

try:
    predictor.load_model('trained_models/hospital_resource_model_hospital_beds_needed_six_months.joblib')
    if predictor.feature_names is None:
        raise ValueError("Model loaded but feature names are not set.")
except Exception as e:
    print(f"Error loading model: {e}")

@app.after_request
def add_cors_headers(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

def calculate_derived_features(df):
    df['bed_utilization'] = (df['Total Hospital Beds'] - df['Available Hospital Beds']) / df['Total Hospital Beds']
    df['icu_utilization'] = (df['Total ICU Beds'] - df['Available ICU Beds']) / df['Total ICU Beds']
    df['elderly_ratio'] = df['Population 65+'] / df['Adult Population']
    current_date = pd.Timestamp.now()
    df['month'] = current_date.month
    df['year'] = current_date.year
    df['day_of_week'] = current_date.dayofweek
    return df

@app.route('/predict/hospital_beds', methods=['POST'])
def predict_hospital_beds():
    try:
        data = request.json
        df = pd.DataFrame(data)
        df = calculate_derived_features(df)
        predictor.load_model('trained_models/hospital_resource_model_hospital_beds_needed_six_months.joblib')
        predictions = predictor.predict_resources(df)
        print(predictions)
        return jsonify(predictions.tolist())
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/predict/icu_beds', methods=['POST'])
def predict_icu_beds():
    try:
        data = request.json
        df = pd.DataFrame(data)
        df = calculate_derived_features(df)
        predictor.load_model('trained_models/hospital_resource_model_icu_beds_needed_six_months.joblib')
        predictions = predictor.predict_resources(df)
        print(predictions)
        return jsonify(predictions.tolist())
    except Exception as e:
        return jsonify({'error': str(e)}), 400


if __name__ == '__main__':
    app.run(debug=True) 