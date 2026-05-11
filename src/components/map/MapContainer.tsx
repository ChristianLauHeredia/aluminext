import { useCallback, useRef } from 'react';
import {
  GoogleMap, useLoadScript, DrawingManager, Polygon,
  Marker,
} from '@react-google-maps/api';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useProject } from '../../context/ProjectContext';
import { GOOGLE_MAPS_API_KEY } from '../../types/constants';
import type { LatLng } from '../../types';

const LIBRARIES: ('drawing' | 'geometry')[] = ['drawing', 'geometry'];


function gMapsPathToLatLng(
  path: google.maps.LatLng[] | google.maps.MVCArray<google.maps.LatLng>
): LatLng[] {
  const arr = Array.isArray(path) ? path : path.getArray();
  return arr.map((p) => ({ lat: p.lat(), lng: p.lng() }));
}

export default function MapContainer() {
  const { state, dispatch } = useProject();
  const { mapCenter, mapZoom, segments } = state.project;
  const { drawingMode, mapType, activeSegmentId } = state.ui;
  const mapRef = useRef<google.maps.Map | null>(null);

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: LIBRARIES,
  });

  const onLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  const handlePolygonComplete = useCallback(
    (polygon: google.maps.Polygon) => {
      const path = gMapsPathToLatLng(polygon.getPath());
      polygon.setMap(null);
      const pendingSegment = segments.find((s) => s.polygon.length === 0);
      if (pendingSegment) {
        dispatch({ type: 'UPDATE_SEGMENT_POLYGON', payload: { id: pendingSegment.id, polygon: path } });
      }
      dispatch({ type: 'SET_DRAWING_MODE', payload: null });
    },
    [segments, dispatch]
  );

  const handleRectangleComplete = useCallback(
    (rect: google.maps.Rectangle) => {
      const bounds = rect.getBounds();
      if (!bounds) return;
      rect.setMap(null);
      const ne = bounds.getNorthEast();
      const sw = bounds.getSouthWest();
      const path: LatLng[] = [
        { lat: ne.lat(), lng: sw.lng() },
        { lat: ne.lat(), lng: ne.lng() },
        { lat: sw.lat(), lng: ne.lng() },
        { lat: sw.lat(), lng: sw.lng() },
      ];
      const pendingSegment = segments.find((s) => s.polygon.length === 0);
      if (pendingSegment) {
        dispatch({ type: 'UPDATE_SEGMENT_POLYGON', payload: { id: pendingSegment.id, polygon: path } });
      }
      dispatch({ type: 'SET_DRAWING_MODE', payload: null });
    },
    [segments, dispatch]
  );

  if (loadError) {
    return (
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 1 }}>
        <Typography color="error">Error cargando Google Maps</Typography>
        {!GOOGLE_MAPS_API_KEY && (
          <Typography variant="caption" color="text.secondary">
            Configure VITE_GOOGLE_MAPS_API_KEY en el archivo .env
          </Typography>
        )}
      </Box>
    );
  }

  if (!isLoaded) {
    return (
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  const drawingManagerMode =
    drawingMode === 'POLYGON'
      ? google.maps.drawing.OverlayType.POLYGON
      : drawingMode === 'RECTANGLE'
      ? google.maps.drawing.OverlayType.RECTANGLE
      : null;

  return (
    <GoogleMap
      mapContainerStyle={{ width: '100%', height: '100%' }}
      center={mapCenter}
      zoom={mapZoom}
      mapTypeId={mapType === 'satellite' ? 'satellite' : 'roadmap'}
      options={{
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
        gestureHandling: drawingMode ? 'none' : 'auto',
      }}
      onLoad={onLoad}
      onDragEnd={() => {
        if (mapRef.current) {
          const center = mapRef.current.getCenter();
          const zoom = mapRef.current.getZoom();
          if (center) dispatch({ type: 'SET_MAP_VIEW', payload: { center: { lat: center.lat(), lng: center.lng() }, zoom } });
        }
      }}
    >
      {/* Project location marker */}
      <Marker position={mapCenter} />

      {/* Drawing Manager */}
      {drawingMode && (
        <DrawingManager
          drawingMode={drawingManagerMode}
          options={{
            drawingControl: false,
            polygonOptions: {
              fillColor: '#1565C0',
              fillOpacity: 0.3,
              strokeColor: '#1565C0',
              strokeWeight: 2,
              editable: true,
            },
            rectangleOptions: {
              fillColor: '#1565C0',
              fillOpacity: 0.3,
              strokeColor: '#1565C0',
              strokeWeight: 2,
              editable: true,
            },
          }}
          onPolygonComplete={handlePolygonComplete}
          onRectangleComplete={handleRectangleComplete}
        />
      )}

      {/* Render drawn segments */}
      {segments
        .filter((s) => s.polygon.length > 0)
        .map((segment) => {
          const isActive = activeSegmentId === segment.id;
          return (
            <Polygon
              key={segment.id}
              paths={segment.polygon}
              options={{
                fillColor: isActive ? '#FF6F00' : '#1565C0',
                fillOpacity: 0.3,
                strokeColor: isActive ? '#FF6F00' : '#1565C0',
                strokeWeight: 2,
                editable: isActive,
                draggable: isActive,
              }}
              onClick={() => dispatch({ type: 'SET_ACTIVE_SEGMENT', payload: segment.id })}
              onMouseUp={() => {/* handle vertex drag — would need ref */}}
            />
          );
        })}
    </GoogleMap>
  );
}
