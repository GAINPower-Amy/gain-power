import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { MapPin, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Fix Leaflet icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// A custom icon for the markers
const customIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to recenter map when bounds change
function MapBounds({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [bounds, map]);
  return null;
}

export default function DirectoryMap({ organizations }) {
  // A simple mapping from State abbreviation to rough lat/lng
  // In a real app, you might want a geocoding service or store lat/lng on the Organization entity
  const stateCoordinates = {
    'AL': [32.806671, -86.791130],
    'AK': [61.370716, -152.404419],
    'AZ': [33.729759, -111.431221],
    'AR': [34.969704, -92.373123],
    'CA': [36.116203, -119.681564],
    'CO': [39.059811, -105.311104],
    'CT': [39.059811, -105.311104], // Approximate
    'DE': [41.597782, -72.755371],
    'FL': [27.766279, -81.686783],
    'GA': [33.040619, -83.643074],
    'HI': [21.094318, -157.498337],
    'ID': [44.240459, -114.478828],
    'IL': [40.349457, -88.986137],
    'IN': [39.849426, -86.258278],
    'IA': [39.849426, -86.258278], // Approximate
    'KS': [42.011539, -93.210526],
    'KY': [37.668140, -84.670067],
    'LA': [31.169546, -91.867805],
    'ME': [44.693947, -69.381927],
    'MD': [39.063946, -76.802101],
    'MA': [42.230171, -71.530106],
    'MI': [43.326618, -84.536095],
    'MN': [45.694454, -93.900192],
    'MS': [32.741646, -89.678696],
    'MO': [38.456085, -92.288368],
    'MT': [46.921925, -110.454353],
    'NE': [41.125370, -98.268082],
    'NV': [38.313515, -117.055374],
    'NH': [43.452492, -71.563896],
    'NJ': [39.833851, -74.871826],
    'NM': [34.307144, -106.018066],
    'NY': [40.298904, -74.521011],
    'NC': [35.630066, -79.806419],
    'ND': [47.528912, -99.784012],
    'OH': [40.388783, -82.764915],
    'OK': [47.551493, -101.002012],
    'OR': [44.572021, -122.070938],
    'PA': [41.203323, -77.194527],
    'RI': [43.740845, -71.563896],
    'SC': [33.836082, -81.163727],
    'SD': [44.500000, -100.000000],
    'TN': [33.836082, -81.163727], // Approximate
    'TX': [31.000000, -100.000000],
    'UT': [39.320980, -111.093731],
    'VT': [44.000000, -72.699997],
    'VA': [37.769337, -78.169968],
    'WA': [47.751076, -120.740135],
    'WV': [38.491222, -80.954453],
    'WI': [44.500000, -89.500000],
    'WY': [43.075970, -107.290283],
    'DC': [38.907192, -77.036873]
  };

  // Process organizations to map them to coordinates
  const mappedOrgs = useMemo(() => {
    return organizations.map(org => {
      // Try to extract state from primary_location (e.g. "Washington, DC", "Austin, TX")
      let lat = null;
      let lng = null;

      if (org.primary_location) {
        const parts = org.primary_location.split(',');
        if (parts.length > 1) {
          const stateCode = parts[parts.length - 1].trim().toUpperCase();
          if (stateCoordinates[stateCode]) {
            lat = stateCoordinates[stateCode][0];
            lng = stateCoordinates[stateCode][1];
          }
        }
      }

      // If we couldn't find a coordinate from primary_location, try states_served
      if (!lat && org.states_served && org.states_served.length > 0) {
        const stateCode = org.states_served[0].trim().toUpperCase();
        if (stateCoordinates[stateCode]) {
          lat = stateCoordinates[stateCode][0];
          lng = stateCoordinates[stateCode][1];
        }
      }

      // Add a tiny bit of random jitter so markers in the same state don't perfectly overlap
      if (lat && lng) {
        lat += (Math.random() - 0.5) * 0.5;
        lng += (Math.random() - 0.5) * 0.5;
      }

      return { ...org, lat, lng };
    }).filter(org => org.lat && org.lng);
  }, [organizations]);

  const bounds = useMemo(() => {
    if (mappedOrgs.length === 0) return null;
    const lats = mappedOrgs.map(o => o.lat);
    const lngs = mappedOrgs.map(o => o.lng);
    return [
      [Math.min(...lats), Math.min(...lngs)],
      [Math.max(...lats), Math.max(...lngs)]
    ];
  }, [mappedOrgs]);

  const center = [39.8283, -98.5795]; // Center of US

  if (!mappedOrgs || mappedOrgs.length === 0) {
    return (
      <div className="w-full h-[500px] bg-slate-100 rounded-2xl flex flex-col items-center justify-center border border-slate-200">
        <MapPin className="w-12 h-12 text-slate-300 mb-4" />
        <p className="text-slate-500">No geographic data available for these organizations.</p>
        <p className="text-sm text-slate-400 mt-2">Try adjusting your filters.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[600px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative z-0">
      <MapContainer center={center} zoom={4} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        {bounds && <MapBounds bounds={bounds} />}
        
        {mappedOrgs.map(org => (
          <Marker 
            key={org.id} 
            position={[org.lat, org.lng]}
            icon={customIcon}
          >
            <Popup className="rounded-xl">
              <div className="p-1 min-w-[200px]">
                <div className="flex items-center gap-3 mb-2">
                  {org.logo ? (
                    <img src={org.logo} alt={org.org_name} className="w-10 h-10 rounded-md object-cover border border-slate-200" />
                  ) : (
                    <div className="w-10 h-10 rounded-md bg-slate-100 flex items-center justify-center border border-slate-200">
                      <Building2 className="w-5 h-5 text-slate-400" />
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-sm leading-tight text-slate-900">{org.org_name}</h4>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">{org.org_type.replace(/_/g, ' ')}</p>
                  </div>
                </div>
                {org.tagline && <p className="text-xs text-slate-600 mb-3 line-clamp-2">{org.tagline}</p>}
                <Link to={createPageUrl("OrgProfile") + "?slug=" + org.slug} className="block w-full">
                  <Button size="sm" className="w-full bg-[#144fd9] hover:bg-[#144fd9]/90 text-white h-8 text-xs">
                    View Profile
                  </Button>
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}