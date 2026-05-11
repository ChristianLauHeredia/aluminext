import {
  Box, Typography, Button, Divider,
} from '@mui/material';
import SolarPowerIcon from '@mui/icons-material/SolarPower';
import AddIcon from '@mui/icons-material/Add';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useProject } from '../../context/ProjectContext';
import SegmentCard from './SegmentCard';
import { PANEL_SPECS } from '../../types/constants';

export default function DesignTab() {
  const { state, dispatch } = useProject();
  const { segments, msnm, windSpeed } = state.project;

  const totalModules = segments.reduce((sum, s) => sum + s.moduloQuantity, 0);
  const totalKw = ((totalModules * PANEL_SPECS.watts) / 1000).toFixed(1);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 1.5, height: '100%', overflowY: 'auto' }}>
      {/* Panel header */}
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <SolarPowerIcon color="primary" />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Panel</Typography>
        </Box>

        <Box sx={{ pl: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.primary' }} />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{PANEL_SPECS.name}</Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            <strong>Largo:</strong> {PANEL_SPECS.largo} mm &nbsp;
            <strong>Ancho:</strong> {PANEL_SPECS.ancho} mm
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            Asignados: {totalModules}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            {totalKw} kW
          </Typography>
        </Box>
      </Box>

      {/* Location data */}
      <Box>
        <Typography variant="body2"><strong>MSNM:</strong> {msnm}</Typography>
        <Typography variant="body2"><strong>Velocidad de viento:</strong> {windSpeed} km/h</Typography>
      </Box>

      <Divider />

      {/* Add segment button */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          size="small"
          onClick={() => dispatch({ type: 'SHOW_ADD_MODAL', payload: true })}
        >
          Agregar
        </Button>
        <FilterListIcon fontSize="small" color="action" sx={{ cursor: 'pointer' }} />
      </Box>

      {/* Segments list or empty state */}
      {segments.length === 0 ? (
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            gap: 2,
            py: 4,
          }}
        >
          <SolarPowerIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
          <Typography variant="body2" color="text.secondary">
            Parece que aún no tienes segmentos ¡Añade uno!
          </Typography>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() => dispatch({ type: 'SHOW_ADD_MODAL', payload: true })}
          >
            Añadir Segmento
          </Button>
        </Box>
      ) : (
        <Box>
          {segments.map((segment) => (
            <SegmentCard key={segment.id} segment={segment} />
          ))}
        </Box>
      )}
    </Box>
  );
}
