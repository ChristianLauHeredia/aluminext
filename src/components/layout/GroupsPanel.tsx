import { useState } from 'react';
import {
  Box, Typography, IconButton, Tooltip, Table, TableHead, TableBody,
  TableRow, TableCell, Select, MenuItem, TextField, Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import { v4 as uuidv4 } from 'uuid';
import { useProject } from '../../context/ProjectContext';
import type { Segment, SegmentGroup } from '../../types';
import { TIPO_TECHO_LABELS, TIPO_SISTEMA_LABELS, PANEL_SPECS } from '../../types/constants';

interface Props {
  segment: Segment;
}

type EditingRow = Omit<SegmentGroup, 'id'> & { id: string | '__new__' };

const BLANK_ROW: EditingRow = {
  id: '__new__',
  orientacion: 'portrait',
  fila: 1,
  columna: 1,
  repeticiones: 1,
  panel: PANEL_SPECS.name,
};

export default function GroupsPanel({ segment }: Props) {
  const { dispatch } = useProject();
  const [editingId, setEditingId] = useState<string | '__new__' | null>(null);
  const [draft, setDraft] = useState<EditingRow>(BLANK_ROW);

  const startNew = () => {
    setDraft({ ...BLANK_ROW });
    setEditingId('__new__');
  };

  const startEdit = (group: SegmentGroup) => {
    setDraft({ ...group });
    setEditingId(group.id);
  };

  const cancel = () => setEditingId(null);

  const save = () => {
    if (editingId === '__new__') {
      const group: SegmentGroup = { ...draft, id: uuidv4() };
      dispatch({ type: 'ADD_GROUP', payload: { segmentId: segment.id, group } });
    } else {
      dispatch({ type: 'UPDATE_GROUP', payload: { segmentId: segment.id, group: draft as SegmentGroup } });
    }
    setEditingId(null);
  };

  const remove = (groupId: string) => {
    dispatch({ type: 'DELETE_GROUP', payload: { segmentId: segment.id, groupId } });
  };

  const patch = (field: keyof EditingRow, value: unknown) =>
    setDraft((d) => ({ ...d, [field]: value }));

  return (
    <Box
      sx={{
        width: 420,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          px: 1.5,
          py: 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Lista de grupos</Typography>
          <Typography variant="caption" color="text.secondary">
            {TIPO_TECHO_LABELS[segment.tipoTecho]} · {TIPO_SISTEMA_LABELS[segment.tipoSistema]}
          </Typography>
        </Box>
        <Tooltip title="Agregar grupo">
          <span>
            <IconButton size="small" onClick={startNew} disabled={editingId !== null}>
              <AddIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'auto' }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700, fontSize: 11, whiteSpace: 'nowrap' }}>Orientación</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 11 }}>Fila</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 11 }}>Col.</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 11 }}>Rep.</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 11, minWidth: 100 }}>Panel</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 11 }} align="right">Acc.</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {segment.groups.map((group) =>
              editingId === group.id ? (
                <EditRow key={group.id} draft={draft} patch={patch} onSave={save} onCancel={cancel} />
              ) : (
                <TableRow key={group.id} hover>
                  <TableCell>
                    <Chip
                      label={group.orientacion === 'portrait' ? 'Portrait' : 'Landscape'}
                      size="small"
                      variant="outlined"
                      sx={{ fontSize: 10, height: 20 }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontSize: 12 }}>{group.fila}</TableCell>
                  <TableCell sx={{ fontSize: 12 }}>{group.columna}</TableCell>
                  <TableCell sx={{ fontSize: 12 }}>{group.repeticiones}</TableCell>
                  <TableCell sx={{ fontSize: 11, maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {group.panel}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="Editar">
                      <IconButton size="small" onClick={() => startEdit(group)} disabled={editingId !== null}>
                        <EditIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton size="small" onClick={() => remove(group.id)} disabled={editingId !== null}>
                        <DeleteIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              )
            )}

            {editingId === '__new__' && (
              <EditRow draft={draft} patch={patch} onSave={save} onCancel={cancel} />
            )}

            {segment.groups.length === 0 && editingId === null && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.disabled', fontSize: 12 }}>
                  Sin grupos — presiona + para agregar
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
}

interface EditRowProps {
  draft: EditingRow;
  patch: (field: keyof EditingRow, value: unknown) => void;
  onSave: () => void;
  onCancel: () => void;
}

function EditRow({ draft, patch, onSave, onCancel }: EditRowProps) {
  return (
    <TableRow sx={{ bgcolor: 'action.selected' }}>
      <TableCell>
        <Select
          value={draft.orientacion}
          onChange={(e) => patch('orientacion', e.target.value)}
          size="small"
          sx={{ fontSize: 11, minWidth: 90 }}
        >
          <MenuItem value="portrait" sx={{ fontSize: 11 }}>Portrait</MenuItem>
          <MenuItem value="landscape" sx={{ fontSize: 11 }}>Landscape</MenuItem>
        </Select>
      </TableCell>
      <TableCell>
        <TextField
          type="number"
          value={draft.fila}
          onChange={(e) => patch('fila', Number(e.target.value))}
          size="small"
          slotProps={{ htmlInput: { min: 1, style: { width: 40, fontSize: 12 } } }}
        />
      </TableCell>
      <TableCell>
        <TextField
          type="number"
          value={draft.columna}
          onChange={(e) => patch('columna', Number(e.target.value))}
          size="small"
          slotProps={{ htmlInput: { min: 1, style: { width: 40, fontSize: 12 } } }}
        />
      </TableCell>
      <TableCell>
        <TextField
          type="number"
          value={draft.repeticiones}
          onChange={(e) => patch('repeticiones', Number(e.target.value))}
          size="small"
          slotProps={{ htmlInput: { min: 1, style: { width: 40, fontSize: 12 } } }}
        />
      </TableCell>
      <TableCell>
        <TextField
          value={draft.panel}
          onChange={(e) => patch('panel', e.target.value)}
          size="small"
          slotProps={{ htmlInput: { style: { width: 90, fontSize: 11 } } }}
        />
      </TableCell>
      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
        <Tooltip title="Guardar">
          <IconButton size="small" color="primary" onClick={onSave}>
            <CheckIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Cancelar">
          <IconButton size="small" onClick={onCancel}>
            <CloseIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
      </TableCell>
    </TableRow>
  );
}
