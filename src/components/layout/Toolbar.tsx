import { useState } from 'react';
import {
  Box, Tooltip, IconButton, Popover, Typography, Paper, Divider,
} from '@mui/material';
import PanToolIcon from '@mui/icons-material/PanTool';
import PolylineIcon from '@mui/icons-material/Polyline';
import ChangeHistoryIcon from '@mui/icons-material/ChangeHistory';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import GridOnIcon from '@mui/icons-material/GridOn';
import LayersIcon from '@mui/icons-material/Layers';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import RotateLeftIcon from '@mui/icons-material/RotateLeft';
import RotateRightIcon from '@mui/icons-material/RotateRight';
import ExploreIcon from '@mui/icons-material/Explore';
import { useProject } from '../../context/ProjectContext';

export default function Toolbar() {
  const { state, dispatch } = useProject();
  const [infoAnchor, setInfoAnchor] = useState<HTMLButtonElement | null>(null);
  const activeSegment = state.project.segments.find((s) => s.id === state.ui.activeSegmentId);

  const handleRotate = (delta: number) => {
    if (!state.ui.activeSegmentId) return;
    dispatch({ type: 'ROTATE_SEGMENT', payload: { id: state.ui.activeSegmentId, delta } });
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 1,
        py: 0.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      {/* Left tool group */}
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        <Tooltip title="Selecciona">
          <IconButton size="small"><PanToolIcon fontSize="small" /></IconButton>
        </Tooltip>
        <Tooltip title="Añadir segmento">
          <IconButton
            size="small"
            color={state.ui.showAddModal ? 'primary' : 'default'}
            onClick={() => dispatch({ type: 'SHOW_ADD_MODAL', payload: true })}
          >
            <PolylineIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Añadir obstáculo">
          <IconButton size="small"><ChangeHistoryIcon fontSize="small" /></IconButton>
        </Tooltip>
        <Tooltip title="Agregar imagen">
          <IconButton size="small"><AddPhotoAlternateIcon fontSize="small" /></IconButton>
        </Tooltip>
        <Tooltip title="Activar/Desactivar módulos">
          <IconButton
            size="small"
            color={state.ui.showWindZones ? 'primary' : 'default'}
            onClick={() => dispatch({ type: 'TOGGLE_WIND_ZONES' })}
          >
            <GridOnIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Alternar capas">
          <IconButton
            size="small"
            onClick={() =>
              dispatch({
                type: 'SET_MAP_TYPE',
                payload: state.ui.mapType === 'satellite' ? 'roadmap' : 'satellite',
              })
            }
          >
            <LayersIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Información de zonas ASCE">
          <IconButton
            size="small"
            color="info"
            onClick={(e) => setInfoAnchor(e.currentTarget)}
          >
            <InfoOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Right tool group — rotation */}
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        <Tooltip title="Girar en sentido antihorario">
          <span>
            <IconButton size="small" disabled={!activeSegment} onClick={() => handleRotate(-15)}>
              <RotateLeftIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Girar en sentido horario">
          <span>
            <IconButton size="small" disabled={!activeSegment} onClick={() => handleRotate(15)}>
              <RotateRightIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Restaurar rotación">
          <span>
            <IconButton
              size="small"
              disabled={!activeSegment}
              onClick={() =>
                state.ui.activeSegmentId &&
                dispatch({ type: 'RESET_ROTATION', payload: state.ui.activeSegmentId })
              }
            >
              <ExploreIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      {/* ASCE Info Popover */}
      <Popover
        open={Boolean(infoAnchor)}
        anchorEl={infoAnchor}
        onClose={() => setInfoAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Paper sx={{ p: 2, maxWidth: 340 }}>
          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 700 }}>
            Zonas de Diseño ASCE
          </Typography>
          <Typography variant="body2" gutterBottom>
            Para segmentos con código de diseño ASCE, podemos revisar las capas o zonas del techo:
          </Typography>
          <Divider sx={{ my: 1 }} />
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 16, height: 16, bgcolor: 'transparent', border: '1px solid #ccc', borderRadius: 0.5 }} />
              <Typography variant="body2">Centros. Zona incolora</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 16, height: 16, bgcolor: '#FFC107', borderRadius: 0.5 }} />
              <Typography variant="body2">Bordes. Zona amarilla (zona crítica)</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 16, height: 16, bgcolor: '#F44336', borderRadius: 0.5 }} />
              <Typography variant="body2">Esquinas. Zona roja (zona más crítica)</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 16, height: 16, bgcolor: '#2196F3', borderRadius: 0.5 }} />
              <Typography variant="body2">Flechas azules. Orientación de caída de drenaje</Typography>
            </Box>
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Dependiendo de la altura y el ángulo del techo, las zonas podrían variar.
          </Typography>
        </Paper>
      </Popover>
    </Box>
  );
}
