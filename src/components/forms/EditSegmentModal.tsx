import { useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, IconButton, Box, TextField, Select, MenuItem,
  FormControl, InputLabel, Tooltip, Typography, FormHelperText,
  Checkbox, FormControlLabel, Slider, Divider,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useForm, Controller } from 'react-hook-form';
import { useProject } from '../../context/ProjectContext';
import type { Segment, TipoTecho, TipoSistema, CategoriaTerrreno, SoporteFrontal } from '../../types';
import {
  TIPO_TECHO_LABELS, TIPO_SISTEMA_LABELS, CATEGORIA_TERRENO_LABELS, SISTEMAS_POR_TECHO,
} from '../../types/constants';

interface FormValues {
  name: string;
  tipoTecho: TipoTecho | '';
  tipoSistema: TipoSistema | '';
  categoriaTerrreno: CategoriaTerrreno | '';
  alturaEdificio: number;
  moduloQuantityMode: 'U' | 'KW' | 'FILL';
  moduloQuantity: number;
  soporteFrontal: SoporteFrontal | '';
  hasInitialHeight: boolean;
  initialHeight: number;
  sheetGauge: '22' | '24' | '26' | '';
  sloofType: 'un_agua' | 'dos_aguas' | '';
  ceilTilt: number;
  addNxtUp: boolean;
  seamDistance: '16' | '18' | '20' | '22' | '24' | '';
}

function segmentToFormValues(segment: Segment): FormValues {
  return {
    name: segment.name,
    tipoTecho: segment.tipoTecho,
    tipoSistema: segment.tipoSistema,
    categoriaTerrreno: segment.categoriaTerrreno,
    alturaEdificio: segment.alturaEdificio,
    moduloQuantityMode: segment.moduloQuantityMode,
    moduloQuantity: segment.moduloQuantity,
    soporteFrontal: segment.soporteFrontal ?? '',
    hasInitialHeight: segment.hasInitialHeight ?? false,
    initialHeight: segment.initialHeight ?? 210,
    sheetGauge: segment.sheetGauge ?? '',
    sloofType: segment.sloofType ?? '',
    ceilTilt: segment.ceilTilt ?? 0,
    addNxtUp: segment.addNxtUp ?? false,
    seamDistance: segment.seamDistance ?? '',
  };
}

export default function EditSegmentModal() {
  const { state, dispatch } = useProject();
  const open = state.ui.showEditModal;
  const segment = state.project.segments.find((s) => s.id === state.ui.editingSegmentId) ?? null;

  const {
    control, handleSubmit, watch, reset, setValue,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: segment ? segmentToFormValues(segment) : undefined,
  });

  useEffect(() => {
    if (segment && open) reset(segmentToFormValues(segment));
  }, [segment?.id, open]);

  const tipoTecho = watch('tipoTecho');
  const tipoSistema = watch('tipoSistema');
  const hasInitialHeight = watch('hasInitialHeight');

  useEffect(() => {
    if (tipoTecho) setValue('tipoSistema', '');
  }, [tipoTecho, setValue]);

  if (!segment) return null;

  const availableSistemas = tipoTecho ? SISTEMAS_POR_TECHO[tipoTecho] : [];

  const isLosa = tipoTecho === 'losa_concreto';
  const isTrapezoidal = tipoTecho === 'lamina_trapezoidal';
  const isEngargolada = tipoTecho === 'lamina_engargolada';

  const showSoporteFrontal = isLosa && tipoSistema === 'NXT_UNIFILAR';
  const showInitialHeight = isLosa && (tipoSistema === 'NXT_MULTI_FILA' || tipoSistema === 'NXT_HORIZONTAL');
  const showTrapezoidal = isTrapezoidal && (tipoSistema === 'NXT_MINI' || tipoSistema === 'NXT_NANO');
  const showEngargolada = isEngargolada && (tipoSistema === 'NXT_CLAMP_2_0' || tipoSistema === 'NXT_CLAMP_PRO_4_0');
  const hasConditionalFields = showSoporteFrontal || showInitialHeight || showTrapezoidal || showEngargolada;

  const handleClose = () => dispatch({ type: 'SHOW_EDIT_MODAL', payload: null });

  const onSubmit = (values: FormValues) => {
    if (!values.tipoTecho || !values.tipoSistema || !values.categoriaTerrreno) return;

    const base: Segment = {
      ...segment,
      name: values.name,
      tipoTecho: values.tipoTecho as TipoTecho,
      tipoSistema: values.tipoSistema as TipoSistema,
      categoriaTerrreno: values.categoriaTerrreno as CategoriaTerrreno,
      alturaEdificio: values.alturaEdificio,
      moduloQuantityMode: values.moduloQuantityMode,
      moduloQuantity: values.moduloQuantity,
      soporteFrontal: undefined,
      hasInitialHeight: undefined,
      initialHeight: undefined,
      sheetGauge: undefined,
      sloofType: undefined,
      ceilTilt: undefined,
      addNxtUp: undefined,
      seamDistance: undefined,
    };

    if (showSoporteFrontal && values.soporteFrontal) {
      base.soporteFrontal = values.soporteFrontal as SoporteFrontal;
    }
    if (showInitialHeight) {
      base.hasInitialHeight = values.hasInitialHeight;
      if (values.hasInitialHeight) base.initialHeight = values.initialHeight;
    }
    if (showTrapezoidal) {
      if (values.sheetGauge) base.sheetGauge = values.sheetGauge;
      if (values.sloofType) base.sloofType = values.sloofType;
      base.ceilTilt = values.ceilTilt;
      base.addNxtUp = values.addNxtUp;
    }
    if (showEngargolada) {
      if (values.seamDistance) base.seamDistance = values.seamDistance;
      if (values.sheetGauge) base.sheetGauge = values.sheetGauge;
      if (values.sloofType) base.sloofType = values.sloofType;
      base.ceilTilt = values.ceilTilt;
    }

    dispatch({ type: 'UPDATE_SEGMENT', payload: base });
    dispatch({ type: 'SHOW_EDIT_MODAL', payload: null });
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">Editar segmento</Typography>
        <IconButton size="small" onClick={handleClose}><CloseIcon /></IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>

          {/* Nombre */}
          <Controller
            name="name"
            control={control}
            rules={{ required: 'Campo requerido' }}
            render={({ field }) => (
              <TextField
                {...field}
                label="Nombre del segmento *"
                fullWidth
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />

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

          {/* Tipo de sistema */}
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
                  <Box sx={{ display: 'flex', border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
                    {(['U', 'KW', 'FILL'] as const).map((mode) => (
                      <Box
                        key={mode}
                        onClick={() => field.onChange(mode)}
                        sx={{
                          px: 1.5, py: 0.5, cursor: 'pointer', fontSize: '0.75rem',
                          bgcolor: field.value === mode ? 'primary.main' : 'transparent',
                          color: field.value === mode ? 'primary.contrastText' : 'text.primary',
                          '&:hover': { bgcolor: field.value === mode ? 'primary.dark' : 'action.hover' },
                        }}
                      >
                        {mode}
                      </Box>
                    ))}
                  </Box>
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

        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant="outlined" onClick={handleClose}>Cerrar</Button>
          <Button variant="contained" type="submit">Guardar</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
