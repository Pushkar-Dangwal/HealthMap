from hospital_resource_predictor import HospitalResourcePredictor
import pandas as pd
from sklearn.model_selection import train_test_split
import os
import traceback

def main():
    # Create models directory if it doesn't exist
    models_dir = 'trained_models'
    os.makedirs(models_dir, exist_ok=True)
    
    # Initialize predictor
    predictor = HospitalResourcePredictor()
    
    # Load and preprocess data from all three population scenarios
    datasets = [
        'HRR Scorecard_ 20 _ 40 _ 60 - 20 Population.csv',
        'HRR Scorecard_ 20 _ 40 _ 60 - 40 Population.csv',
        'HRR Scorecard_ 20 _ 40 _ 60 - 60 Population.csv'
    ]
    
    print("Loading and preprocessing datasets...")
    combined_data = []
    for file in datasets:
        df = predictor.load_and_preprocess_data(file)
        if df is not None:
            scenario = file.split('-')[1].strip().split()[0]
            df['population_scenario'] = scenario
            combined_data.append(df)
    
    if not combined_data:
        print("Failed to load any datasets.")
        return
    
    # Combine all datasets
    df = pd.concat(combined_data, ignore_index=True)
    print(f"\nTotal records after combining datasets: {len(df)}")
    
    # Define prediction targets
    predictable_columns = [
        'Hospital Beds Needed, Six Months',
        'Hospital Beds Needed, Twelve Months',
        'Hospital Beds Needed, Eighteen Months',
        'ICU Beds Needed, Six Months',
        'ICU Beds Needed, Twelve Months',
        'ICU Beds Needed, Eighteen Months',
        'Percentage of Available Beds Needed, Six Months',
        'Percentage of Available ICU Beds Needed, Six Months'
    ]
    
    print("\nTraining models for all prediction targets...")
    
    results = {}
    for target_column in predictable_columns:
        try:
            print(f"\nTraining model for: {target_column}")
            
            # Prepare features and target
            X, y = predictor.prepare_features(df, target_column)
            
            # Remove rows where target is NaN
            valid_indices = y.notna()
            X = X[valid_indices]
            y = y[valid_indices]
            
            # Check if there are enough samples
            if len(y) == 0:
                print(f"Skipping {target_column} due to insufficient data.")
                continue
            
            # Split the data
            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
            
            # Train the model
            predictor.train_model(X_train, y_train)
            
            # Evaluate the model
            metrics = predictor.evaluate_model(X_test, y_test)
            results[target_column] = metrics
            
            # Save the model with a clean filename
            model_name = target_column.lower().replace(" ", "_").replace(",", "").replace("-", "_")
            model_path = os.path.join(models_dir, f'hospital_resource_model_{model_name}.joblib')
            predictor.save_model(model_path)
            print(f"Model saved to: {model_path}")
            
            # Generate predictions
            predictions = predictor.predict_resources(X_test)
            print("\nPredictions:")
            for i, pred in enumerate(predictions[:5]):  # Show first 5 predictions
                print(f"Prediction {i+1}: {pred:.2f}")
            
        except Exception as e:
            print(f"Error processing {target_column}: {str(e)}")
            traceback.print_exc()
            continue
    
    # Print overall results
    print("\nModel Performance Summary:")
    for target, metrics in results.items():
        print(f"\n{target}:")
        for metric, value in metrics.items():
            print(f"  {metric}: {value:.4f}")

    # Load a saved model and make predictions
    predictor.load_model('trained_models/hospital_resource_model_hospital_beds_needed_six_months.joblib')
    new_data = pd.DataFrame({
        'Total Hospital Beds': [1000],
        'Total ICU Beds': [500],
        'Available Hospital Beds': [900],
        'Available ICU Beds': [450],
        'Adult Population': [100000],
        'Population 65+': [20000],
        'bed_utilization': [0.1],
        'icu_utilization': [0.1],
        'elderly_ratio': [0.2],
        'month': [pd.Timestamp.now().month],
        'year': [pd.Timestamp.now().year],
        'day_of_week': [pd.Timestamp.now().dayofweek]
    })
    predictions = predictor.predict_resources(new_data)
    print("\nPredictions from loaded model:")
    for i, pred in enumerate(predictions):
        print(f"Prediction {i+1}: {pred:.2f}")

if __name__ == "__main__":
    main() 