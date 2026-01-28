import { useQuery } from "@tanstack/react-query";
import MapView from "@/components/MapView";
import { Hospital } from "@shared/schema";

const MapViewPage: React.FC = () => {
  const { data: hospitals, isLoading, error } = useQuery({
    queryKey: ['/api/hospitals'],
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Hospital Map</h1>
      {isLoading ? (
        <div className="flex justify-center items-center h-96 bg-white rounded-lg shadow">
          <p className="text-gray-500">Loading hospital data...</p>
        </div>
      ) : error ? (
        <div className="flex justify-center items-center h-96 bg-white rounded-lg shadow">
          <p className="text-red-500">Error loading hospital data</p>
        </div>
      ) : (
        <MapView hospitals={hospitals as Hospital[]} standalone={true} />
      )}
    </div>
  );
};

export default MapViewPage;
