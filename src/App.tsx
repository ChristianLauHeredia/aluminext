import { ThemeProvider, CssBaseline } from '@mui/material';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProjectProvider } from './context/ProjectContext';
import { theme } from './styles/theme';
import MainLayout from './components/layout/MainLayout';

export default function App() {
  return (
    <ProjectProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <Routes>
            <Route path="/panel-layout/:projectId" element={<MainLayout />} />
            <Route path="*" element={<Navigate to="/panel-layout/b0fba949-86ee-439e-a69e-dcc40d7a0955" replace />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </ProjectProvider>
  );
}
