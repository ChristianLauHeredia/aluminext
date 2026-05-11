import { useState } from 'react';
import {
  Box, Typography, Button, IconButton, Menu, MenuItem,
  Breadcrumbs, Link, Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SolarPowerIcon from '@mui/icons-material/SolarPower';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { useProject } from '../../context/ProjectContext';

export default function Header() {
  const { state } = useProject();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        px: 2,
        py: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        gap: 2,
        minHeight: 56,
      }}
    >
      {/* Logo */}
      <Typography
        variant="h6"
        color="primary"
        sx={{ fontFamily: 'monospace', mr: 1, cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 700 }}
      >
        ///A
      </Typography>

      {/* Title + Breadcrumb */}
      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <SolarPowerIcon color="primary" fontSize="small" />
          <Typography variant="subtitle1" noWrap sx={{ fontWeight: 600 }}>
            {state.project.name}
          </Typography>
        </Box>
        <Breadcrumbs separator="/" sx={{ '& .MuiBreadcrumbs-ol': { flexWrap: 'nowrap' } }}>
          <Link underline="hover" color="inherit" href="#" sx={{ fontSize: 12 }}>lau</Link>
          <Link underline="hover" color="inherit" href="#" sx={{ fontSize: 12 }}>
            {state.project.name}
          </Link>
          <Typography color="primary" sx={{ fontSize: 12 }}>Sembrado de paneles</Typography>
        </Breadcrumbs>
      </Box>

      {/* Back button */}
      <Button startIcon={<ArrowBackIcon />} variant="text" size="small" sx={{ whiteSpace: 'nowrap' }}>
        Regresar
      </Button>

      {/* Generate Report */}
      <Button
        variant="contained"
        startIcon={<AssessmentIcon />}
        size="medium"
        sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}
        onClick={() => alert('Generando reporte...')}
      >
        Generar Reporte
      </Button>

      {/* User avatar */}
      <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
        <AccountCircleIcon />
      </IconButton>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        <MenuItem disabled>Christian Lau</MenuItem>
        <Divider />
        <MenuItem onClick={() => setAnchorEl(null)}>Cerrar sesión</MenuItem>
      </Menu>
    </Box>
  );
}
