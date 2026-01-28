import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bed, Thermometer, AlertCircle } from "lucide-react";
import { usePrediction } from "@/hooks/usePrediction";
import { toast } from "@/hooks/use-toast";

const PredictionCard: React.FC = () => {
  // Form state
  const [formData, setFormData] = useState({
    totalHospitalBeds: 350,
    availableHospitalBeds: 120,
    totalICUBeds: 100,
    availableICUBeds: 25,
    adultPopulation: 500000,
    elderlyPopulation: 100000
  });

  // Get prediction functions
  const { 
    predictHospitalBeds, 
    predictICUBeds, 
    hospitalBedsPrediction, 
    icuBedsPrediction, 
    isPredicting,
    error 
  } = usePrediction();

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: Number(value)
    }));
  };

  // Handle hospital beds prediction
  const handlePredictHospitalBeds = async () => {
    try {
      await predictHospitalBeds(formData);
      toast({
        title: "Prediction complete",
        description: "Hospital beds prediction has been calculated.",
      });
    } catch (error) {
      console.error("Hospital beds prediction error:", error);
      toast({
        title: "Prediction failed",
        description: "There was an error predicting hospital beds.",
        variant: "destructive"
      });
    }
  };

  // Handle ICU beds prediction
  const handlePredictICUBeds = async () => {
    try {
      await predictICUBeds(formData);
      toast({
        title: "Prediction complete",
        description: "ICU beds prediction has been calculated.",
      });
    } catch (error) {
      console.error("ICU beds prediction error:", error);
      toast({
        title: "Prediction failed",
        description: "There was an error predicting ICU beds.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="bg-white overflow-hidden shadow-md rounded-lg border border-gray-200">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">Resource Prediction</h3>
        <p className="mt-1 text-sm text-gray-500">
          Predict future resource needs based on current data and population metrics
        </p>
        
        {error && (
          <div className="mt-4 p-3 bg-red-50 rounded-md border border-red-200 flex items-start">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800">Error making prediction</p>
              <p className="text-sm text-red-700">{error instanceof Error ? error.message : "Unknown error"}</p>
            </div>
          </div>
        )}
        
        <div className="mt-4">
          <div className="grid grid-cols-1 gap-6">
            {/* Input Form */}
            <div className="bg-gray-50 p-4 rounded-md border border-gray-100">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Input Parameters</h4>
              <div className="grid grid-cols-1 gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="totalHospitalBeds" className="block text-sm font-medium text-gray-700">
                      Total Hospital Beds
                    </label>
                    <Input
                      type="number"
                      id="totalHospitalBeds"
                      name="totalHospitalBeds"
                      value={formData.totalHospitalBeds}
                      onChange={handleInputChange}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="availableHospitalBeds" className="block text-sm font-medium text-gray-700">
                      Available Hospital Beds
                    </label>
                    <Input
                      type="number"
                      id="availableHospitalBeds"
                      name="availableHospitalBeds"
                      value={formData.availableHospitalBeds}
                      onChange={handleInputChange}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="totalICUBeds" className="block text-sm font-medium text-gray-700">
                      Total ICU Beds
                    </label>
                    <Input
                      type="number"
                      id="totalICUBeds"
                      name="totalICUBeds"
                      value={formData.totalICUBeds}
                      onChange={handleInputChange}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="availableICUBeds" className="block text-sm font-medium text-gray-700">
                      Available ICU Beds
                    </label>
                    <Input
                      type="number"
                      id="availableICUBeds"
                      name="availableICUBeds"
                      value={formData.availableICUBeds}
                      onChange={handleInputChange}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="adultPopulation" className="block text-sm font-medium text-gray-700">
                      Adult Population
                    </label>
                    <Input
                      type="number"
                      id="adultPopulation"
                      name="adultPopulation"
                      value={formData.adultPopulation}
                      onChange={handleInputChange}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="elderlyPopulation" className="block text-sm font-medium text-gray-700">
                      Population 65+
                    </label>
                    <Input
                      type="number"
                      id="elderlyPopulation"
                      name="elderlyPopulation"
                      value={formData.elderlyPopulation}
                      onChange={handleInputChange}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex flex-col sm:flex-row justify-between gap-3">
              <Button
                onClick={handlePredictHospitalBeds}
                disabled={isPredicting}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Bed className="mr-2 h-4 w-4" />
                {isPredicting ? 'Calculating...' : 'Predict Hospital Beds'}
              </Button>
              <Button
                onClick={handlePredictICUBeds}
                disabled={isPredicting}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <Thermometer className="mr-2 h-4 w-4" />
                {isPredicting ? 'Calculating...' : 'Predict ICU Beds'}
              </Button>
            </div>

            {/* Prediction Results */}
            <div className="bg-white p-4 rounded-md border border-gray-200 shadow-sm">
              <h4 className="text-md font-medium text-gray-700 mb-3">Prediction Results (6 months)</h4>
              <div className="grid grid-cols-1 gap-3">
                <div className="flex justify-between items-center bg-blue-50 p-3 rounded-md">
                  <span className="text-sm font-medium text-gray-700">Predicted Hospital Beds Needed:</span>
                  <span className="text-lg font-semibold text-blue-700">
                    {hospitalBedsPrediction !== null ? hospitalBedsPrediction : '-'}
                  </span>
                </div>
                <div className="flex justify-between items-center bg-indigo-50 p-3 rounded-md">
                  <span className="text-sm font-medium text-gray-700">Predicted ICU Beds Needed:</span>
                  <span className="text-lg font-semibold text-indigo-700">
                    {icuBedsPrediction !== null ? icuBedsPrediction : '-'}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-2 flex items-start">
                  <svg className="h-4 w-4 text-gray-400 mr-1 mt-0.5 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>
                    Predictions based on current utilization patterns, regional health trends, and demographic data. Results represent estimated needs for the next 6 months.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionCard;