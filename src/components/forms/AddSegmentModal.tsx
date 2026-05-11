import { useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, IconButton, Box, TextField, Select, MenuItem,
  FormControl, InputLabel, ToggleButtonGroup, ToggleButton,
  Tooltip, Typography, FormHelperText, Checkbox, FormControlLabel,
  Slider, Divider,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PolylineIcon from '@mui/icons-material/Polyline';
import CropIcon from '@mui/icons-material/Crop';
import { useForm, Controller } from 'react-hook-form';
import { v4 as uuidv4 } from 'uuid';
import { useProject } from '../../context/ProjectContext';
import type { Segment, TipoTecho, TipoSistema, CategoriaTerrreno, SoporteFrontal } from '../../types';
import {
  TIPO_TECHO_LABELS, TIPO_SISTEMA_LABELS, CATEGORIA_TERRENO_LABELS, SISTEMAS_POR_TECHO,
} from '../../types/constants';

interface FormValues {
  tipoTecho: TipoTecho | '';
  tipoSistema: TipoSistema | '';
  categoriaTerrreno: CategoriaTerrreno | '';
  alturaEdificio: number;
  moduloQuantityMode: 'U' | 'KW' | 'FILL';
  moduloQuantity: number;
  drawingTool: 'POLYGON' | 'RECTANGLE';
  soporteFrontal: SoporteFrontal | '';
  hasInitialHeight: boolean;
  initialHeight: number;
  sheetGauge: '22' | '24' | '26' | '';
  sloofType: 'un_agua' | 'dos_aguas' | '';
  ceilTilt: number;
  addNxtUp: boolean;
  seamDistance: '16' | '18' | '20' | '22' | '24' | '';
}

const DEFAULT_VALUES: FormValues = {
  tipoTecho: '',
  tipoSistema: '',
  categoriaTerrreno: '',
  alturaEdificio: 0,
  moduloQuantityMode: 'U',
  moduloQuantity: 0,
  drawingTool: 'POLYGON',
  soporteFrontal: '',
  hasInitialHeight: false,
  initialHeight: 210,
  sheetGauge: '',
  sloofType: '',
  ceilTilt: 0,
  addNxtUp: false,
  seamDistance: '',
};

export default function AddSegmentModal() {
  const { state, dispatch } = useProject();
  const open = state.ui.showAddModal;

  const {
    control, handleSubmit, watch, reset, setValue,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: DEFAULT_VALUES });

  const tipoTecho = watch('tipoTecho');
  const tipoSistema = watch('tipoSistema');
  const hasInitialHeight = watch('hasInitialHeight');
  const segmentCount = state.project.segments.length;

  // Reset sistema when techo changes
  useEffect(() => {
    setValue('tipoSistema', '');
  }, [tipoTecho, setValue]);

  const availableSistemas = tipoTecho ? SISTEMAS_POR_TECHO[tipoTecho] : [];

  const isLosa = tipoTecho === 'losa_concreto';
  const isTrapezoidal = tipoTecho === 'lamina_trapezoidal';
  const isEngargolada = tipoTecho === 'lamina_engargolada';

  const showSoporteFrontal = isLosa && tipoSistema === 'NXT_UNIFILAR';
  const showInitialHeight = isLosa && (tipoSistema === 'NXT_MULTI_FILA' || tipoSistema === 'NXT_HORIZONTAL');
  const showTrapezoidal = isTrapezoidal && (tipoSistema === 'NXT_MINI' || tipoSistema === 'NXT_NANO');
  const showEngargolada = isEngargolada && (tipoSistema === 'NXT_CLAMP_2_0' || tipoSistema === 'NXT_CLAMP_PRO_4_0');
  const hasConditionalFields = showSoporteFrontal || showInitialHeight || showTrapezoidal || showEngargolada;

  const handleClose = () => {
    dispatch({ type: 'SHOW_ADD_MODAL', payload: false });
    reset(DEFAULT_VALUES);
  };

  const onSubmit = (values: FormValues) => {
    if (!values.tipoTecho || !values.tipoSistema || !values.categoriaTerrreno) return;

    const base = {
      id: uuidv4(),
      name: `Segmento ${segmentCount + 1}`,
      tipoTecho: values.tipoTecho as TipoTecho,
      tipoSistema: values.tipoSistema as TipoSistema,
      categoriaTerrreno: values.categoriaTerrreno as CategoriaTerrreno,
      alturaEdificio: values.alturaEdificio,
      moduloQuantityMode: values.moduloQuantityMode,
      moduloQuantity: values.moduloQuantity,
      drawingTool: values.drawingTool,
      polygon: [],
      rotation: 0,
    };

    const conditional: Partial<Segment> = {};
    if (showSoporteFrontal && values.soporteFrontal) {
      conditional.soporteFrontal = values.soporteFrontal as SoporteFrontal;
    }
    if (showInitialHeight) {
      conditional.hasInitialHeight = values.hasInitialHeight;
      if (values.hasInitialHeight) conditional.initialHeight = values.initialHeight;
    }
    if (showTrapezoidal) {
      if (values.sheetGauge) conditional.sheetGauge = values.sheetGauge;
      if (values.sloofType) conditional.sloofType = values.sloofType;
      conditional.ceilTilt = values.ceilTilt;
      conditional.addNxtUp = values.addNxtUp;
    }
    if (showEngargolada) {
      if (values.seamDistance) conditional.seamDistance = values.seamDistance;
      if (values.sheetGauge) conditional.sheetGauge = values.sheetGauge;
      if (values.sloofType) conditional.sloofType = values.sloofType;
      conditional.ceilTilt = values.ceilTilt;
    }

    const newSegment: Segment = { ...base, ...conditional, groups: [] };
    dispatch({ type: 'ADD_SEGMENT', payload: newSegment });
    dispatch({ type: 'SET_DRAWING_MODE', payload: values.drawingTool });
    dispatch({ type: 'SET_ACTIVE_SEGMENT', payload: newSegment.id });
    reset(DEFAULT_VALUES);
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">Añadir segmento</Typography>
        <IconButton size="small" onClick={handleClose}><CloseIcon /></IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>

          {/* Tipo de techo */}
          <Controller
            name="tipoTecho"
            control={control}
            rules={{ required: 'Campo requerido' }}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.tipoTecho}>
                <InputLabel>Tipo de techo *</InputLabel>
                <Select {...field} label="Tipo de techo *">
                  {(Object.entries(TIPO_TECHO_LABELS) as [TipoTecho, string][]).map(([val, label]) => (
                    <MenuItem key={val} value={val}>{label}</MenuItem>
                  ))}
                </Select>
                {errors.tipoTecho && <FormHelperText>{errors.tipoTecho.message}</FormHelperText>}
              </FormControl>
            )}
          />

          {/* Tipo de sistema — filtrado por techo */}
          <Controller
            name="tipoSistema"
            control={control}
            rules={{ required: 'Campo requerido' }}
            render={({ field }) => (
              <FormControl fullWidth disabled={!tipoTecho || availableSistemas.length === 0} error={!!errors.tipoSistema}>
                <InputLabel>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Tipo de sistema *
                    <Tooltip title="Sistema de montaje para los paneles solares">
                      <InfoOutlinedIcon fontSize="inherit" />
                    </Tooltip>
                  </Box>
                </InputLabel>
                <Select {...field} label="Tipo de sistema *  ">
                  {availableSistemas.length === 0 && tipoTecho === 'carport' && (
                    <MenuItem disabled value="">Sin sistema disponible</MenuItem>
                  )}
                  {availableSistemas.map((val) => (
                    <MenuItem key={val} value={val}>{TIPO_SISTEMA_LABELS[val]}</MenuItem>
                  ))}
                </Select>
                {errors.tipoSistema && <FormHelperText>{errors.tipoSistema.message}</FormHelperText>}
              </FormControl>
            )}
          />

          {/* Categoría de terreno */}
          <Controller
            name="categoriaTerrreno"
            control={control}
            rules={{ required: 'Campo requerido' }}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.categoriaTerrreno}>
                <InputLabel>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Categoría de terreno *
                    <Tooltip title="Según ASCE 7 — Clasificación de exposición al viento">
                      <InfoOutlinedIcon fontSize="inherit" />
                    </Tooltip>
                  </Box>
                </InputLabel>
                <Select {...field} label="Categoría de terreno *   ">
                  {(Object.entries(CATEGORIA_TERRENO_LABELS) as [CategoriaTerrreno, string][]).map(([val, label]) => (
                    <MenuItem key={val} value={val}>{label}</MenuItem>
                  ))}
                </Select>
                {errors.categoriaTerrreno && <FormHelperText>{errors.categoriaTerrreno.message}</FormHelperText>}
              </FormControl>
            )}
          />

          {/* Altura del edificio */}
          <Controller
            name="alturaEdificio"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Altura del edificio"
                type="number"
                slotProps={{
                  input: { endAdornment: <Typography variant="caption" color="text.secondary">m</Typography> },
                  htmlInput: { min: 0 },
                }}
                fullWidth
              />
            )}
          />

          {/* ── Campos condicionales ── */}
          {hasConditionalFields && <Divider />}

          {/* Losa + NXT-UNIFILAR → Soporte frontal */}
          {showSoporteFrontal && (
            <Controller
              name="soporteFrontal"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Soporte frontal</InputLabel>
                  <Select {...field} label="Soporte frontal">
                    <MenuItem value="NXT_EFL">NXT-EFL</MenuItem>
                    <MenuItem value="NXT_SFA_1">NXT-SFA-1</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          )}

          {/* Losa + NXT-MULTI FILA / NXT-HORIZONTAL → Altura inicial */}
          {showInitialHeight && (
            <>
              <Controller
                name="hasInitialHeight"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox checked={field.value} onChange={field.onChange} size="small" />}
                    label={<Typography variant="body2">Altura inicial</Typography>}
                  />
                )}
              />
              {hasInitialHeight && (
                <Controller
                  name="initialHeight"
                  control={control}
                  render={({ field }) => (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        Largo: {field.value} mm
                      </Typography>
                      <Slider
                        value={field.value}
                        onChange={(_, v) => field.onChange(v)}
                        min={210}
                        max={1000}
                        step={50}
                        valueLabelDisplay="auto"
                        valueLabelFormat={(v) => `${v} mm`}
                        marks={[
                          { value: 210, label: '210' },
                          { value: 600, label: '600' },
                          { value: 1000, label: '1000' },
                        ]}
                      />
                    </Box>
                  )}
                />
              )}
            </>
          )}

          {/* Trapezoidal (NXT-MINI / NXT-NANO) */}
          {showTrapezoidal && (
            <>
              <Controller
                name="sheetGauge"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Calibre de lámina</InputLabel>
                    <Select {...field} label="Calibre de lámina">
                      <MenuItem value="22">22</MenuItem>
                      <MenuItem value="24">24</MenuItem>
                      <MenuItem value="26">26</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
              <Controller
                name="sloofType"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Tipo de inclinación</InputLabel>
                    <Select {...field} label="Tipo de inclinación">
                      <MenuItem value="un_agua">Un agua</MenuItem>
                      <MenuItem value="dos_aguas">Dos aguas</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
              <Controller
                name="ceilTilt"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Inclinación del techo"
                    type="number"
                    slotProps={{
                      input: { endAdornment: <Typography variant="caption" color="text.secondary">°</Typography> },
                      htmlInput: { min: 0, max: 90 },
                    }}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="addNxtUp"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox checked={field.value} onChange={field.onChange} size="small" />}
                    label={<Typography variant="body2">NXT-UP</Typography>}
                  />
                )}
              />
            </>
          )}

          {/* Engargolada (NXT-CLAMP 2.0 / NXT-CLAMP PRO 4.0) */}
          {showEngargolada && (
            <>
              <Controller
                name="seamDistance"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Distancia de engargolado</InputLabel>
                    <Select {...field} label="Distancia de engargolado">
                      <MenuItem value="16">16"</MenuItem>
                      <MenuItem value="18">18"</MenuItem>
                      <MenuItem value="20">20"</MenuItem>
                      <MenuItem value="22">22"</MenuItem>
                      <MenuItem value="24">24"</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
              <Controller
                name="sheetGauge"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Calibre</InputLabel>
                    <Select {...field} label="Calibre">
                      <MenuItem value="22">22</MenuItem>
                      <MenuItem value="24">24</MenuItem>
                      <MenuItem value="26">26</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
              <Controller
                name="sloofType"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Tipo de inclinación</InputLabel>
                    <Select {...field} label="Tipo de inclinación">
                      <MenuItem value="un_agua">Un agua</MenuItem>
                      <MenuItem value="dos_aguas">Dos aguas</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
              <Controller
                name="ceilTilt"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Inclinación del techo"
                    type="number"
                    slotProps={{
                      input: { endAdornment: <Typography variant="caption" color="text.secondary">°</Typography> },
                      htmlInput: { min: 0, max: 90 },
                    }}
                    fullWidth
                  />
                )}
              />
            </>
          )}

          <Divider />

          {/* Cantidad de módulos */}
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Cantidad de módulos
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Controller
                name="moduloQuantityMode"
                control={control}
                render={({ field }) => (
                  <ToggleButtonGroup
                    value={field.value}
                    exclusive
                    onChange={(_, v) => v && field.onChange(v)}
                    size="small"
                  >
                    <ToggleButton value="U">U</ToggleButton>
                    <ToggleButton value="KW">KW</ToggleButton>
                    <ToggleButton value="FILL">Fill</ToggleButton>
                  </ToggleButtonGroup>
                )}
              />
              <Controller
                name="moduloQuantity"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    size="small"
                    slotProps={{ htmlInput: { min: 0 } }}
                    sx={{ width: 100 }}
                  />
                )}
              />
            </Box>
          </Box>

          {/* Herramienta de dibujo */}
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Herramienta de dibujo
            </Typography>
            <Controller
              name="drawingTool"
              control={control}
              render={({ field }) => (
                <ToggleButtonGroup
                  value={field.value}
                  exclusive
                  onChange={(_, v) => v && field.onChange(v)}
                  size="small"
                >
                  <Tooltip title="Polígono">
                    <ToggleButton value="POLYGON"><PolylineIcon fontSize="small" /></ToggleButton>
                  </Tooltip>
                  <Tooltip title="Rectángulo">
                    <ToggleButton value="RECTANGLE"><CropIcon fontSize="small" /></ToggleButton>
                  </Tooltip>
                </ToggleButtonGroup>
              )}
            />
          </Box>

        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant="outlined" onClick={handleClose}>Cerrar</Button>
          <Button variant="contained" type="submit">Aceptar</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
