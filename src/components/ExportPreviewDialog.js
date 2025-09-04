import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
  Chip,
  TablePagination,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Close as CloseIcon,
  Download as DownloadIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';

const ExportPreviewDialog = ({ open, onClose, data, selectedFields, exportFormat, onConfirmExport }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [previewData, setPreviewData] = useState([]);

  useEffect(() => {
    if (data && selectedFields && Array.isArray(selectedFields)) {
      // Filtra i dati in base ai campi selezionati
      const filtered = data.map(item => {
        const filteredItem = {};
        selectedFields.forEach(field => {
          if (field === 'nome') filteredItem.nome = item.nome;
          if (field === 'email') filteredItem.email = item.email;
          if (field === 'telefono') filteredItem.telefono = item.telefono;
          if (field === 'tipo') filteredItem.tipo = item.tipo;
          if (field === 'stato') filteredItem.stato = item.stato;
          if (field === 'rating') filteredItem.rating = item.rating;
          if (field === 'indirizzo') filteredItem.indirizzo = item.indirizzo;
          if (field === 'dataRegistrazione') filteredItem.dataRegistrazione = item.dataRegistrazione;
          if (field === 'ultimoOrdine') filteredItem.ultimoOrdine = item.ultimoOrdine;
          if (field === 'totaleOrdini') filteredItem.totaleOrdini = item.totaleOrdini;
        });
        return filteredItem;
      });
      setPreviewData(filtered);
    }
  }, [data, selectedFields]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getFieldLabel = (field) => {
    const labels = {
      nome: 'Nome',
      email: 'Email',
      telefono: 'Telefono',
      tipo: 'Tipo',
      stato: 'Stato',
      rating: 'Rating',
      indirizzo: 'Indirizzo',
      dataRegistrazione: 'Data Registrazione',
      ultimoOrdine: 'Ultimo Ordine',
      totaleOrdini: 'Totale Ordini'
    };
    return labels[field] || field;
  };

  const renderCellValue = (value, field) => {
    if (field === 'stato') {
      const color = value === 'Attivo' ? 'success' : value === 'Sospeso' ? 'warning' : 'error';
      return <Chip label={value} color={color} size="small" />;
    }
    if (field === 'rating') {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="body2">{value}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>⭐</Typography>
        </Box>
      );
    }
    if (field === 'totaleOrdini') {
      return (
        <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          €{value?.toLocaleString() || '0'}
        </Typography>
      );
    }
    return value || '-';
  };

  const getFormatIcon = (format) => {
    switch (format) {
      case 'excel': return '📊';
      case 'csv': return '📄';
      case 'pdf': return '📋';
      case 'json': return '🔧';
      default: return '📁';
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: { height: '80vh' }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <VisibilityIcon color="primary" />
            <Typography variant="h6">Anteprima Esportazione</Typography>
            <Chip 
              label={`${getFormatIcon(exportFormat)} ${exportFormat?.toUpperCase()}`} 
              color="primary" 
              variant="outlined" 
              size="small"
            />
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Anteprima di {previewData.length} record con {selectedFields?.length || 0} campi selezionati
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
            {(selectedFields && Array.isArray(selectedFields) ? selectedFields : []).map(field => (
              <Chip 
                key={field} 
                label={getFieldLabel(field)} 
                size="small" 
                variant="outlined"
                color="secondary"
              />
            ))}
          </Box>
        </Box>

        <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                {(selectedFields && Array.isArray(selectedFields) ? selectedFields : []).map(field => (
                  <TableCell key={field} sx={{ fontWeight: 'bold', backgroundColor: 'grey.50' }}>
                    {getFieldLabel(field)}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {previewData
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((row, index) => (
                  <TableRow key={index} hover>
                    {(selectedFields && Array.isArray(selectedFields) ? selectedFields : []).map(field => (
                      <TableCell key={field}>
                        {renderCellValue(row[field], field)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              }
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={previewData.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="Righe per pagina:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} di ${count}`}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="outlined">
          Annulla
        </Button>
        <Tooltip title={`Esporta ${previewData.length} record in formato ${exportFormat?.toUpperCase()}`}>
          <Button 
            onClick={onConfirmExport} 
            variant="contained" 
            startIcon={<DownloadIcon />}
            sx={{ minWidth: 140 }}
          >
            Conferma Esportazione
          </Button>
        </Tooltip>
      </DialogActions>
    </Dialog>
  );
};

export default ExportPreviewDialog;