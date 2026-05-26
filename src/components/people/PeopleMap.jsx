import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';

// Fix leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Mapping of states/abbreviations to coordinates to cluster users properly.
const STATE_CENTERS = {
  "AL": [32.806671, -86.791130], "Alabama": [32.806671, -86.791130],
  "AK": [61.370716, -152.404419], "Alaska": [61.370716, -152.404419],
  "AZ": [33.425510, -111.928001], "Arizona": [33.425510, -111.928001],
  "AR": [34.969704, -92.373123], "Arkansas": [34.969704, -92.373123],
  "CA": [36.116203, -119.681564], "California": [36.116203, -119.681564],
  "CO": [39.059811, -105.311104], "Colorado": [39.059811, -105.311104],
  "CT": [41.597782, -72.755371], "Connecticut": [41.597782, -72.755371],
  "DE": [41.280495, -72.883858], "Delaware": [41.280495, -72.883858],
  "DC": [38.907192, -77.036873], "District of Columbia": [38.907192, -77.036873],
  "FL": [27.766279, -81.686783], "Florida": [27.766279, -81.686783],
  "GA": [32.165622, -82.900078], "Georgia": [32.165622, -82.900078],
  "HI": [21.094318, -157.498337], "Hawaii": [21.094318, -157.498337],
  "ID": [44.240459, -114.478828], "Idaho": [44.240459, -114.478828],
  "IL": [40.349457, -88.986137], "Illinois": [40.349457, -88.986137],
  "IN": [39.849426, -89.258385], "Indiana": [39.849426, -89.258385],
  "IA": [41.602802, -93.609192], "Iowa": [41.602802, -93.609192],
  "KS": [42.011539, -93.210526], "Kansas": [42.011539, -93.210526],
  "KY": [37.668140, -84.670067], "Kentucky": [37.668140, -84.670067],
  "LA": [31.169546, -91.867805], "Louisiana": [31.169546, -91.867805],
  "ME": [44.693947, -69.381927], "Maine": [44.693947, -69.381927],
  "MD": [39.063946, -76.802101], "Maryland": [39.063946, -76.802101],
  "MA": [42.230171, -71.530106], "Massachusetts": [42.230171, -71.530106],
  "MI": [43.326618, -84.536095], "Michigan": [43.326618, -84.536095],
  "MN": [45.694454, -93.900192], "Minnesota": [45.694454, -93.900192],
  "MS": [32.741646, -89.678696], "Mississippi": [32.741646, -89.678696],
  "MO": [38.456085, -92.288368], "Missouri": [38.456085, -92.288368],
  "MT": [46.921925, -110.454353], "Montana": [46.921925, -110.454353],
  "NE": [41.125370, -98.268082], "Nebraska": [41.125370, -98.268082],
  "NV": [38.313515, -117.055374], "Nevada": [38.313515, -117.055374],
  "NH": [43.452492, -71.563896], "New Hampshire": [43.452492, -71.563896],
  "NJ": [40.298904, -74.521011], "New Jersey": [40.298904, -74.521011],
  "NM": [34.840515, -106.248482], "New Mexico": [34.840515, -106.248482],
  "NY": [42.165726, -74.948051], "New York": [42.165726, -74.948051],
  "NC": [35.630066, -79.806419], "North Carolina": [35.630066, -79.806419],
  "ND": [47.528912, -99.784012], "North Dakota": [47.528912, -99.784012],
  "OH": [40.388783, -82.764915], "Ohio": [40.388783, -82.764915],
  "OK": [35.565342, -96.928917], "Oklahoma": [35.565342, -96.928917],
  "OR": [44.572021, -122.070938], "Oregon": [44.572021, -122.070938],
  "PA": [40.590752, -77.209755], "Pennsylvania": [40.590752, -77.209755],
  "RI": [41.680893, -71.511780], "Rhode Island": [41.680893, -71.511780],
  "SC": [33.856892, -80.945007], "South Carolina": [33.856892, -80.945007],
  "SD": [44.299782, -99.438828], "South Dakota": [44.299782, -99.438828],
  "TN": [35.747845, -86.692345], "Tennessee": [35.747845, -86.692345],
  "TX": [31.054487, -97.563461], "Texas": [31.054487, -97.563461],
  "UT": [40.150032, -111.862434], "Utah": [40.150032, -111.862434],
  "VT": [44.045876, -72.710686], "Vermont": [44.045876, -72.710686],
  "VA": [37.769337, -78.169968], "Virginia": [37.769337, -78.169968],
  "WA": [47.400902, -121.490494], "Washington": [47.400902, -121.490494],
  "WV": [38.491226, -80.945633], "West Virginia": [38.491226, -80.945633],
  "WI": [44.268543, -89.616508], "Wisconsin": [44.268543, -89.616508],
  "WY": [42.755966, -107.302490], "Wyoming": [42.755966, -107.302490]
};

function getCoordinates(locationStr, index) {
  if (!locationStr) return null;
  const locParts = locationStr.toLowerCase().split(/[\s,]+/);
  
  for (const [state, coords] of Object.entries(STATE_CENTERS)) {
    const stateLower = state.toLowerCase();
    const isAbbr = state.length === 2 && locParts.includes(stateLower);
    const isFull = state.length > 2 && locationStr.toLowerCase().includes(stateLower);
    
    if (isAbbr || isFull) {
      // Add deterministic pseudo-random offset based on index to scatter markers naturally
      const offsetLat = Math.sin(index * 123.45) * 0.8;
      const offsetLng = Math.cos(index * 123.45) * 0.8;
      return [coords[0] + offsetLat, coords[1] + offsetLng];
    }
  }
  return null;
}

export default function PeopleMap({ members }) {
  const membersWithCoords = useMemo(() => {
    return members
      .map((m, i) => ({
        ...m,
        coords: getCoordinates(m.location, i)
      }))
      .filter(m => m.coords !== null);
  }, [members]);

  return (
    <div className="w-full h-[600px] bg-slate-100 rounded-2xl overflow-hidden border border-black/10 shadow-sm relative z-0">
      <MapContainer 
        center={[39.8283, -98.5795]} 
        zoom={4} 
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {membersWithCoords.map((member, idx) => (
          <Marker key={member.id || idx} position={member.coords}>
            <Popup className="rounded-xl p-0 overflow-hidden min-w-[200px]">
              <div className="flex flex-col m-[-1px]">
                <div className="flex items-center gap-3 p-3">
                  <div className="w-10 h-10 rounded-full bg-black/5 overflow-hidden flex shrink-0 items-center justify-center">
                    {member.headshot ? (
                      <img src={member.headshot} alt={member.full_name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-bold text-black/40">{member.full_name?.[0]}</span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm m-0 leading-tight">{member.full_name}</h4>
                    {member.current_title && (
                      <p className="text-xs text-black/60 m-0 mt-0.5 leading-tight">{member.current_title}</p>
                    )}
                  </div>
                </div>
                
                <div className="px-3 pb-3">
                  {member.location && (
                    <p className="text-[10px] text-black/50 flex items-center gap-1 mb-1 m-0">
                      <MapPin className="w-3 h-3" /> {member.location}
                    </p>
                  )}
                  {member.congressional_district && (
                    <p className="text-[10px] text-black/50 flex items-center gap-1 mb-2 m-0 font-medium">
                       District: {member.congressional_district}
                    </p>
                  )}
                  <Link 
                    to={`/profile/${encodeURIComponent(member.user_email)}`}
                    className="mt-2 block text-center bg-black text-white text-xs py-1.5 rounded-lg font-medium hover:bg-black/80 transition-colors"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      <div className="absolute bottom-4 left-4 z-[400] bg-white/90 backdrop-blur px-3 py-2 rounded-lg border shadow-sm text-xs font-medium">
        Showing {membersWithCoords.length} plotted members
      </div>
    </div>
  );
}