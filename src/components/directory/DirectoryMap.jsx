import React, { useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { MapPin, Building2, User } from 'lucide-react';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const STATE_CENTERS = {
  "AL": [32.806671, -86.791130], "Alabama": [32.806671, -86.791130],
  "AK": [61.370716, -152.404419], "Alaska": [61.370716, -152.404419],
  "AZ": [33.425510, -111.928001], "Arizona": [33.425510, -111.928001],
  "AR": [34.969704, -92.373123], "Arkansas": [34.969704, -92.373123],
  "CA": [36.116203, -119.681564], "California": [36.116203, -119.681564],
  "CO": [39.059811, -105.311104], "Colorado": [39.059811, -105.311104],
  "CT": [41.597782, -72.755371], "Connecticut": [41.597782, -72.755371],
  "DE": [39.158168, -75.524368], "Delaware": [39.158168, -75.524368],
  "DC": [38.907192, -77.036873], "District of Columbia": [38.907192, -77.036873],
  "FL": [27.766279, -81.686783], "Florida": [27.766279, -81.686783],
  "GA": [32.165622, -82.900078], "Georgia": [32.165622, -82.900078],
  "HI": [21.094318, -157.498337], "Hawaii": [21.094318, -157.498337],
  "ID": [44.240459, -114.478828], "Idaho": [44.240459, -114.478828],
  "IL": [40.349457, -88.986137], "Illinois": [40.349457, -88.986137],
  "IN": [39.849426, -89.258385], "Indiana": [39.849426, -89.258385],
  "IA": [41.602802, -93.609192], "Iowa": [41.602802, -93.609192],
  "KS": [39.011902, -98.484246], "Kansas": [39.011902, -98.484246],
  "KY": [37.839333, -84.270018], "Kentucky": [37.839333, -84.270018],
  "LA": [31.169546, -91.867805], "Louisiana": [31.169546, -91.867805],
  "ME": [44.693947, -69.381927], "Maine": [44.693947, -69.381927],
  "MD": [39.045753, -76.641273], "Maryland": [39.045753, -76.641273],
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
      const offsetLat = Math.sin(index * 123.45) * 1.5;
      const offsetLng = Math.cos(index * 123.45) * 1.5;
      return [coords[0] + offsetLat, coords[1] + offsetLng];
    }
  }
  return null;
}

const CATEGORIES = {
  CONSULTANTS: { id: 'consultants', label: 'Consultants & Firms', color: '#144fd9' }, 
  C3: { id: 'c3', label: 'C3s / Voter Ed', color: '#00bf63' }, 
  ADVOCACY: { id: 'advocacy', label: 'Advocacy Orgs (C4s)', color: '#eb00b0' }, 
  PARTY: { id: 'party', label: 'Party Committees', color: '#f97316' }, 
  CAMPAIGNS: { id: 'campaigns', label: 'Candidate Campaigns', color: '#ef4444' }, 
  ELECTED: { id: 'elected', label: 'Elected Leaders', color: '#eab308' }, 
};

const createCustomIcon = (color) => {
  return new L.DivIcon({
    html: `<div style="background-color: ${color}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
    className: 'custom-leaflet-icon',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -8],
  });
};

const ICONS = {
  [CATEGORIES.CONSULTANTS.id]: createCustomIcon(CATEGORIES.CONSULTANTS.color),
  [CATEGORIES.C3.id]: createCustomIcon(CATEGORIES.C3.color),
  [CATEGORIES.ADVOCACY.id]: createCustomIcon(CATEGORIES.ADVOCACY.color),
  [CATEGORIES.PARTY.id]: createCustomIcon(CATEGORIES.PARTY.color),
  [CATEGORIES.CAMPAIGNS.id]: createCustomIcon(CATEGORIES.CAMPAIGNS.color),
  [CATEGORIES.ELECTED.id]: createCustomIcon(CATEGORIES.ELECTED.color),
  'other': createCustomIcon('#94a3b8')
};

function getOrgCategory(org) {
  if (org.org_type === 'candidate_campaign') return CATEGORIES.CAMPAIGNS.id;
  if (org.org_type === 'party_committee') return CATEGORIES.PARTY.id;
  if (org.legal_structure === '501c3' || org.org_type === 'voter_education_registration') return CATEGORIES.C3.id;
  if (org.legal_structure === '501c4' || org.org_type === 'nonprofit_advocacy' || org.org_type === 'pac_super_pac') return CATEGORIES.ADVOCACY.id;
  
  const vendorTypes = ['political_consulting', 'tech_data_vendor', 'creative_media_vendor', 'legal_compliance_accounting', 'fundraising_vendor', 'field_organizing_vendor', 'training_coaching'];
  if (vendorTypes.includes(org.org_type) || org.legal_structure === 'for_profit') return CATEGORIES.CONSULTANTS.id;

  return 'other';
}

export default function DirectoryMap({ organizations }) {
  const [activeFilters, setActiveFilters] = useState(
    Object.values(CATEGORIES).reduce((acc, cat) => ({ ...acc, [cat.id]: true }), {})
  );

  const toggleFilter = (id) => {
    setActiveFilters(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const { data: members = [] } = useQuery({
    queryKey: ["map-elected-leaders"],
    queryFn: () => base44.entities.MemberProfile.filter({ is_honorary_leadership: true }),
  });

  const markers = useMemo(() => {
    let list = [];
    
    organizations.forEach((org, i) => {
      const categoryId = getOrgCategory(org);
      if (categoryId !== 'other' && !activeFilters[categoryId]) return;
      if (categoryId === 'other') return; 

      const locationStr = org.primary_location || (org.states_served && org.states_served[0]);
      const coords = getCoordinates(locationStr, i);
      
      if (coords) {
        list.push({
          id: `org-${org.id}`,
          type: 'org',
          categoryId,
          coords,
          data: org,
          title: org.org_name,
          subtitle: org.org_type?.replace(/_/g, ' ') || '',
          location: locationStr
        });
      }
    });

    if (activeFilters[CATEGORIES.ELECTED.id]) {
      members.forEach((member, i) => {
        const coords = getCoordinates(member.location, i + 10000);
        if (coords) {
          list.push({
            id: `member-${member.id}`,
            type: 'member',
            categoryId: CATEGORIES.ELECTED.id,
            coords,
            data: member,
            title: member.full_name,
            subtitle: member.current_title || 'Elected Leader',
            location: member.location
          });
        }
      });
    }

    return list;
  }, [organizations, members, activeFilters]);

  const center = [39.8283, -98.5795]; 

  return (
    <div className="w-full h-[600px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative z-0 flex flex-col md:flex-row">
      <div className="w-full md:w-64 bg-white border-r border-slate-200 z-[400] relative flex flex-col shadow-lg overflow-y-auto shrink-0">
        <div className="p-4 border-b border-slate-100">
          <h3 className="font-bold text-sm text-slate-900">Tax Status / Org Type</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">Toggle categories to filter the map.</p>
        </div>
        <div className="p-3 space-y-2">
          {Object.values(CATEGORIES).map(cat => (
            <button
              key={cat.id}
              onClick={() => toggleFilter(cat.id)}
              className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-semibold transition-colors border ${
                activeFilters[cat.id] 
                  ? 'bg-slate-50 border-slate-200 text-slate-900' 
                  : 'bg-white border-transparent text-slate-400 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <div 
                  className={`w-3 h-3 rounded-full ${!activeFilters[cat.id] ? 'opacity-30' : ''}`} 
                  style={{ backgroundColor: cat.color }} 
                />
                {cat.label}
              </div>
              {activeFilters[cat.id] && (
                <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500 font-medium">
                  {markers.filter(m => m.categoryId === cat.id).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 relative h-full min-h-[400px]">
        <MapContainer center={center} zoom={4} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
          
          {markers.map((marker) => (
            <Marker 
              key={marker.id}
              position={marker.coords}
              icon={ICONS[marker.categoryId]}
            >
              <Popup className="rounded-xl custom-popup">
                <div className="p-0 min-w-[200px]">
                  <div className="flex items-center gap-3 p-3 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-lg bg-black/5 overflow-hidden flex shrink-0 items-center justify-center border border-slate-100">
                      {marker.type === 'org' ? (
                        marker.data.logo ? (
                          <img src={marker.data.logo} alt={marker.title} className="w-full h-full object-cover" />
                        ) : (
                          <Building2 className="w-5 h-5 text-slate-400" />
                        )
                      ) : (
                        marker.data.headshot ? (
                          <img src={marker.data.headshot} alt={marker.title} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-5 h-5 text-slate-400" />
                        )
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm m-0 text-slate-900 leading-tight">{marker.title}</h4>
                      <p className="text-[10px] font-medium uppercase tracking-wider mt-1 mb-0" style={{ color: Object.values(CATEGORIES).find(c => c.id === marker.categoryId)?.color }}>
                        {Object.values(CATEGORIES).find(c => c.id === marker.categoryId)?.label}
                      </p>
                    </div>
                  </div>
                  
                  <div className="px-3 py-2 bg-slate-50">
                    {marker.subtitle && (
                      <p className="text-[11px] text-slate-600 mb-1 font-medium capitalize">
                        {marker.subtitle}
                      </p>
                    )}
                    {marker.location && (
                      <p className="text-[10px] text-slate-500 flex items-center gap-1 m-0">
                        <MapPin className="w-3 h-3 shrink-0" /> {marker.location}
                      </p>
                    )}
                    <Link 
                      to={marker.type === 'org' ? `/org/${marker.data.slug || marker.data.id}` : `/profile/${encodeURIComponent(marker.data.user_email)}`}
                      className="mt-3 block text-center bg-white border border-slate-200 text-slate-900 text-[11px] py-1.5 rounded-lg font-bold hover:bg-slate-50 transition-colors shadow-sm"
                    >
                      View Profile
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        
        <div className="absolute bottom-4 right-4 z-[400] bg-white/90 backdrop-blur px-3 py-2 rounded-lg border border-slate-200 shadow-sm text-xs font-medium text-slate-600 flex items-center gap-2 pointer-events-none">
          Showing {markers.length} matching entities
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-popup-content-wrapper {
          border-radius: 12px;
          padding: 0;
          overflow: hidden;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }
        .leaflet-popup-content {
          margin: 0;
        }
        .custom-leaflet-icon {
          background: transparent;
          border: none;
        }
      `}} />
    </div>
  );
}