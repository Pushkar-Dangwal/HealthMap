import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Hospital } from '@/shared/schema';

interface MapViewProps {
  hospitals?: Hospital[];
  standalone?: boolean;
}

const MapView: React.FC<MapViewProps> = ({ hospitals = [], standalone = false }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map if it doesn't exist
    if (!leafletMap.current) {
      // Set default view to San Francisco or a central US location if no hospitals
      leafletMap.current = L.map(mapRef.current).setView([37.7749, -122.4194], 11);

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(leafletMap.current);
    }

    // Clear existing markers
    leafletMap.current.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.CircleMarker) {
        leafletMap.current?.removeLayer(layer);
      }
    });

    // Add markers for hospitals
    hospitals.forEach(hospital => {
      if (hospital.latitude && hospital.longitude) {
        // Choose marker color based on status
        let markerColor = '#10B981'; // green for available
        if (hospital.availableBeds === 0 || hospital.status === 'full') {
          markerColor = '#EF4444'; // red for full
        } else if (hospital.availableBeds <= hospital.totalBeds * 0.2 || hospital.status === 'limited') {
          markerColor = '#F59E0B'; // orange/yellow for limited
        }
        
        const marker = L.circleMarker([hospital.latitude, hospital.longitude], {
          radius: 8,
          fillColor: markerColor,
          color: '#fff',
          weight: 1,
          opacity: 1,
          fillOpacity: 0.8
        }).addTo(leafletMap.current!);
        
        // Add a popup with hospital info
        const status = hospital.status || (hospital.availableBeds === 0 ? 'Full' : 
                                          hospital.availableBeds <= hospital.totalBeds * 0.2 ? 'Limited' : 'Available');
        
        marker.bindPopup(`
          <div class="text-sm">
            <div class="font-bold">${hospital.name}</div>
            <div class="mt-1">Hospital Beds: ${hospital.availableBeds}/${hospital.totalBeds}</div>
            <div>ICU Beds: ${hospital.availableIcuBeds}/${hospital.totalIcuBeds}</div>
            <div class="mt-1">
              <span class="px-2 py-1 text-xs rounded-full 
                ${status === 'Available' ? 'bg-green-100 text-green-800' : 
                  status === 'Limited' ? 'bg-yellow-100 text-yellow-800' : 
                  'bg-red-100 text-red-800'}">
                ${status}
              </span>
            </div>
          </div>
        `);
      }
    });

    // If we have hospitals with coordinates, adjust the map view
    if (hospitals.length > 0 && hospitals.some(h => h.latitude && h.longitude)) {
      const validHospitals = hospitals.filter(h => h.latitude && h.longitude);
      const lats = validHospitals.map(h => h.latitude!);
      const lngs = validHospitals.map(h => h.longitude!);
      
      if (lats.length > 0 && lngs.length > 0) {
        const bounds = L.latLngBounds(
          validHospitals.map(h => [h.latitude!, h.longitude!] as L.LatLngTuple)
        );
        leafletMap.current.fitBounds(bounds, { padding: [30, 30] });
      }
    }

    // Cleanup function
    return () => {
      // We don't destroy the map unless the component unmounts
      // This prevents the map from being recreated unnecessarily
    };
  }, [hospitals]);

  // Update map size when window resizes
  useEffect(() => {
    const handleResize = () => {
      if (leafletMap.current) {
        leafletMap.current.invalidateSize();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className={`bg-white overflow-hidden shadow rounded-lg ${standalone ? 'max-w-7xl mx-auto' : ''}`}>
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">Hospital Locations</h3>
        <div className="mt-2">
          <div 
            ref={mapRef} 
            className="h-96 w-full rounded-md border border-gray-200"
          ></div>
        </div>
      </div>
    </div>
  );
};

export default MapView;
