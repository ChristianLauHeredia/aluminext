import type { AppState, ProjectAction } from '../types';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, LOCAL_STORAGE_KEY } from '../types/constants';

export const initialState: AppState = {
  project: {
    id: 'b0fba949-86ee-439e-a69e-dcc40d7a0955',
    name: 'Test',
    segments: [],
    mapCenter: DEFAULT_MAP_CENTER,
    mapZoom: DEFAULT_MAP_ZOOM,
    msnm: 2240,
    windSpeed: 119,
  },
  ui: {
    isDrawing: false,
    drawingMode: null,
    activeSegmentId: null,
    showAddModal: false,
    showEditModal: false,
    editingSegmentId: null,
    showWindZones: true,
    activeTab: 'diseno',
    activeSegmentTab: 'techo',
    mapType: 'satellite',
  },
  simulation: {
    date: new Date().toLocaleDateString('es-MX'),
    hour: 8,
    timezone: 'America/Mexico_City',
    isRunning: false,
  },
};

export function projectReducer(state: AppState, action: ProjectAction): AppState {
  switch (action.type) {
    case 'ADD_SEGMENT':
      return {
        ...state,
        project: {
          ...state.project,
          segments: [...state.project.segments, action.payload],
        },
        ui: { ...state.ui, isDrawing: false, drawingMode: null },
      };

    case 'UPDATE_SEGMENT':
      return {
        ...state,
        project: {
          ...state.project,
          segments: state.project.segments.map((s) =>
            s.id === action.payload.id ? action.payload : s
          ),
        },
      };

    case 'DELETE_SEGMENT':
      return {
        ...state,
        project: {
          ...state.project,
          segments: state.project.segments.filter((s) => s.id !== action.payload),
        },
        ui: {
          ...state.ui,
          activeSegmentId:
            state.ui.activeSegmentId === action.payload ? null : state.ui.activeSegmentId,
        },
      };

    case 'UPDATE_SEGMENT_POLYGON':
      return {
        ...state,
        project: {
          ...state.project,
          segments: state.project.segments.map((s) =>
            s.id === action.payload.id ? { ...s, polygon: action.payload.polygon } : s
          ),
        },
      };

    case 'ROTATE_SEGMENT':
      return {
        ...state,
        project: {
          ...state.project,
          segments: state.project.segments.map((s) =>
            s.id === action.payload.id
              ? { ...s, rotation: s.rotation + action.payload.delta }
              : s
          ),
        },
      };

    case 'RESET_ROTATION':
      return {
        ...state,
        project: {
          ...state.project,
          segments: state.project.segments.map((s) =>
            s.id === action.payload ? { ...s, rotation: 0 } : s
          ),
        },
      };

    case 'SET_DRAWING_MODE':
      return {
        ...state,
        ui: {
          ...state.ui,
          drawingMode: action.payload,
          isDrawing: action.payload !== null,
          showAddModal: false,
        },
      };

    case 'SET_ACTIVE_SEGMENT':
      return {
        ...state,
        ui: { ...state.ui, activeSegmentId: action.payload, activeSegmentTab: 'techo' },
      };

    case 'SET_SEGMENT_TAB':
      return {
        ...state,
        ui: { ...state.ui, activeSegmentTab: action.payload },
      };

    case 'ADD_GROUP':
      return {
        ...state,
        project: {
          ...state.project,
          segments: state.project.segments.map((s) =>
            s.id === action.payload.segmentId
              ? { ...s, groups: [...s.groups, action.payload.group] }
              : s
          ),
        },
      };

    case 'UPDATE_GROUP':
      return {
        ...state,
        project: {
          ...state.project,
          segments: state.project.segments.map((s) =>
            s.id === action.payload.segmentId
              ? { ...s, groups: s.groups.map((g) => g.id === action.payload.group.id ? action.payload.group : g) }
              : s
          ),
        },
      };

    case 'DELETE_GROUP':
      return {
        ...state,
        project: {
          ...state.project,
          segments: state.project.segments.map((s) =>
            s.id === action.payload.segmentId
              ? { ...s, groups: s.groups.filter((g) => g.id !== action.payload.groupId) }
              : s
          ),
        },
      };

    case 'TOGGLE_WIND_ZONES':
      return {
        ...state,
        ui: { ...state.ui, showWindZones: !state.ui.showWindZones },
      };

    case 'SET_MAP_TYPE':
      return {
        ...state,
        ui: { ...state.ui, mapType: action.payload },
      };

    case 'SET_MAP_VIEW':
      return {
        ...state,
        project: {
          ...state.project,
          mapCenter: action.payload.center ?? state.project.mapCenter,
          mapZoom: action.payload.zoom ?? state.project.mapZoom,
        },
      };

    case 'SET_ACTIVE_TAB':
      return {
        ...state,
        ui: { ...state.ui, activeTab: action.payload },
      };

    case 'SHOW_ADD_MODAL':
      return {
        ...state,
        ui: { ...state.ui, showAddModal: action.payload },
      };

    case 'SHOW_EDIT_MODAL':
      return {
        ...state,
        ui: {
          ...state.ui,
          showEditModal: action.payload !== null,
          editingSegmentId: action.payload,
          activeSegmentId: action.payload ?? state.ui.activeSegmentId,
        },
      };

    case 'LOAD_PROJECT':
      return {
        ...state,
        project: action.payload,
      };

    case 'SET_SIMULATION':
      return {
        ...state,
        simulation: { ...state.simulation, ...action.payload },
      };

    default:
      return state;
  }
}

export function saveToStorage(state: AppState) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state.project));
  } catch {
    // quota exceeded — silently fail
  }
}

export function loadFromStorage(): AppState['project'] | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
