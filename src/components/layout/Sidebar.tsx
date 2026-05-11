import { useState } from 'react';
import { Box, Tooltip, IconButton } from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import PeopleIcon from '@mui/icons-material/People';
import SolarPowerIcon from '@mui/icons-material/SolarPower';
import BusinessIcon from '@mui/icons-material/Business';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';

const NAV_ITEMS = [
  { icon: <WorkIcon />, label: 'Proyecto' },
  { icon: <PeopleIcon />, label: 'Contacto' },
  { icon: <SolarPowerIcon />, label: 'Panel', active: true },
  { icon: <BusinessIcon />, label: 'Empresa' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Box
      sx={{
        width: collapsed ? 48 : 64,
        minHeight: '100vh',
        bgcolor: 'background.paper',
        borderRight: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pt: 1,
        transition: 'width 0.2s',
        flexShrink: 0,
        zIndex: 10,
      }}
    >
      <IconButton size="small" onClick={() => setCollapsed((c) => !c)} sx={{ mb: 1 }}>
        {collapsed ? <ChevronRightIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
      </IconButton>

      {NAV_ITEMS.map((item) => (
        <Tooltip key={item.label} title={item.label} placement="right">
          <IconButton
            sx={{
              mb: 0.5,
              color: item.active ? 'primary.main' : 'text.secondary',
              borderLeft: item.active ? '3px solid' : '3px solid transparent',
              borderColor: item.active ? 'primary.main' : 'transparent',
              borderRadius: 0,
              width: '100%',
              justifyContent: 'center',
              py: 1.5,
            }}
          >
            {item.icon}
          </IconButton>
        </Tooltip>
      ))}
    </Box>
  );
}
