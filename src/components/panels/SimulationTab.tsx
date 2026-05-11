import {
  Box, Typography, TextField, Select, MenuItem, FormControl,
  InputLabel, Slider, Button, IconButton,
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SettingsIcon from '@mui/icons-material/Settings';
import { useProject } from '../../context/ProjectContext';
import { TIMEZONES } from '../../types/constants';

export default function SimulationTab() {
  const { state, dispatch } = useProject();
  const { date, hour, timezone } = state.simulation;

  const setField = (field: string, value: unknown) =>
    dispatch({ type: 'SET_SIMULATION', payload: { [field]: value } });

  return (
    <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Simulador de sombras
        </Typography>
        <IconButton size="small"><SettingsIcon fontSize="small" /></IconButton>
      </Box>

      {/* Date picker */}
      <TextField
        label="Fecha"
        type="date"
        value={(() => {
          const [d, m, y] = date.split('/');
          return `${y}-${m?.padStart(2, '0')}-${d?.padStart(2, '0')}`;
        })()}
        onChange={(e) => {
          const [y, m, d] = e.target.value.split('-');
          setField('date', `${d}/${m}/${y}`);
        }}
        slotProps={{ inputLabel: { shrink: true } }}
        fullWidth
        size="small"
      />

      {/* Timezone */}
      <FormControl fullWidth size="small">
        <InputLabel>Zona horaria</InputLabel>
        <Select
          value={timezone}
          label="Zona horaria"
          onChange={(e) => setField('timezone', e.target.value)}
        >
          {TIMEZONES.map((tz) => (
            <MenuItem key={tz.value} value={tz.value}>{tz.label}</MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Time slider */}
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
          Hora: {hour}:00 hrs
        </Typography>
        <Slider
          value={hour}
          min={0}
          max={24}
          step={1}
          onChange={(_, v) => setField('hour', v as number)}
          marks={[
            { value: 0, label: '0' },
            { value: 6, label: '6' },
            { value: 12, label: '12' },
            { value: 18, label: '18' },
            { value: 24, label: '24' },
          ]}
          valueLabelDisplay="auto"
        />
      </Box>

      {/* Run simulation */}
      <Button
        variant="contained"
        startIcon={<PlayArrowIcon />}
        fullWidth
        onClick={() => dispatch({ type: 'SET_SIMULATION', payload: { isRunning: true } })}
      >
        Simulación
      </Button>
    </Box>
  );
}
