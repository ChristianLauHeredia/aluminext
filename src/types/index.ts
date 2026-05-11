export type TipoTecho =
  | 'losa_concreto'
  | 'lamina_trapezoidal'
  | 'lamina_engargolada'
  | 'carport';

export type TipoSistema =
  | 'NXT_UNIFILAR'
  | 'NXT_MULTI_FILA'
  | 'NXT_HORIZONTAL'
  | 'NXT_MINI'
  | 'NXT_NANO'
  | 'NXT_CLAMP_2_0'
  | 'NXT_CLAMP_PRO_4_0';

export type CategoriaTerrreno = 'B' | 'C' | 'D';

export type SoporteFrontal = 'NXT_EFL' | 'NXT_SFA_1';

export type ModuloQuantityMode = 'U' | 'KW' | 'FILL';

export type DrawingTool = 'POLYGON' | 'RECTANGLE';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Segment {
  id: string;
  name: string;
  tipoTecho: TipoTecho;
  tipoSistema: TipoSistema;
  categoriaTerrreno: CategoriaTerrreno;
  alturaEdificio: number;
  moduloQuantityMode: ModuloQuantityMode;
  moduloQuantity: number;
  drawingTool: DrawingTool;
  polygon: LatLng[];
  rotation: number;
  // Losa + NXT-UNIFILAR
  soporteFrontal?: SoporteFrontal;
  // Losa + NXT-MULTI FILA / NXT-HORIZONTAL
  hasInitialHeight?: boolean;
  initialHeight?: number;
  // Trapezoidal + Engargolada
  sheetGauge?: '22' | '24' | '26';
  sloofType?: 'un_agua' | 'dos_aguas';
  ceilTilt?: number;
  // Trapezoidal only
  addNxtUp?: boolean;
  // Engargolada only
  seamDistance?: '16' | '18' | '20' | '22' | '24';
  // Módulo override por segmento
  moduloOrientacion?: 'portrait' | 'landscape';
  // Inclinación global de grupos
  inclinacion?: number;
  groups: SegmentGroup[];
}

export interface SegmentGroup {
  id: string;
  orientacion: 'portrait' | 'landscape';
  fila: number;
  columna: number;
  repeticiones: number;
  panel: string;
}

export interface Project {
  id: string;
  name: string;
  segments: Segment[];
  mapCenter: LatLng;
  mapZoom: number;
  msnm: number;
  windSpeed: number;
}

export interface UIState {
  isDrawing: boolean;
  drawingMode: DrawingTool | null;
  activeSegmentId: string | null;
  showAddModal: boolean;
  showEditModal: boolean;
  editingSegmentId: string | null;
  showWindZones: boolean;
  activeTab: 'diseno' | 'simulacion';
  activeSegmentTab: 'techo' | 'modulo' | 'grupos';
  mapType: 'satellite' | 'roadmap';
}

export interface SimulationState {
  date: string;
  hour: number;
  timezone: string;
  isRunning: boolean;
}

export interface AppState {
  project: Project;
  ui: UIState;
  simulation: SimulationState;
}

export type ProjectAction =
  | { type: 'ADD_SEGMENT'; payload: Segment }
  | { type: 'UPDATE_SEGMENT'; payload: Segment }
  | { type: 'DELETE_SEGMENT'; payload: string }
  | { type: 'SET_DRAWING_MODE'; payload: DrawingTool | null }
  | { type: 'SET_ACTIVE_SEGMENT'; payload: string | null }
  | { type: 'TOGGLE_WIND_ZONES' }
  | { type: 'SET_MAP_TYPE'; payload: 'satellite' | 'roadmap' }
  | { type: 'SET_MAP_VIEW'; payload: { center?: LatLng; zoom?: number } }
  | { type: 'SET_ACTIVE_TAB'; payload: 'diseno' | 'simulacion' }
  | { type: 'SHOW_ADD_MODAL'; payload: boolean }
  | { type: 'SHOW_EDIT_MODAL'; payload: string | null }
  | { type: 'SET_SEGMENT_TAB'; payload: UIState['activeSegmentTab'] }
  | { type: 'ADD_GROUP'; payload: { segmentId: string; group: SegmentGroup } }
  | { type: 'UPDATE_GROUP'; payload: { segmentId: string; group: SegmentGroup } }
  | { type: 'DELETE_GROUP'; payload: { segmentId: string; groupId: string } }
  | { type: 'LOAD_PROJECT'; payload: Project }
  | { type: 'SET_SIMULATION'; payload: Partial<SimulationState> }
  | { type: 'UPDATE_SEGMENT_POLYGON'; payload: { id: string; polygon: LatLng[] } }
  | { type: 'ROTATE_SEGMENT'; payload: { id: string; delta: number } }
  | { type: 'RESET_ROTATION'; payload: string };
