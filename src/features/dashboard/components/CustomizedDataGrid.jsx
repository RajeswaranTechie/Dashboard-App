import * as React from 'react';
import { DataGrid, useGridApiRef } from '@mui/x-data-grid';
import Box from '@mui/material/Box';

function StatusPill({ value }) {
  const label = String(value ?? '');
  const v = label.toLowerCase();

  const cfg =
    v === 'success'
      ? { color: '#2e7d32', bg: '#eaf7ea', border: '#b6e7b6' }
      : v === 'warning'
      ? { color: '#ed6c02', bg: '#fff4e5', border: '#ffd59e' }
      : { color: '#d32f2f', bg: '#fdecea', border: '#f5c2c7' };

  return (
    <Box
      sx={{
        px: 1,
        height: 22,
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        whiteSpace: 'nowrap',
        color: cfg.color,
        bgcolor: cfg.bg,
        border: `1px solid ${cfg.border}`,
      }}
    >
      {label}
    </Box>
  );
}

const columns = [
  {
    field: 'filename',
    headerName: 'Filename',
    flex: 1,
    minWidth: 260,
    renderCell: (params) => String(params.value ?? '').replace(/\.json$/i, ''),
  },
  {
    field: 'status',
    headerName: 'Status',
    headerAlign: 'center',
    align: 'center',
    minWidth: 110,
    renderCell: (params) => <StatusPill value={params.value} />,
  },
  { field: 'started', headerName: 'Started', minWidth: 180 },
  {
    field: 'totalDocuments',
    headerName: 'Total Documents',
    type: 'number',
    headerAlign: 'right',
    align: 'right',
    minWidth: 150,
  },
  {
    field: 'relevantDocuments',
    headerName: 'Relevant Documents',
    type: 'number',
    headerAlign: 'right',
    align: 'right',
    minWidth: 170,
  },
];

export default function CustomizedDataGrid({ rows }) {
  const apiRef = useGridApiRef();

  const autosize = React.useCallback(() => {
    if (!apiRef.current) return;
    apiRef.current.autosizeColumns({
      includeHeaders: true,
      includeOutliers: true,
      expand: false,
      columns: ['status', 'started', 'totalDocuments', 'relevantDocuments'],
    });
  }, [apiRef]);

  React.useEffect(() => {
    if (!rows?.length) return;
    const id = requestAnimationFrame(() => {
      autosize();
      requestAnimationFrame(autosize);
    });
    return () => cancelAnimationFrame(id);
  }, [rows?.length, autosize]);

  React.useEffect(() => {
    const onResize = () => autosize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [autosize]);

  return (
    <DataGrid
      apiRef={apiRef}
      rows={rows}
      columns={columns}
      density="compact"
      disableColumnResize
      sx={{
        height: '100%',

        // ✅ Theme-driven (auto switches like Cards)
        bgcolor: 'background.paper',
        color: 'text.primary',

        // Outer border
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,

        // Header styling
        '& .MuiDataGrid-columnHeaders': {
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider',
        },
        '& .MuiDataGrid-columnHeaderTitle': {
          fontWeight: 700,
          color: 'text.primary',
        },
        '& .MuiDataGrid-sortIcon, & .MuiDataGrid-menuIconButton': {
          color: 'text.secondary',
        },

        // Cells
        '& .MuiDataGrid-cell': {
          color: 'text.primary',
          borderBottomColor: 'divider',
        },

        // Hover (theme-driven)
        '& .MuiDataGrid-row:hover': {
          bgcolor: 'action.hover',
        },

        // Line between rows
        '& .MuiDataGrid-row:not(:last-child)': {
          borderBottom: 1,
          borderColor: 'divider',
        },

        // Footer / pagination (theme-driven)
        '& .MuiDataGrid-footerContainer': {
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderTop: 1,
          borderColor: 'divider',
        },
        '& .MuiTablePagination-root': {
          color: 'text.primary',
        },
        '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
          color: 'text.primary',
        },
        '& .MuiTablePagination-select': {
          color: 'text.primary',
        },
        '& .MuiTablePagination-selectIcon': {
          color: 'text.secondary',
        },
        '& .MuiTablePagination-actions button': {
          color: 'text.primary',
        },
      }}
      initialState={{
        pagination: { paginationModel: { pageSize: 8 } },
      }}
      pageSizeOptions={[8, 10, 20, 50]}
      disableVirtualization
    />
  );
}
