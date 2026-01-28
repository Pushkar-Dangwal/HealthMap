import { useState } from "react";
import { Hospital } from "@shared/schema";
import SearchFilter from "./SearchFilter";

interface HospitalsTableProps {
  hospitals: Hospital[];
  standalone?: boolean;
}

const HospitalsTable: React.FC<HospitalsTableProps> = ({ hospitals, standalone = false }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [resourceFilter, setResourceFilter] = useState("all");

  const filteredHospitals = hospitals.filter(hospital => {
    const matchesSearch = hospital.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (hospital.address && hospital.address.toLowerCase().includes(searchTerm.toLowerCase()));
    
    let matchesResource = true;
    if (resourceFilter && resourceFilter !== 'all') {
      switch (resourceFilter) {
        case 'beds':
          matchesResource = hospital.availableBeds > 0;
          break;
        case 'icu':
          matchesResource = hospital.availableIcuBeds > 0;
          break;
        case 'ambulances':
          matchesResource = hospital.availableAmbulances > 0;
          break;
        case 'oxygen':
          matchesResource = hospital.hasOxygenSupply;
          break;
      }
    }
    
    return matchesSearch && matchesResource;
  });

  const getStatusBadge = (hospital: Hospital) => {
    if (hospital.availableBeds === 0 || hospital.status === 'full') {
      return (
        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
          Full
        </span>
      );
    } else if (hospital.availableBeds <= hospital.totalBeds * 0.2 || hospital.status === 'limited') {
      return (
        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
          Limited
        </span>
      );
    } else {
      return (
        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
          Available
        </span>
      );
    }
  };

  return (
    <div className={`bg-white overflow-hidden shadow rounded-lg ${standalone ? 'max-w-7xl mx-auto' : ''}`}>
      <div className="px-4 py-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-3">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Nearby Hospitals</h3>
          <SearchFilter 
            searchTerm={searchTerm}
            resourceFilter={resourceFilter}
            onSearchChange={setSearchTerm}
            onResourceFilterChange={setResourceFilter}
          />
        </div>
        <div className="max-h-96 overflow-y-auto">
          {filteredHospitals.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Available Beds</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Available ICU</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredHospitals.map((hospital, index) => (
                  <tr key={hospital.id || index}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{hospital.name}</div>
                      <div className="text-sm text-gray-500">{hospital.distance ? `${hospital.distance.toFixed(1)} miles away` : ''}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{hospital.availableBeds} / {hospital.totalBeds}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{hospital.availableIcuBeds} / {hospital.totalIcuBeds}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(hospital)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-6 text-center text-gray-500">
              No hospitals found matching your search criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HospitalsTable;
