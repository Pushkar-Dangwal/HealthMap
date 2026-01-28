import PredictionCard from "@/components/PredictionCard";

const PredictionsPage: React.FC = () => {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Resource Predictions</h1>
      <div className="max-w-3xl mx-auto">
        <PredictionCard />
        
        <div className="mt-8 bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">About Predictions</h2>
          <p className="mb-4">
            This prediction model uses machine learning to forecast hospital resource needs based on historical data and current healthcare metrics.
          </p>
          <h3 className="text-lg font-medium mb-2">How it works</h3>
          <ul className="list-disc pl-5 space-y-1 mb-4">
            <li>Input your current hospital capacity and demographic data</li>
            <li>Our model analyzes patterns in resource utilization</li>
            <li>Predictions are made for a 6-month timeframe</li>
            <li>Results help with proactive resource planning</li>
          </ul>
          <h3 className="text-lg font-medium mb-2">Key factors in predictions</h3>
          <ul className="list-disc pl-5 space-y-1">
            <li>Current bed utilization rates</li>
            <li>ICU capacity and usage</li>
            <li>Demographic information (especially elderly population ratios)</li>
            <li>Seasonal health trends</li>
            <li>Regional health statistics</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PredictionsPage;
