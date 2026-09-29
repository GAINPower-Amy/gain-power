import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { publicList } from '@/lib/publicContent';
import { Building2, Briefcase, Calendar, MapPin, Loader2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom icons with HTML
const createCustomIcon = (color) => {
  return new L.DivIcon({
    html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;"></div>`,
    className: 'custom-leaflet-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24],
  });
};

const icons = {
  org: createCustomIcon('#eb00b0'), // pink
  job: createCustomIcon('#bffa30'), // lime
  event: createCustomIcon('#12ccf7'), // cyan
};

const COORDS = {
  "Washington, DC": [38.9, -77.0], "Washington DC": [38.9, -77.0], "DC": [38.9, -77.0],
  "New York": [40.7, -74.0], "Chicago": [41.8, -87.6], "Los Angeles": [34.0, -118.2],
  "San Francisco": [37.7, -122.4], "Atlanta": [33.7, -84.3], "Boston": [42.3, -71.0],
  "Austin": [30.2, -97.7], "Denver": [39.7, -104.9], "Seattle": [47.6, -122.3],
  "Miami": [25.7, -80.1], "Philadelphia": [39.9, -75.1], "Phoenix": [33.4, -112.0],
  "Dallas": [32.7, -96.7], "Houston": [29.7, -95.3],
  "AL": [32.8, -86.8], "AK": [61.3, -152.4], "AZ": [33.7, -111.4], "AR": [34.9, -92.3],
  "CA": [36.1, -119.6], "CO": [39.0, -105.3], "CT": [41.5, -72.7], "DE": [39.3, -75.5],
  "FL": [27.7, -81.6], "GA": [32.1, -82.9], "HI": [21.0, -157.4],
  "ID": [44.2, -114.4], "IL": [40.3, -88.9], "IN": [39.8, -86.2], "IA": [42.0, -93.2],
  "KS": [38.5, -98.0], "KY": [37.6, -84.6], "LA": [31.1, -91.8], "ME": [44.6, -69.3],
  "MD": [39.0, -76.8], "MA": [42.2, -71.5], "MI": [43.3, -84.5], "MN": [45.6, -93.9],
  "MS": [32.7, -89.6], "MO": [38.4, -92.2], "MT": [46.9, -110.4], "NE": [41.1, -98.2],
  "NV": [38.3, -117.0], "NH": [43.4, -71.5], "NJ": [40.2, -74.5], "NM": [34.8, -106.2],
  "NY": [42.1, -74.9], "NC": [35.6, -79.8], "ND": [47.5, -99.7], "OH": [40.3, -82.7],
  "OK": [35.5, -96.9], "OR": [44.5, -122.0], "PA": [41.2, -77.1], "RI": [41.6, -71.4],
  "SC": [33.8, -81.1], "SD": [44.2, -99.4], "TN": [35.7, -86.6], "TX": [31.0, -97.5],
  "UT": [40.1, -111.8], "VT": [44.0, -72.7], "VA": [37.7, -78.1], "WA": [47.4, -121.2],
  "WV": [38.4, -80.9], "WI": [44.2, -89.6], "WY": [42.7, -107.3],
  // Full state names (organizations store these, jobs often store abbreviations)
  "Alabama": [32.8, -86.8], "Alaska": [61.3, -152.4], "Arizona": [33.7, -111.4],
  "Arkansas": [34.9, -92.3], "California": [36.1, -119.6], "Colorado": [39.0, -105.3],
  "Connecticut": [41.5, -72.7], "Delaware": [39.3, -75.5], "Florida": [27.7, -81.6],
  "Georgia": [32.1, -82.9], "Hawaii": [21.0, -157.4], "Idaho": [44.2, -114.4],
  "Illinois": [40.3, -88.9], "Indiana": [39.8, -86.2], "Iowa": [42.0, -93.2],
  "Kansas": [38.5, -98.0], "Kentucky": [37.6, -84.6], "Louisiana": [31.1, -91.8],
  "Maine": [44.6, -69.3], "Maryland": [39.0, -76.8], "Massachusetts": [42.2, -71.5],
  "Michigan": [43.3, -84.5], "Minnesota": [45.6, -93.9], "Mississippi": [32.7, -89.6],
  "Missouri": [38.4, -92.2], "Montana": [46.9, -110.4], "Nebraska": [41.1, -98.2],
  "Nevada": [38.3, -117.0], "New Hampshire": [43.4, -71.5], "New Jersey": [40.2, -74.5],
  "New Mexico": [34.8, -106.2], "New York": [42.1, -74.9], "North Carolina": [35.6, -79.8],
  "North Dakota": [47.5, -99.7], "Ohio": [40.3, -82.7], "Oklahoma": [35.5, -96.9],
  "Oregon": [44.5, -122.0], "Pennsylvania": [41.2, -77.1], "Rhode Island": [41.6, -71.4],
  "South Carolina": [33.8, -81.1], "South Dakota": [44.2, -99.4], "Tennessee": [35.7, -86.6],
  "Texas": [31.0, -97.5], "Utah": [40.1, -111.8], "Vermont": [44.0, -72.7],
  "Virginia": [37.7, -78.1], "Washington": [47.4, -121.2], "West Virginia": [38.4, -80.9],
  "Wisconsin": [44.2, -89.6], "Wyoming": [42.7, -107.3]
};

const extractCoords = (locationStr) => {
  if (!locationStr) return null;
  const str = locationStr.toString().toLowerCase();
  
  for (const [key, coords] of Object.entries(COORDS)) {
    if (key.length > 2 && str.includes(key.toLowerCase())) {
      return [...coords];
    }
  }
  for (const [key, coords] of Object.entries(COORDS)) {
    if (key.length === 2 && (str.includes(` ${key.toLowerCase()} `) || str.endsWith(` ${key.toLowerCase()}`) || str === key.toLowerCase() || str.includes(`, ${key.toLowerCase()}`))) {
      return [...coords];
    }
  }
  return null;
};

// Add random jitter so markers at the same city/state don't stack perfectly
const addJitter = (coords) => {
  return [
    coords[0] + (Math.random() - 0.5) * 0.7, // roughly ~30-40 miles spread
    coords[1] + (Math.random() - 0.5) * 0.7
  ];
};

export default function EcosystemMap() {
  const [filter, setFilter] = useState({ orgs: true, jobs: true, events: true });

  const { data: orgs = [], isLoading: orgsLoading } = useQuery({
    queryKey: ['map_orgs'],
    queryFn: () => publicList('Organization', {}, '-created_date', 300),
  });

  const { data: jobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ['map_jobs'],
    queryFn: () => base44.entities.Job.filter({ status: 'published' }, '-published_at', 200),
  });

  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: ['map_events'],
    queryFn: () => base44.entities.Event.filter({ status: 'published' }, 'start_datetime', 100),
  });

  const markers = useMemo(() => {
    const list = [];

    if (filter.orgs) {
      orgs.forEach(org => {
        let coords = extractCoords(org.primary_location);
        if (!coords && org.states_served?.length > 0) {
          coords = extractCoords(org.states_served[0]);
        }
        if (coords) {
          list.push({
            id: `org-${org.id}`,
            type: 'org',
            coords: addJitter(coords),
            data: org,
            title: org.org_name,
            location: org.primary_location || (org.states_served && org.states_served[0])
          });
        }
      });
    }

    if (filter.jobs) {
      jobs.forEach(job => {
        const coords = extractCoords(job.location_text);
        if (coords) {
          list.push({
            id: `job-${job.id}`,
            type: 'job',
            coords: addJitter(coords),
            data: job,
            title: job.title,
            location: job.location_text
          });
        }
      });
    }

    if (filter.events) {
      events.forEach(event => {
        const coords = extractCoords(event.location);
        if (coords) {
          list.push({
            id: `event-${event.id}`,
            type: 'event',
            coords: addJitter(coords),
            data: event,
            title: event.title,
            location: event.location
          });
        }
      });
    }

    return list;
  }, [orgs, jobs, events, filter]);

  const isLoading = orgsLoading || jobsLoading || eventsLoading;

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-64px)] flex flex-col">
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-16 z-10">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900">Ecosystem Map</h1>
          <p className="text-sm text-slate-500 font-medium">Explore organizations, jobs, and events across the country.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <button 
            className={`flex items-center gap-2 px-4 py-2 text-sm font-bold uppercase tracking-wider rounded-full transition-colors ${filter.orgs ? 'bg-[#eb00b0]/10 text-[#eb00b0] border border-[#eb00b0]/20' : 'text-slate-500 border border-slate-200 hover:bg-slate-100'}`}
            onClick={() => setFilter(f => ({ ...f, orgs: !f.orgs }))}
          >
            <Building2 className="w-4 h-4" /> Organizations
          </button>
          <button 
            className={`flex items-center gap-2 px-4 py-2 text-sm font-bold uppercase tracking-wider rounded-full transition-colors ${filter.jobs ? 'bg-[#bffa30]/30 text-black border border-[#bffa30]/50' : 'text-slate-500 border border-slate-200 hover:bg-slate-100'}`}
            onClick={() => setFilter(f => ({ ...f, jobs: !f.jobs }))}
          >
            <Briefcase className="w-4 h-4" /> Jobs
          </button>
          <button 
            className={`flex items-center gap-2 px-4 py-2 text-sm font-bold uppercase tracking-wider rounded-full transition-colors ${filter.events ? 'bg-[#12ccf7]/10 text-[#12ccf7] border border-[#12ccf7]/20' : 'text-slate-500 border border-slate-200 hover:bg-slate-100'}`}
            onClick={() => setFilter(f => ({ ...f, events: !f.events }))}
          >
            <Calendar className="w-4 h-4" /> Events
          </button>
        </div>
      </div>

      <div className="flex-1 relative z-0">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-50/80 z-10 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#12ccf7]" />
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Mapping the ecosystem...</p>
            </div>
          </div>
        ) : null}
        
        <MapContainer 
          center={[39.8283, -98.5795]} 
          zoom={4} 
          scrollWheelZoom={true}
          className="w-full h-[calc(100vh-140px)]"
        >
          <TileLayer
            attribution='&copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          />
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
          />
          
          {markers.map((marker) => (
            <Marker 
              key={marker.id} 
              position={marker.coords}
              icon={icons[marker.type]}
            >
              <Popup className="custom-popup">
                <div className="p-1 min-w-[200px]">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      marker.type === 'org' ? 'bg-[#eb00b0]/10 text-[#eb00b0]' :
                      marker.type === 'job' ? 'bg-[#bffa30]/30 text-black' :
                      'bg-[#12ccf7]/10 text-[#12ccf7]'
                    }`}>
                      {marker.type === 'org' ? 'Organization' : marker.type === 'job' ? 'Job' : 'Event'}
                    </span>
                  </div>
                  
                  <h3 className="font-bold text-base text-slate-900 leading-tight mb-1">{marker.title}</h3>
                  
                  {marker.type === 'job' && <p className="text-sm text-slate-600 mb-2">{marker.data.org_name}</p>}
                  
                  <p className="text-xs text-slate-500 flex items-center gap-1 mb-3">
                    <MapPin className="w-3 h-3 shrink-0" /> {marker.location || 'Location varies'}
                  </p>

                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <Link 
                      to={
                        marker.type === 'org' ? `/org/${marker.data.id}` :
                        marker.type === 'job' ? `/job/${marker.data.id}` :
                        `/EventDetail?id=${marker.data.id}`
                      }
                      className={`flex items-center justify-center gap-2 w-full py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                        marker.type === 'org' ? 'bg-[#eb00b0] text-white hover:bg-[#eb00b0]/90' :
                        marker.type === 'job' ? 'bg-[#bffa30] text-black hover:bg-[#bffa30]/80' :
                        'bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90'
                      }`}
                    >
                      View Details <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-popup-content-wrapper {
          border-radius: 12px;
          padding: 0;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }
        .leaflet-popup-content {
          margin: 12px;
        }
        .leaflet-container {
          font-family: inherit;
        }
      `}} />
    </div>
  );
}