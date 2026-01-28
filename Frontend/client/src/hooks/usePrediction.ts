import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface PredictionInput {
  totalHospitalBeds: number;
  availableHospitalBeds: number;
  totalICUBeds: number;
  availableICUBeds: number;
  adultPopulation: number;
  elderlyPopulation: number;
}

export function usePrediction() {
  const [hospitalBedsPrediction, setHospitalBedsPrediction] = useState<number | null>(null);
  const [icuBedsPrediction, setIcuBedsPrediction] = useState<number | null>(null);

  const hospitalBedsMutation = useMutation({
    mutationFn: async (data: PredictionInput) => {
      // Create object in the format expected by the Flask API
      const payload = [{
        "Total Hospital Beds": data.totalHospitalBeds,
        "Available Hospital Beds": data.availableHospitalBeds,
        "Total ICU Beds": data.totalICUBeds,
        "Available ICU Beds": data.availableICUBeds,
        "Adult Population": data.adultPopulation,
        "Population 65+": data.elderlyPopulation
      }];
      
      // Send request to the correct endpoint matching Flask app
      const result = await fetch("http://127.0.0.1:5000/predict/hospital_beds", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const resultData = await result.json();
      return resultData;
    },
    onSuccess: (data) => {
      // Flask API response format is [123]
      if (Array.isArray(data) && data.length > 0) {
        setHospitalBedsPrediction(Math.round(data[0]));
      }
    }
  });


  const icuBedsMutation = useMutation({
    mutationFn: async (data: PredictionInput) => {
      // Create object in the format expected by the Flask API
      const payload = [{
        "Total Hospital Beds": data.totalHospitalBeds,
        "Available Hospital Beds": data.availableHospitalBeds,
        "Total ICU Beds": data.totalICUBeds,
        "Available ICU Beds": data.availableICUBeds,
        "Adult Population": data.adultPopulation,
        "Population 65+": data.elderlyPopulation
      }];
      
      // Send request to the correct endpoint matching Flask app
      const result = await fetch("http://127.0.0.1:5000/predict/icu_beds", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const dataNeeded = await result.json();
      console.log("ICU Beds Prediction Response:", dataNeeded);
      return dataNeeded;
    },
    onSuccess: (data) => {
      // Flask API response format is [123]
      if (Array.isArray(data) && data.length > 0) {
        setIcuBedsPrediction(Math.round(data[0]));
      }
    }
  });

  return {
    predictHospitalBeds: hospitalBedsMutation.mutate,
    predictICUBeds: icuBedsMutation.mutate,
    hospitalBedsPrediction,
    icuBedsPrediction,
    isPredicting: hospitalBedsMutation.isPending || icuBedsMutation.isPending,
    error: hospitalBedsMutation.error || icuBedsMutation.error
  };
}