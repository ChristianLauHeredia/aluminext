import { Box, Tabs, Tab, IconButton, Typography, Tooltip } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useProject } from '../../context/ProjectContext';
import DesignTab from '../panels/DesignTab';
import SimulationTab from '../panels/SimulationTab';
import SegmentTechoTab from '../panels/segment/SegmentTechoTab';
import SegmentModuloTab from '../panels/segment/SegmentModuloTab';
import SegmentGruposTab from '../panels/segment/SegmentGruposTab';

export default function RightPanel() {
  const { state, dispatch } = useProject();
  const { activeTab, activeSegmentTab, activeSegmentId } = state.ui;

  const activeSegment = activeSegmentId
    ? state.project.segments.find((s) => s.id === activeSegmentId) ?? null
    : null;

  if (activeSegment) {
    return (
      <Box
        sx={{
          width: 280,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          borderLeft: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          height: '100%',
          overflow: 'hidden',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', px: 1, py: 0.5, borderBottom: '1px solid', borderColor: 'divider', gap: 0.5 }}>
          <Tooltip title="Volver al diseño">
            <IconButton size="small" onClick={() => dispatch({ type: 'SET_ACTIVE_SEGMENT', payload: null })}>
              <ArrowBackIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600, flex: 1 }}>
            {activeSegment.name}
          </Typography>
        </Box>

        <Tabs
          value={activeSegmentTab}
          onChange={(_, v) => dispatch({ type: 'SET_SEGMENT_TAB', payload: v })}
          variant="fullWidth"
          sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Tab value="techo" label="Techo" />
          <Tab value="modulo" label="Módulo" />
          <Tab value="grupos" label="Grupos" />
        </Tabs>

        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          {activeSegmentTab === 'techo' && <SegmentTechoTab segment={activeSegment} />}
          {activeSegmentTab === 'modulo' && <SegmentModuloTab segment={activeSegment} />}
          {activeSegmentTab === 'grupos' && <SegmentGruposTab segment={activeSegment} />}
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: 280,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <Tabs
        value={activeTab}
        onChange={(_, v) => dispatch({ type: 'SET_ACTIVE_TAB', payload: v })}
        variant="fullWidth"
        sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Tab value="diseno" label="Diseño" />
        <Tab value="simulacion" label="Simulación" />
      </Tabs>

      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        {activeTab === 'diseno' ? <DesignTab /> : <SimulationTab />}
      </Box>
    </Box>
  );
}
