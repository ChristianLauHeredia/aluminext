import { Box, Typography, Slider, Divider, Chip } from '@mui/material';
import { useProject } from '../../../context/ProjectContext';
import type { Segment } from '../../../types';

interface Props {
  segment: Segment;
}

export default function SegmentGruposTab({ segment }: Props) {
  const { dispatch } = useProject();
  const inclinacion = segment.inclinacion ?? 15;

  const handleInclinacion = (_: Event, value: number | number[]) => {
    dispatch({
      type: 'UPDATE_SEGMENT',
      payload: { ...segment, inclinacion: value as number },
    });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 1.5, height: '100%', overflowY: 'auto' }}>
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>
          Configuración global de grupos
        </Typography>
      </Box>

      <Divider />

      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>Inclinación</Typography>
          <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700 }}>
            {inclinacion}°
          </Typography>
        </Box>
        <Slider
          value={inclinacion}
          onChange={handleInclinacion}
          min={0}
          max={45}
          step={1}
          marks={[
            { value: 0, label: '0°' },
            { value: 15, label: '15°' },
            { value: 30, label: '30°' },
            { value: 45, label: '45°' },
          ]}
          valueLabelDisplay="auto"
        />
        <Typography variant="caption" color="text.secondary">
          Aplica a todos los grupos de este segmento
        </Typography>
      </Box>

      <Divider />

      <Box sx={{ mt: 'auto' }}>
        <Chip
          label="Tabla de grupos disponible en T-012"
          size="small"
          variant="outlined"
          color="info"
          sx={{ width: '100%', borderRadius: 1 }}
        />
      </Box>
    </Box>
  );
}
