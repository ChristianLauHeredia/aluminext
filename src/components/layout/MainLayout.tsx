import { Box } from '@mui/material';
import Header from './Header';
import Sidebar from './Sidebar';
import Toolbar from './Toolbar';
import RightPanel from './RightPanel';
import GroupsPanel from './GroupsPanel';
import MapContainer from '../map/MapContainer';
import AddSegmentModal from '../forms/AddSegmentModal';
import EditSegmentModal from '../forms/EditSegmentModal';
import { useProject } from '../../context/ProjectContext';

export default function MainLayout() {
  const { state } = useProject();
  const activeSegment = state.ui.activeSegmentId
    ? state.project.segments.find((s) => s.id === state.ui.activeSegmentId) ?? null
    : null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <Header />

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />

        {activeSegment && <GroupsPanel segment={activeSegment} />}

        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Toolbar />
          <Box sx={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            <MapContainer />
          </Box>
        </Box>

        <RightPanel />
      </Box>

      <AddSegmentModal />
      <EditSegmentModal />
    </Box>
  );
}
