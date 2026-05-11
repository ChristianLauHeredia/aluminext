import { Box, Typography, Divider, ToggleButtonGroup, ToggleButton, Chip } from '@mui/material';
import PortraitIcon from '@mui/icons-material/Portrait';
import LandscapeIcon from '@mui/icons-material/Landscape';
import { useProject } from '../../../context/ProjectContext';
import type { Segment } from '../../../types';
import { PANEL_SPECS } from '../../../types/constants';

interface Props {
  segment: Segment;
}

export default function SegmentModuloTab({ segment }: Props) {
  const { dispatch } = useProject();
  const orientacion = segment.moduloOrientacion ?? 'portrait';
  const kw = ((segment.moduloQuantity * (PANEL_SPECS.watts)) / 1000).toFixed(1);

  const handleOrientacion = (_: React.MouseEvent, value: 'portrait' | 'landscape' | null) => {
    if (!value) return;
    dispatch({ type: 'UPDATE_SEGMENT', payload: { ...segment, moduloOrientacion: value } });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 1.5, overflowY: 'auto', height: '100%' }}>
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>
          Panel solar
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>{PANEL_SPECS.name}</Typography>
      </Box>

      <Divider />

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Row label="Potencia" value={`${PANEL_SPECS.watts} W`} />
        <Row label="Largo" value={`${PANEL_SPECS.largo} mm`} />
        <Row label="Ancho" value={`${PANEL_SPECS.ancho} mm`} />
        <Row label="Módulos" value={`${segment.moduloQuantity} uds`} />
        <Row label="Potencia total" value={`${kw} kW`} highlight />
      </Box>

      <Divider />

      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5, display: 'block', mb: 1 }}>
          Orientación
        </Typography>
        <ToggleButtonGroup
          value={orientacion}
          exclusive
          onChange={handleOrientacion}
          size="small"
          fullWidth
        >
          <ToggleButton value="portrait">
            <PortraitIcon fontSize="small" sx={{ mr: 0.5 }} />
            Portrait
          </ToggleButton>
          <ToggleButton value="landscape">
            <LandscapeIcon fontSize="small" sx={{ mr: 0.5 }} />
            Landscape
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Box sx={{ mt: 'auto' }}>
        <Chip
          label="Overrides de marca/panel disponibles en Fase 2"
          size="small"
          variant="outlined"
          color="info"
          sx={{ width: '100%', borderRadius: 1 }}
        />
      </Box>
    </Box>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="body2" sx={highlight ? { fontWeight: 700, color: 'primary.main' } : {}}>
        {value}
      </Typography>
    </Box>
  );
}
