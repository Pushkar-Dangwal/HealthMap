import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import HospitalsTable from "@/components/HospitalsTable";
import SearchFilter from "@/components/SearchFilter";
import { Hospital } from "@shared/schema";

const SearchHospitalsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [resourceFilter, setResourceFilter] = useState("all");

  const { data: hospitals, isLoading, error } = useQuery<Hospital[]>({
    queryKey: ['/api/hospitals'],
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Search Hospitals</h1>
      
      <div className="mb-6">
        <SearchFilter
          searchTerm={searchTerm}
          resourceFilter={resourceFilter}
          onSearchChange={setSearchTerm}
          onResourceFilterChange={setResourceFilter}
        />
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-96 bg-white rounded-lg shadow">
          <p className="text-gray-500">Loading hospital data...</p>
        </div>
      ) : error ? (
        <div className="flex justify-center items-center h-96 bg-white rounded-lg shadow">
          <p className="text-red-500">Error loading hospital data</p>
        </div>
      ) : hospitals ? (
        <HospitalsTable hospitals={hospitals} standalone={true} />
      ) : (
        <div className="flex justify-center items-center h-96 bg-white rounded-lg shadow">
          <p className="text-gray-500">No hospital data available.</p>
        </div>
      )}
    </div>
  );
};

export default SearchHospitalsPage;
