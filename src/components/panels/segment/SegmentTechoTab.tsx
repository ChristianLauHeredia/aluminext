import { useEffect } from 'react';
import {
  Box, Button, TextField, Select, MenuItem, FormControl, InputLabel,
  Typography, FormHelperText, Checkbox, FormControlLabel, Slider, Divider,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useProject } from '../../../context/ProjectContext';
import type { Segment, TipoTecho, TipoSistema, CategoriaTerrreno, SoporteFrontal } from '../../../types';
import {
  TIPO_TECHO_LABELS, TIPO_SISTEMA_LABELS, CATEGORIA_TERRENO_LABELS, SISTEMAS_POR_TECHO,
} from '../../../types/constants';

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

function toFormValues(s: Segment): FormValues {
  return {
    name: s.name,
    tipoTecho: s.tipoTecho,
    tipoSistema: s.tipoSistema,
    categoriaTerrreno: s.categoriaTerrreno,
    alturaEdificio: s.alturaEdificio,
    moduloQuantityMode: s.moduloQuantityMode,
    moduloQuantity: s.moduloQuantity,
    soporteFrontal: s.soporteFrontal ?? '',
    hasInitialHeight: s.hasInitialHeight ?? false,
    initialHeight: s.initialHeight ?? 210,
    sheetGauge: s.sheetGauge ?? '',
    sloofType: s.sloofType ?? '',
    ceilTilt: s.ceilTilt ?? 0,
    addNxtUp: s.addNxtUp ?? false,
    seamDistance: s.seamDistance ?? '',
  };
}

interface Props {
  segment: Segment;
}

export default function SegmentTechoTab({ segment }: Props) {
  const { dispatch } = useProject();

  const { control, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm<FormValues>({
    defaultValues: toFormValues(segment),
  });

  useEffect(() => { reset(toFormValues(segment)); }, [segment.id]);

  const tipoTecho = watch('tipoTecho');
  const tipoSistema = watch('tipoSistema');
  const hasInitialHeight = watch('hasInitialHeight');

  useEffect(() => { setValue('tipoSistema', ''); }, [tipoTecho, setValue]);

  const availableSistemas = tipoTecho ? SISTEMAS_POR_TECHO[tipoTecho] : [];

  const isLosa = tipoTecho === 'losa_concreto';
  const isTrapezoidal = tipoTecho === 'lamina_trapezoidal';
  const isEngargolada = tipoTecho === 'lamina_engargolada';
  const showSoporteFrontal = isLosa && tipoSistema === 'NXT_UNIFILAR';
  const showInitialHeight = isLosa && (tipoSistema === 'NXT_MULTI_FILA' || tipoSistema === 'NXT_HORIZONTAL');
  const showTrapezoidal = isTrapezoidal && (tipoSistema === 'NXT_MINI' || tipoSistema === 'NXT_NANO');
  const showEngargolada = isEngargolada && (tipoSistema === 'NXT_CLAMP_2_0' || tipoSistema === 'NXT_CLAMP_PRO_4_0');

  const onSubmit = (values: FormValues) => {
    if (!values.tipoTecho || !values.tipoSistema || !values.categoriaTerrreno) return;

    const updated: Segment = {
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
      updated.soporteFrontal = values.soporteFrontal as SoporteFrontal;
    }
    if (showInitialHeight) {
      updated.hasInitialHeight = values.hasInitialHeight;
      if (values.hasInitialHeight) updated.initialHeight = values.initialHeight;
    }
    if (showTrapezoidal) {
      if (values.sheetGauge) updated.sheetGauge = values.sheetGauge;
      if (values.sloofType) updated.sloofType = values.sloofType;
      updated.ceilTilt = values.ceilTilt;
      updated.addNxtUp = values.addNxtUp;
    }
    if (showEngargolada) {
      if (values.seamDistance) updated.seamDistance = values.seamDistance;
      if (values.sheetGauge) updated.sheetGauge = values.sheetGauge;
      if (values.sloofType) updated.sloofType = values.sloofType;
      updated.ceilTilt = values.ceilTilt;
    }

    dispatch({ type: 'UPDATE_SEGMENT', payload: updated });
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 1.5, height: '100%', overflowY: 'auto' }}>
      <Controller
        name="name"
        control={control}
        rules={{ required: 'Requerido' }}
        render={({ field }) => (
          <TextField {...field} label="Nombre" size="small" fullWidth error={!!errors.name} helperText={errors.name?.message} />
        )}
      />

      <Controller
        name="tipoTecho"
        control={control}
        rules={{ required: 'Requerido' }}
        render={({ field }) => (
          <FormControl size="small" fullWidth error={!!errors.tipoTecho}>
            <InputLabel>Tipo de techo</InputLabel>
            <Select {...field} label="Tipo de techo">
              {(Object.keys(TIPO_TECHO_LABELS) as TipoTecho[]).map((k) => (
                <MenuItem key={k} value={k}>{TIPO_TECHO_LABELS[k]}</MenuItem>
              ))}
            </Select>
            {errors.tipoTecho && <FormHelperText>{errors.tipoTecho.message}</FormHelperText>}
          </FormControl>
        )}
      />

      <Controller
        name="tipoSistema"
        control={control}
        rules={{ required: 'Requerido' }}
        render={({ field }) => (
          <FormControl size="small" fullWidth error={!!errors.tipoSistema} disabled={!tipoTecho || availableSistemas.length === 0}>
            <InputLabel>Sistema</InputLabel>
            <Select {...field} label="Sistema">
              {availableSistemas.map((k) => (
                <MenuItem key={k} value={k}>{TIPO_SISTEMA_LABELS[k]}</MenuItem>
              ))}
            </Select>
            {errors.tipoSistema && <FormHelperText>{errors.tipoSistema.message}</FormHelperText>}
          </FormControl>
        )}
      />

      <Controller
        name="categoriaTerrreno"
        control={control}
        rules={{ required: 'Requerido' }}
        render={({ field }) => (
          <FormControl size="small" fullWidth error={!!errors.categoriaTerrreno}>
            <InputLabel>Categoría de terreno</InputLabel>
            <Select {...field} label="Categoría de terreno">
              {(Object.keys(CATEGORIA_TERRENO_LABELS) as CategoriaTerrreno[]).map((k) => (
                <MenuItem key={k} value={k}>{CATEGORIA_TERRENO_LABELS[k]}</MenuItem>
              ))}
            </Select>
            {errors.categoriaTerrreno && <FormHelperText>{errors.categoriaTerrreno.message}</FormHelperText>}
          </FormControl>
        )}
      />

      <Controller
        name="alturaEdificio"
        control={control}
        render={({ field }) => (
          <TextField {...field} type="number" label="Altura del edificio (m)" size="small" fullWidth
            onChange={(e) => field.onChange(Number(e.target.value))} />
        )}
      />

      <Controller
        name="moduloQuantity"
        control={control}
        render={({ field }) => (
          <TextField {...field} type="number" label="Cantidad de módulos" size="small" fullWidth
            onChange={(e) => field.onChange(Number(e.target.value))} />
        )}
      />

      {(showSoporteFrontal || showInitialHeight || showTrapezoidal || showEngargolada) && (
        <Divider><Typography variant="caption" color="text.secondary">Configuración adicional</Typography></Divider>
      )}

      {showSoporteFrontal && (
        <Controller
          name="soporteFrontal"
          control={control}
          render={({ field }) => (
            <FormControl size="small" fullWidth>
              <InputLabel>Soporte frontal</InputLabel>
              <Select {...field} label="Soporte frontal">
                <MenuItem value="NXT_EFL">NXT-EFL</MenuItem>
                <MenuItem value="NXT_SFA_1">NXT-SFA-1</MenuItem>
              </Select>
            </FormControl>
          )}
        />
      )}

      {showInitialHeight && (
        <>
          <Controller
            name="hasInitialHeight"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Checkbox {...field} checked={field.value} size="small" />}
                label={<Typography variant="body2">Altura inicial personalizada</Typography>}
              />
            )}
          />
          {hasInitialHeight && (
            <Controller
              name="initialHeight"
              control={control}
              render={({ field }) => (
                <Box sx={{ px: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Altura inicial: {field.value} mm
                  </Typography>
                  <Slider
                    value={field.value}
                    onChange={(_, v) => field.onChange(v)}
                    min={210} max={1000} step={50}
                    marks size="small"
                  />
                </Box>
              )}
            />
          )}
        </>
      )}

      {(showTrapezoidal || showEngargolada) && (
        <>
          <Controller
            name="sheetGauge"
            control={control}
            render={({ field }) => (
              <FormControl size="small" fullWidth>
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
              <FormControl size="small" fullWidth>
                <InputLabel>Tipo de sloof</InputLabel>
                <Select {...field} label="Tipo de sloof">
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
              <TextField {...field} type="number" label="Inclinación techo (°)" size="small" fullWidth
                onChange={(e) => field.onChange(Number(e.target.value))} />
            )}
          />
          {showTrapezoidal && (
            <Controller
              name="addNxtUp"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox {...field} checked={field.value} size="small" />}
                  label={<Typography variant="body2">Agregar NXT-UP</Typography>}
                />
              )}
            />
          )}
        </>
      )}

      {showEngargolada && (
        <Controller
          name="seamDistance"
          control={control}
          render={({ field }) => (
            <FormControl size="small" fullWidth>
              <InputLabel>Distancia entre costuras</InputLabel>
              <Select {...field} label="Distancia entre costuras">
                {(['16', '18', '20', '22', '24'] as const).map((v) => (
                  <MenuItem key={v} value={v}>{v}"</MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        />
      )}

      <Box sx={{ mt: 'auto', pt: 1 }}>
        <Button type="submit" variant="contained" fullWidth size="small">
          Guardar cambios
        </Button>
      </Box>
    </Box>
  );
}
