import { useEffect, useRef } from 'react';
import Map, { Source, Layer } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

export default function TerritoryMap({ 
  claimedCoordinates = [], 
  selectedLocation = null,
  onMapClick,
  onTerritoryClick
}) {
  const mapRef = useRef();
  // Removed hover/popup state - details only in sidebar now

  // Fly to selected location
  useEffect(() => {
    if (selectedLocation && mapRef.current) {
      mapRef.current.flyTo({
        center: [selectedLocation.lng, selectedLocation.lat],
        zoom: 13,
        duration: 1500
      });
    }
  }, [selectedLocation]);

  // Convert 0.15 miles to degrees (approximate)
  const RADIUS_DEGREES = 0.15 / 69; // ~0.002174 degrees (0.15 mile radius)

  // Create GeoJSON for claimed territories
  const claimedGeoJSON = {
    type: 'FeatureCollection',
    features: claimedCoordinates.map((coord, index) => ({
      type: 'Feature',
      id: index,
      geometry: {
        type: 'Point',
        coordinates: [coord.longitude, coord.latitude]
      },
      properties: {
        radius: RADIUS_DEGREES * 111000, // meters
        locationName: coord.locationName,
        owner: coord.owner,
        claimedAt: coord.claimedAt
      }
    }))
  };

  // Create GeoJSON for selected location
  const selectedGeoJSON = selectedLocation ? {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [selectedLocation.lng, selectedLocation.lat]
      },
      properties: {
        radius: RADIUS_DEGREES * 111000
      }
    }]
  } : null;

  return (
    <div className="w-full h-screen">
      <Map
        ref={mapRef}
        initialViewState={{
          longitude: -122.4194,
          latitude: 37.7749,
          zoom: 11
        }}
        style={{ width: '100%', height: '100%' }}
        mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
        onClick={(e) => {
          // Check if clicking on a claimed territory
          if (e.features && e.features.length > 0) {
            const clickedLayer = e.features[0].layer.id;
            
            // Only handle territory clicks for claimed-points and claimed-circles
            if (clickedLayer === 'claimed-points' || clickedLayer === 'claimed-circles' || clickedLayer === 'claimed-glow') {
              const feature = e.features[0];
              const territory = claimedCoordinates[feature.id];
              if (onTerritoryClick && territory) {
                console.log('Clicked claimed territory:', territory.locationName);
                onTerritoryClick(territory);
                return; // Don't trigger onMapClick
              }
            }
          }
          
          // Regular map click - select coordinates
          console.log('Map clicked at:', e.lngLat.lat, e.lngLat.lng);
          if (onMapClick) {
            onMapClick(e.lngLat.lat, e.lngLat.lng);
          }
        }}
        cursor="crosshair"
        interactiveLayerIds={['claimed-circles', 'claimed-points', 'claimed-glow']}
      >
        {/* Claimed territories - red circles */}
        {claimedCoordinates.length > 0 && (
          <Source id="claimed-territories" type="geojson" data={claimedGeoJSON}>
            {/* Outer glow */}
            <Layer
              id="claimed-glow"
              type="circle"
              paint={{
                'circle-radius': [
                  'interpolate',
                  ['exponential', 2],
                  ['zoom'],
                  0, 0,
                  20, RADIUS_DEGREES * 69 * 111000 * 1.2
                ],
                'circle-color': '#ef4444',
                'circle-opacity': 0.1,
                'circle-blur': 1
              }}
            />
            {/* Main circle */}
            <Layer
              id="claimed-circles"
              type="circle"
              paint={{
                'circle-radius': [
                  'interpolate',
                  ['exponential', 2],
                  ['zoom'],
                  0, 0,
                  20, RADIUS_DEGREES * 69 * 111000
                ],
                'circle-color': '#ef4444',
                'circle-opacity': 0.3,
                'circle-stroke-width': 2,
                'circle-stroke-color': '#ef4444',
                'circle-stroke-opacity': 0.8
              }}
            />
            {/* Center marker */}
            <Layer
              id="claimed-points"
              type="circle"
              paint={{
                'circle-radius': 8,
                'circle-color': '#dc2626',
                'circle-stroke-width': 2,
                'circle-stroke-color': '#fff'
              }}
            />
          </Source>
        )}

        {/* Selected location - green circle (RENDERED LAST = ON TOP) */}
        {selectedGeoJSON && (
          <Source id="selected-location" type="geojson" data={selectedGeoJSON}>
            {/* Outer glow (animated) */}
            <Layer
              id="selected-glow"
              type="circle"
              paint={{
                'circle-radius': [
                  'interpolate',
                  ['exponential', 2],
                  ['zoom'],
                  0, 0,
                  20, RADIUS_DEGREES * 69 * 111000 * 1.3
                ],
                'circle-color': '#10b981',
                'circle-opacity': 0.15,
                'circle-blur': 1
              }}
            />
            {/* Main circle */}
            <Layer
              id="selected-circle"
              type="circle"
              paint={{
                'circle-radius': [
                  'interpolate',
                  ['exponential', 2],
                  ['zoom'],
                  0, 0,
                  20, RADIUS_DEGREES * 69 * 111000
                ],
                'circle-color': '#10b981',
                'circle-opacity': 0.2,
                'circle-stroke-width': 3,
                'circle-stroke-color': '#10b981',
                'circle-stroke-opacity': 1,
                'circle-stroke-dasharray': [2, 2]
              }}
            />
            {/* Center marker */}
            <Layer
              id="selected-point"
              type="circle"
              paint={{
                'circle-radius': 10,
                'circle-color': '#059669',
                'circle-stroke-width': 3,
                'circle-stroke-color': '#fff'
              }}
            />
          </Source>
        )}
      </Map>
    </div>
  );
}
