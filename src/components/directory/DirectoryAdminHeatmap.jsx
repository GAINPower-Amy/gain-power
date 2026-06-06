import React, { useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const STATE_CENTERS = {
  "AL": [32.806671, -86.791130],
  "AK": [61.370716, -152.404419],
  "AZ": [33.425510, -111.928001],
  "AR": [34.969704, -92.373123],
  "CA": [36.116203, -119.681564],
  "CO": [39.059811, -105.311104],
  "CT": [41.597782, -72.755371],
  "DE": [39.158168, -75.524368],
  "DC": [38.907192, -77.036873],
  "FL": [27.766279, -81.686783],
  "GA": [32.165622, -82.900078],
  "HI": [21.094318, -157.498337],
  "ID": [44.240459, -114.478828],
  "IL": [40.349457, -88.986137],
  "IN": [39.849426, -89.258385],
  "IA": [41.602802, -93.609192],
  "KS": [39.011902, -98.484246],
  "KY": [37.839333, -84.270018],
  "LA": [31.169546, -91.867805],
  "ME": [44.693947, -69.381927],
  "MD": [39.045753, -76.641273],
  "MA": [42.230171, -71.530106],
  "MI": [43.326618, -84.536095],
  "MN": [45.694454, -93.900192],
  "MS": [32.741646, -89.678696],
  "MO": [38.456085, -92.288368],
  "MT": [46.921925, -110.454353],
  "NE": [41.125370, -98.268082],
  "NV": [38.313515, -117.055374],
  "NH": [43.452492, -71.563896],
  "NJ": [40.298904, -74.521011],
  "NM": [34.840515, -106.248482],
  "NY": [42.165726, -74.948051],
  "NC": [35.630066, -79.806419],
  "ND": [47.528912, -99.784012],
  "OH": [40.388783, -82.764915],
  "OK": [35.565342, -96.928917],
  "OR": [44.572021, -122.070938],
  "PA": [40.590752, -77.209755],
  "RI": [41.680893, -71.511780],
  "SC": [33.856892, -80.945007],
  "SD": [44.299782, -99.438828],
  "TN": [35.747845, -86.692345],
  "TX": [31.054487, -97.563461],
  "UT": [40.150032, -111.862434],
  "VT": [44.045876, -72.710686],
  "VA": [37.769337, -78.169968],
  "WA": [47.400902, -121.490494],
  "WV": [38.491226, -80.945633],
  "WI": [44.268543, -89.616508],
  "WY": [42.755966, -107.302490]
};

export default function DirectoryAdminHeatmap({ organizations }) {
  const stateCounts = useMemo(() => {
    const counts = {};
    Object.keys(STATE_CENTERS).forEach(k => counts[k] = 0);

    organizations.forEach(org => {
      let orgStates = new Set();
      if (org.primary_location) {
        const parts = org.primary_location.split(',');
        if (parts.length > 1) {
          const s = parts[parts.length - 1].trim().toUpperCase();
          if (counts[s] !== undefined) orgStates.add(s);
        }
      }
      if (Array.isArray(org.states_served)) {
        org.states_served.forEach(s => {
          if (counts[s] !== undefined) orgStates.add(s);
        });
      }
      
      orgStates.forEach(s => {
        counts[s] += 1;
      });
    });

    return counts;
  }, [organizations]);

  const maxCount = Math.max(...Object.values(stateCounts), 1);

  return (
    <div className="w-full h-[600px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative z-0">
      <div className="absolute top-4 right-4 z-[400] bg-white/90 backdrop-blur px-4 py-3 rounded-xl border border-slate-200 shadow-lg w-64 pointer-events-none">
        <h4 className="font-bold text-sm text-slate-900 mb-2 flex items-center gap-2">
          Coverage Density
        </h4>
        <p className="text-xs text-slate-500 mb-3 leading-relaxed">
          Organizations per state based on primary location and states served.
        </p>
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
          <span>0</span>
          <span>{maxCount} Orgs</span>
        </div>
        <div className="w-full h-2 rounded-full bg-gradient-to-r from-orange-100 to-orange-600" />
      </div>

      <MapContainer center={[39.8283, -98.5795]} zoom={4} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        {Object.entries(stateCounts).map(([state, count]) => {
          if (count === 0) return null;
          
          const coords = STATE_CENTERS[state];
          if (!coords) return null;

          const intensity = count / maxCount;
          const radius = 10 + (intensity * 35);
          
          return (
            <CircleMarker
              key={state}
              center={coords}
              radius={radius}
              fillColor="#ea580c" // orange-600
              color="#ffffff"
              weight={1.5}
              opacity={1}
              fillOpacity={0.4 + (intensity * 0.5)}
            >
              <Tooltip className="custom-tooltip">
                <div className="text-center p-1">
                  <div className="font-bold text-slate-900 text-sm mb-0.5">{state}</div>
                  <div className="text-xs text-orange-700 font-medium">{count} Organization{count !== 1 ? 's' : ''}</div>
                </div>
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}