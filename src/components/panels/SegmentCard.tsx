import {
  Card, CardContent, Box, Typography, IconButton, Tooltip, Chip,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { useProject } from '../../context/ProjectContext';
import type { Segment } from '../../types';
import { TIPO_TECHO_LABELS, TIPO_SISTEMA_LABELS, PANEL_SPECS } from '../../types/constants';

interface Props {
  segment: Segment;
}

export default function SegmentCard({ segment }: Props) {
  const { state, dispatch } = useProject();
  const isActive = state.ui.activeSegmentId === segment.id;
  const kw = ((segment.moduloQuantity * PANEL_SPECS.watts) / 1000).toFixed(1);

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 1,
        cursor: 'pointer',
        borderColor: isActive ? 'primary.main' : 'divider',
        bgcolor: isActive ? 'action.selected' : 'background.paper',
        transition: 'border-color 0.2s',
      }}
      onClick={() => dispatch({ type: 'SET_ACTIVE_SEGMENT', payload: segment.id })}
    >
      <CardContent sx={{ py: 1, px: 1.5, '&:last-child': { pb: 1 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }} noWrap>
              {segment.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {TIPO_TECHO_LABELS[segment.tipoTecho]}
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
              <Chip label={TIPO_SISTEMA_LABELS[segment.tipoSistema]} size="small" variant="outlined" />
              <Chip label={`${segment.moduloQuantity} módulos`} size="small" />
              <Chip label={`${kw} kW`} size="small" color="primary" variant="outlined" />
            </Box>
          </Box>
          <Box sx={{ display: 'flex', flexShrink: 0 }}>
            <Tooltip title="Editar">
              <IconButton
                size="small"
                onClick={(e) => { e.stopPropagation(); dispatch({ type: 'SHOW_EDIT_MODAL', payload: segment.id }); }}
              >
                <EditIcon fontSize="inherit" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Eliminar">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch({ type: 'DELETE_SEGMENT', payload: segment.id });
                }}
              >
                <DeleteIcon fontSize="inherit" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
