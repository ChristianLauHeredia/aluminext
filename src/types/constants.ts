import type { TipoTecho, TipoSistema, CategoriaTerrreno } from './index';

export const TIPO_TECHO_LABELS: Record<TipoTecho, string> = {
  losa_concreto: 'Losa de Concreto',
  lamina_trapezoidal: 'Techo de Lámina Trapezoidal',
  lamina_engargolada: 'Techo de Lámina Engargolada',
  carport: 'Carport',
};

export const TIPO_SISTEMA_LABELS: Record<TipoSistema, string> = {
  NXT_UNIFILAR: 'NXT-UNIFILAR',
  NXT_MULTI_FILA: 'NXT-MULTI FILA',
  NXT_HORIZONTAL: 'NXT-HORIZONTAL',
  NXT_MINI: 'NXT-MINI',
  NXT_NANO: 'NXT-NANO',
  NXT_CLAMP_2_0: 'NXT-CLAMP 2.0',
  NXT_CLAMP_PRO_4_0: 'NXT-CLAMP PRO 4.0',
};

export const SISTEMAS_POR_TECHO: Record<TipoTecho, TipoSistema[]> = {
  losa_concreto: ['NXT_UNIFILAR', 'NXT_MULTI_FILA', 'NXT_HORIZONTAL'],
  lamina_trapezoidal: ['NXT_MINI', 'NXT_NANO'],
  lamina_engargolada: ['NXT_CLAMP_2_0', 'NXT_CLAMP_PRO_4_0'],
  carport: [],
};

export const CATEGORIA_TERRENO_LABELS: Record<CategoriaTerrreno, string> = {
  B: 'B — Urbanas y Suburbanas',
  C: 'C — Campo abierto con obstrucciones dispersas',
  D: 'D — Áreas costeras y terreno sin obstrucciones',
};

export const DEFAULT_MAP_CENTER = { lat: 19.420847, lng: -99.162172 };
export const DEFAULT_MAP_ZOOM = 18;

export const PANEL_SPECS = {
  name: 'JA Solar PV module 260W JAP60S01',
  largo: 1650,
  ancho: 991,
  watts: 260,
};

export const TIMEZONES = [
  { value: 'America/Mexico_City', label: '(UTC-6) Hora Estándar Central' },
  { value: 'America/Tijuana', label: '(UTC-8) Hora del Pacífico' },
  { value: 'America/Monterrey', label: '(UTC-6) Hora Central' },
  { value: 'America/Cancun', label: '(UTC-5) Hora del Este' },
];

export const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

export const LOCAL_STORAGE_KEY = 'aluminext_project';
