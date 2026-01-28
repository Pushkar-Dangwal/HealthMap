import { useQuery } from "@tanstack/react-query";
import { Hospital, Ambulance, Bed, Thermometer } from "lucide-react";
import StatCard from "./StatCard";
import MapView from "./MapView";
import PredictionCard from "./PredictionCard";
import HospitalsTable from "./HospitalsTable";
import RequestForm from "./RequestForm";

const Dashboard: React.FC = () => {
  const { data: statistics } = useQuery({
    queryKey: ['/api/statistics'],
  });

  const { data: hospitals } = useQuery({
    queryKey: ['/api/hospitals'],
  });

  return (
    <>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>
      
      {/* Stats Summary */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard 
          title="Total Hospitals" 
          value={statistics?.totalHospitals || 0} 
          icon={Hospital} 
          color="primary" 
        />
        <StatCard 
          title="Available Hospital Beds" 
          value={statistics?.availableBeds || 0} 
          icon={Bed} 
          color="secondary" 
        />
        <StatCard 
          title="Available ICU Beds" 
          value={statistics?.availableIcuBeds || 0} 
          icon={Thermometer} 
          color="blue" 
        />
        <StatCard 
          title="Available Ambulances" 
          value={statistics?.availableAmbulances || 0} 
          icon={Ambulance} 
          color="yellow" 
        />
      </div>

      {/* Map and Prediction */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-8">
        <MapView hospitals={hospitals || []} />
        <PredictionCard />
      </div>

      {/* Hospitals Table and Request Form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <HospitalsTable hospitals={hospitals || []} />
        <RequestForm />
      </div>
    </>
  );
};

export default Dashboard;
