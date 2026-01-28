import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
import joblib
from sklearn.feature_selection import SelectFromModel

class HospitalResourcePredictor:
    def __init__(self):
        self.model = RandomForestRegressor(n_estimators=1000, random_state=50)
        self.scaler = StandardScaler()
        self.feature_names = None

    def augment_data(self, df):
        augmented = []
        for _ in range(2):
            noise = np.random.normal(0, 0.05, size=df.shape)
            augmented_df = df.copy()
            numeric_cols = df.select_dtypes(include=[np.number]).columns
            augmented_df[numeric_cols] = augmented_df[numeric_cols] * (1 + noise[:, :len(numeric_cols)])
            augmented.append(augmented_df)
        return pd.concat([df] + augmented)

    def load_and_preprocess_data(self, filepath):
        df = pd.read_csv(filepath)
        numeric_columns = [
            'Total Hospital Beds', 'Total ICU Beds', 'Available Hospital Beds',
            'Available ICU Beds', 'Adult Population', 'Population 65+',
            'Projected Infected Individuals', 'Projected Hospitalized Individuals',
            'Projected Individuals Needing ICU Care',
            'Hospital Beds Needed, Six Months', 'Hospital Beds Needed, Twelve Months',
            'Hospital Beds Needed, Eighteen Months', 'ICU Beds Needed, Six Months',
            'ICU Beds Needed, Twelve Months', 'ICU Beds Needed, Eighteen Months'
        ]
        
        for col in numeric_columns:
            if col in df.columns:
                if df[col].dtype == 'object':
                    df[col] = pd.to_numeric(df[col].str.replace(',', ''), errors='coerce')
                else:
                    df[col] = pd.to_numeric(df[col], errors='coerce')

        admission_df = pd.read_csv('HDHI Admission data.csv')
        admission_df['D.O.A'] = pd.to_datetime(admission_df['D.O.A'], format='%m/%d/%Y', errors='coerce')
        admission_df['month_year'] = admission_df['D.O.A'].dt.strftime('%Y-%m')
        admission_df = admission_df.dropna(subset=['D.O.A'])
        
        admission_metrics = admission_df.groupby('month_year').agg({
            'DURATION OF STAY': 'mean',
            'duration of intensive unit stay': 'mean',
            'DM': 'sum',
            'HTN': 'sum',
            'CAD': 'sum',
            'OUTCOME': lambda x: (x == 'EXPIRY').sum()
        }).reset_index()

        mortality_df = pd.read_csv('HDHI Mortality Data.csv')
        mortality_df['DATE OF BROUGHT DEAD'] = pd.to_datetime(mortality_df['DATE OF BROUGHT DEAD'], format='%m/%d/%Y', errors='coerce')
        mortality_df = mortality_df.dropna(subset=['DATE OF BROUGHT DEAD'])
        mortality_df['month_year'] = mortality_df['DATE OF BROUGHT DEAD'].dt.strftime('%Y-%m')
        mortality_counts = mortality_df.groupby('month_year').size().reset_index(name='mortality_count')

        pollution_df = pd.read_csv('HDHI Pollution Data.csv')
        pollution_df['DATE'] = pd.to_datetime(pollution_df['DATE'], format='%m/%d/%Y', errors='coerce')
        pollution_df = pollution_df.dropna(subset=['DATE'])
        pollution_df['month_year'] = pollution_df['DATE'].dt.strftime('%Y-%m')
        pollution_metrics = pollution_df.groupby('month_year').agg({
            'AQI': 'mean',
            'PM2.5 AVG': 'mean',
            'NO2 AVG': 'mean',
            'CO AVG': 'mean',
            'MAX TEMP': 'mean',
            'HUMIDITY': 'mean'
        }).reset_index()

        healthcare_df = pd.read_csv('healthcare_dataset.csv')
        healthcare_df['Date of Admission'] = pd.to_datetime(healthcare_df['Date of Admission'], errors='coerce')
        healthcare_df['Discharge Date'] = pd.to_datetime(healthcare_df['Discharge Date'], errors='coerce')
        healthcare_df = healthcare_df.dropna(subset=['Date of Admission'])
        healthcare_df['Length of Stay'] = (healthcare_df['Discharge Date'] - healthcare_df['Date of Admission']).dt.days
        healthcare_df['month_year'] = healthcare_df['Date of Admission'].dt.strftime('%Y-%m')
        
        healthcare_metrics = healthcare_df.groupby('month_year').agg({
            'Age': 'mean',
            'Billing Amount': 'sum',
            'Length of Stay': 'mean',
            'Medical Condition': lambda x: x.nunique(),
            'Insurance Provider': lambda x: x.nunique()
        }).reset_index()
        healthcare_metrics.rename(columns={
            'Medical Condition': 'Unique_Conditions',
            'Insurance Provider': 'Unique_Providers'
        }, inplace=True)

        admission_type_counts = pd.get_dummies(healthcare_df.groupby('month_year')['Admission Type'].value_counts().unstack(fill_value=0))
        admission_type_counts.columns = [f"Admission_Type_{col}" for col in admission_type_counts.columns]
        admission_type_counts = admission_type_counts.reset_index()
        
        healthcare_metrics = healthcare_metrics.merge(admission_type_counts, on='month_year', how='left')

        unique_months = sorted(admission_df['month_year'].unique())
        df['month_year'] = pd.Series([unique_months[i % len(unique_months)] for i in range(len(df))])
        
        df = df.merge(admission_metrics, on='month_year', how='left')
        df = df.merge(mortality_counts, on='month_year', how='left')
        df = df.merge(pollution_metrics, on='month_year', how='left')
        df = df.merge(healthcare_metrics, on='month_year', how='left')
        
        df['date'] = pd.to_datetime(df['month_year'])
        numeric_columns = df.select_dtypes(include=[np.number]).columns
        df[numeric_columns] = df[numeric_columns].fillna(df[numeric_columns].mean())
        
        if 'Available Hospital Beds' in df.columns and 'Hospital Beds Needed, Six Months' in df.columns:
            df['Percentage of Available Beds Needed, Six Months'] = (
                df['Hospital Beds Needed, Six Months'] / df['Available Hospital Beds'] * 100
            ).fillna(0)
            
        if 'Available ICU Beds' in df.columns and 'ICU Beds Needed, Six Months' in df.columns:
            df['Percentage of Available ICU Beds Needed, Six Months'] = (
                df['ICU Beds Needed, Six Months'] / df['Available ICU Beds'] * 100
            ).fillna(0)
        
        return self.augment_data(df)

    def create_interaction_features(self, df):
        df['bed_icu_ratio'] = df['Total Hospital Beds'] / df['Total ICU Beds']
        df['population_per_bed'] = df['Adult Population'] / df['Total Hospital Beds']
        df['elderly_ratio'] = df['Population 65+'] / df['Adult Population']
        df['bed_utilization'] = (df['Total Hospital Beds'] - df['Available Hospital Beds']) / df['Total Hospital Beds']
        df['icu_utilization'] = (df['Total ICU Beds'] - df['Available ICU Beds']) / df['Total ICU Beds']
        return df

    def prepare_features(self, df, target_column):
        df = self.create_interaction_features(df)
        
        current_date = pd.Timestamp.now()
        df['month'] = current_date.month
        df['year'] = current_date.year
        df['day_of_week'] = current_date.dayofweek
        
        all_features = [
            'Total Hospital Beds', 'Total ICU Beds', 'Available Hospital Beds',
            'Available ICU Beds', 'Adult Population', 'Population 65+',
            'DURATION OF STAY', 'duration of intensive unit stay', 'DM',
            'HTN', 'CAD', 'OUTCOME', 'mortality_count', 'AQI', 'PM2.5 AVG',
            'NO2 AVG', 'CO AVG', 'MAX TEMP', 'HUMIDITY', 'Age',
            'Billing Amount', 'Length of Stay', 'Unique_Conditions',
            'Unique_Providers', 'month', 'year', 'day_of_week',
            'bed_utilization', 'icu_utilization', 'elderly_ratio',
            'bed_icu_ratio', 'population_per_bed'
        ]
        
        admission_type_features = [col for col in df.columns if col.startswith('Admission_Type_')]
        all_features.extend(admission_type_features)
        
        available_features = [col for col in all_features if col in df.columns]
        
        X = df[available_features]
        y = pd.to_numeric(df[target_column], errors='coerce')
        
        X = X.fillna(X.mean())
        y = y.fillna(y.mean())
        
        self.feature_names = available_features
        return X, y

    def train_model(self, X_train, y_train):
        initial_model = RandomForestRegressor(n_estimators=500, random_state=50)
        initial_model.fit(X_train, y_train)
        
        selector = SelectFromModel(initial_model, prefit=True, threshold='median')
        X_train_reduced = selector.transform(X_train)
        
        self.feature_names = [f for f, s in zip(self.feature_names, selector.get_support()) if s]
        
        self.model = RandomForestRegressor(
            n_estimators=1000,
            random_state=50,
            max_depth=10,
            min_samples_split=5
        )
        
        X_train_scaled = self.scaler.fit_transform(X_train_reduced)
        self.model.fit(X_train_scaled, y_train)

    def evaluate_model(self, X_test, y_test):
        X_test_reduced = X_test[[col for col in self.feature_names if col in X_test.columns]]
        X_test_scaled = self.scaler.transform(X_test_reduced)
        y_pred = self.model.predict(X_test_scaled)
        
        metrics = {
            'MSE': mean_squared_error(y_test, y_pred),
            'RMSE': np.sqrt(mean_squared_error(y_test, y_pred)),
            'MAE': mean_absolute_error(y_test, y_pred),
            'R2': r2_score(y_test, y_pred)
        }
        return metrics

    def predict_resources(self, input_data):
        prediction_input = pd.DataFrame(columns=self.feature_names)
        
        for col in input_data.columns:
            if col in self.feature_names:
                prediction_input[col] = input_data[col]
        
        for col in set(self.feature_names) - set(input_data.columns):
            if col in ['month', 'year', 'day_of_week']:
                current_date = pd.Timestamp.now()
                if col == 'month':
                    prediction_input[col] = current_date.month
                elif col == 'year':
                    prediction_input[col] = current_date.year
                elif col == 'day_of_week':
                    prediction_input[col] = current_date.dayofweek
            elif 'Admission_Type_' in col:
                prediction_input[col] = 1 if col == 'Admission_Type_Emergency' else 0
            else:
                prediction_input[col] = 0
        
        input_scaled = self.scaler.transform(prediction_input)
        predictions = self.model.predict(input_scaled)
        return predictions

    def save_model(self, filepath):
        joblib.dump((self.model, self.scaler, self.feature_names), filepath)

    def load_model(self, filepath):
        self.model, self.scaler, self.feature_names = joblib.load(filepath)