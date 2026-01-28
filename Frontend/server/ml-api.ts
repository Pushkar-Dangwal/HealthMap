import { Request, Response } from "express";
import axios from "axios";

const ML_API_URL = "http://localhost:8000"; // Flask API URL

// Type for ML model request
type PredictionType = "hospital_beds" | "icu_beds";

/**
 * Function to handle ML API calls based on prediction type
 * @param predictionType Type of prediction to request from the ML API
 */
export function handleML(predictionType: PredictionType) {
  return async (req: Request, res: Response) => {
    try {
      // Build endpoint based on prediction type
      let endpoint = "";
      if (predictionType === "hospital_beds") {
        endpoint = `${ML_API_URL}/predict/hospital_beds`;
      } else if (predictionType === "icu_beds") {
        endpoint = `${ML_API_URL}/predict/icu_beds`;
      } else {
        return res.status(400).json({ error: "Invalid prediction type" });
      }

      // Forward the request to the Flask ML API
      const mlResponse = await axios.post(endpoint, req.body);
      
      // Return the prediction result (should be in format [123])
      return res.json(mlResponse.data);
    } catch (error) {
      console.error("ML API Error:", error);
      
      // If the ML API is not available, simulate a response for development
      // This is temporary until the ML API is properly set up
      if (process.env.NODE_ENV === "development") {
        console.log("Development mode: returning mock prediction response");
        
        // Return a simulated prediction (around 150 beds +/- 20%)
        const mockPrediction = Math.round(150 + (Math.random() * 60 - 30));
        return res.json([mockPrediction]);
      }
      
      // In production, return an error
      return res.status(500).json({ 
        error: "Failed to get prediction from ML API",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  };
}
