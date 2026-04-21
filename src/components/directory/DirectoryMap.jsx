import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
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
  const [layerMode, setLayerMode] = useState('density');

  const { data: metrics = [] } = useQuery({
    queryKey: ["all-org-impact-metrics"],
    queryFn: () => base44.entities.OrgImpactMetric.list(null, 1000)
  });

  const orgMetrics = useMemo(() => {
    const map = {};
    metrics.forEach(m => {
      if (!map[m.org_id]) map[m.org_id] = 0;
      map[m.org_id] += (Number(m.metric_value) || 0);
    });
    return map;
  }, [metrics]);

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

  // Process organizations and group them into state clusters
  const stateClusters = useMemo(() => {
    const clusters = {};
    
    // Initialize all states to show regions with no coverage
    Object.keys(stateCoordinates).forEach(stateCode => {
      clusters[stateCode] = {
        stateCode,
        lat: stateCoordinates[stateCode][0],
        lng: stateCoordinates[stateCode][1],
        orgs: [],
        impact: 0
      };
    });
    
    organizations.forEach(org => {
      let stateCode = null;

      if (org.primary_location) {
        const parts = org.primary_location.split(',');
        if (parts.length > 1) {
          stateCode = parts[parts.length - 1].trim().toUpperCase();
        }
      }

      if (!stateCode && org.states_served && org.states_served.length > 0) {
        stateCode = org.states_served[0].trim().toUpperCase();
      }

      if (stateCode && clusters[stateCode]) {
        clusters[stateCode].orgs.push(org);
        clusters[stateCode].impact += (orgMetrics[org.id] || 0);
      }
    });
    
    return Object.values(clusters);
  }, [organizations, orgMetrics]);

  const maxCount = useMemo(() => {
    return Math.max(...stateClusters.map(c => c.orgs.length), 1);
  }, [stateClusters]);

  const maxImpact = useMemo(() => {
    return Math.max(...stateClusters.map(c => c.impact), 1);
  }, [stateClusters]);

  const bounds = useMemo(() => {
    if (stateClusters.length === 0) return null;
    const lats = stateClusters.map(c => c.lat);
    const lngs = stateClusters.map(c => c.lng);
    return [
      [Math.min(...lats), Math.min(...lngs)],
      [Math.max(...lats), Math.max(...lngs)]
    ];
  }, [stateClusters]);

  const center = [39.8283, -98.5795]; // Center of US

  if (!stateClusters || stateClusters.length === 0) {
    return (
      <div className="w-full h-[500px] bg-slate-100 rounded-2xl flex flex-col items-center justify-center border border-slate-200">
        <MapPin className="w-12 h-12 text-slate-300 mb-4" />
        <p className="text-slate-500">No geographic data available for these organizations.</p>
        <p className="text-sm text-slate-400 mt-2">Try adjusting your filters.</p>
      </div>
    );
  }

  // Create a dynamic divIcon for clusters based on count
  const createClusterIcon = (count) => {
    if (count === 0) {
      return new L.divIcon({
        html: `<div class="flex items-center justify-center rounded-full bg-red-100 text-red-600 font-bold shadow-sm border border-red-200" style="width: 24px; height: 24px; font-size: 10px">0</div>`,
        className: 'custom-cluster-icon',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
    }

    const size = Math.min(60, Math.max(30, 20 + count * 2));
    // Color intensity based on count
    const bgClass = count > 10 ? 'bg-[#144fd9]' : count > 5 ? 'bg-[#12ccf7]' : 'bg-slate-800';
    const textClass = count > 5 && count <= 10 ? 'text-black' : 'text-white';
    
    return new L.divIcon({
      html: `<div class="flex items-center justify-center rounded-full ${bgClass} ${textClass} font-bold shadow-lg border-2 border-white" style="width: ${size}px; height: ${size}px; font-size: ${size > 40 ? '16px' : '14px'}">
              ${count}
            </div>`,
      className: 'custom-cluster-icon',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
  };

  return (
    <div className="w-full h-[600px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative z-0">
      <div className="absolute top-4 right-4 z-[400] bg-white rounded-lg shadow-md border border-slate-200 p-1 flex text-xs font-medium">
        <button 
          onClick={() => setLayerMode('density')} 
          className={`px-3 py-1.5 rounded-md transition-colors ${layerMode === 'density' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Org Density
        </button>
        <button 
          onClick={() => setLayerMode('impact')} 
          className={`px-3 py-1.5 rounded-md transition-colors ${layerMode === 'impact' ? 'bg-orange-100 text-orange-700' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Impact Heatmap
        </button>
      </div>
      <MapContainer center={center} zoom={4} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        {bounds && <MapBounds bounds={bounds} />}
        
        {stateClusters.map(cluster => {
          const count = cluster.orgs.length;
          const density = count / maxCount;
          const impact = cluster.impact;
          const impactDensity = impact / maxImpact;

          let radius, fillColor, color, fillOpacity, opacity;
          
          if (layerMode === 'impact') {
            radius = impact === 0 ? 40000 : 60000 + (impactDensity * 200000);
            fillColor = impact === 0 ? '#94a3b8' : impactDensity > 0.7 ? '#ea580c' : impactDensity > 0.3 ? '#f97316' : '#fdba74';
            fillOpacity = impact === 0 ? 0.1 : Math.max(0.3, impactDensity * 0.7);
            color = impact === 0 ? '#cbd5e1' : impactDensity > 0.7 ? '#c2410c' : '#ea580c';
            opacity = impact === 0 ? 0.3 : 0.5;
          } else {
            radius = count === 0 ? 40000 : 60000 + (density * 180000); 
            fillColor = count === 0 ? '#ef4444' : density > 0.7 ? '#144fd9' : density > 0.3 ? '#12ccf7' : '#94a3b8';
            fillOpacity = count === 0 ? 0.2 : Math.max(0.15, density * 0.6);
            color = count === 0 ? '#b91c1c' : density > 0.7 ? '#1e3a8a' : '#0284c7';
            opacity = count === 0 ? 0.3 : 0.4;
          }

          return (
            <React.Fragment key={cluster.stateCode}>
              {/* Density Layer Overlay */}
              <Circle
                center={[cluster.lat, cluster.lng]}
                radius={radius}
                pathOptions={{
                  fillColor,
                  fillOpacity,
                  color,
                  weight: 1,
                  opacity
                }}
              />
              <Marker 
                position={[cluster.lat, cluster.lng]}
                icon={createClusterIcon(count)}
                zIndexOffset={count * 10} // Bring larger clusters to front
              >
                <Popup className="rounded-xl custom-popup">
                  <div className="p-1 min-w-[240px] max-w-[300px]">
                    <div className="mb-3 pb-2 border-b border-slate-100 flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-sm text-slate-900">{cluster.stateCode} Coverage</h3>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${count === 0 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
                          {count} org{count !== 1 ? 's' : ''}
                        </span>
                      </div>
                      {impact > 0 && (
                        <div className="text-xs font-semibold text-orange-600">
                          {impact.toLocaleString()} Impact Reach
                        </div>
                      )}
                    </div>
                    
                    {count === 0 ? (
                      <p className="text-sm text-slate-500 italic py-2">No organizations in our database currently match your filters in this region. This doesn't mean nothing is happening here—we just haven't added them yet!</p>
                    ) : (
                      <div className="max-h-[250px] overflow-y-auto pr-1 space-y-3">
                        {cluster.orgs.map(org => (
                          <div key={org.id} className="bg-slate-50 rounded-lg p-2 border border-slate-100 hover:border-slate-200 transition-colors">
                            <div className="flex items-center gap-3 mb-2">
                              {org.logo ? (
                                <img src={org.logo} alt={org.org_name} className="w-8 h-8 rounded-md object-cover border border-slate-200 shrink-0" />
                              ) : (
                                <div className="w-8 h-8 rounded-md bg-white flex items-center justify-center border border-slate-200 shrink-0">
                                  <Building2 className="w-4 h-4 text-slate-400" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <h4 className="font-bold text-xs leading-tight text-slate-900 truncate" title={org.org_name}>{org.org_name}</h4>
                                <p className="text-[9px] text-slate-500 uppercase tracking-wider truncate">{org.org_type.replace(/_/g, ' ')}</p>
                              </div>
                            </div>
                            <Link to={createPageUrl("OrgProfile") + "?slug=" + org.slug} className="block w-full">
                              <Button size="sm" variant="outline" className="w-full h-7 text-[10px]">
                                View Profile
                              </Button>
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
}