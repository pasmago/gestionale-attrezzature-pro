import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Typography,
  Box,
  Grid,
  Paper,
  Chip,
  TextField,
  RadioGroup,
  Radio,
  Divider,
  Alert,
  LinearProgress,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  GetApp,
  PictureAsPdf,
  TableChart,
  Description,
  FilterList,
  Settings,
  Download,
  Close as CloseIcon,
  Visibility as VisibilityIcon,
  Assignment as TemplateIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import ExportPreviewDialog from './ExportPreviewDialog';
import ExportTemplateManager from './ExportTemplateManager';
import ScheduledExportManager from './ScheduledExportManager';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const AdvancedExportDialog = ({ open, onClose, data, title = "Esportazione Dati" }) => {
  const [exportFormat, setExportFormat] = useState('excel');
  const [selectedFields, setSelectedFields] = useState({
    name: true,
    type: true,
    email: true,
    phone: true,
    address: true,
    city: true,
    country: true,
    status: true,
    rating: true,
    specializations: true,
    contactPerson: true,
    website: true,
    taxId: false,
    bankDetails: false,
    paymentTerms: false,
    notes: false,
    createdAt: true,
    updatedAt: false
  });
  const [filterOptions, setFilterOptions] = useState({
    status: 'all',
    type: 'all',
    minRating: 0,
    dateRange: 'all'
  });
  const [fileName, setFileName] = useState('fornitori_export');
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showScheduler, setShowScheduler] = useState(false);

  const formatOptions = [
    { value: 'excel', label: 'Excel (.xlsx)', icon: <TableChart color="success" /> },
    { value: 'csv', label: 'CSV (.csv)', icon: <Description color="primary" /> },
    { value: 'pdf', label: 'PDF (.pdf)', icon: <PictureAsPdf color="error" /> },
    { value: 'json', label: 'JSON (.json)', icon: <Settings color="info" /> }
  ];

  const fieldLabels = {
    name: 'Nome',
    type: 'Tipo',
    email: 'Email',
    phone: 'Telefono',
    address: 'Indirizzo',
    city: 'Città',
    country: 'Paese',
    status: 'Stato',
    rating: 'Valutazione',
    specializations: 'Specializzazioni',
    contactPerson: 'Persona di Contatto',
    website: 'Sito Web',
    taxId: 'Codice Fiscale',
    bankDetails: 'Dettagli Bancari',
    paymentTerms: 'Termini di Pagamento',
    notes: 'Note',
    createdAt: 'Data Creazione',
    updatedAt: 'Ultimo Aggiornamento'
  };

  const handleFieldChange = (field) => {
    setSelectedFields(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const selectAllFields = () => {
    const allSelected = Object.keys(fieldLabels).reduce((acc, field) => {
      acc[field] = true;
      return acc;
    }, {});
    setSelectedFields(allSelected);
  };

  const selectEssentialFields = () => {
    setSelectedFields({
      name: true,
      type: true,
      email: true,
      phone: true,
      status: true,
      rating: true,
      city: true,
      contactPerson: true,
      createdAt: true,
      ...Object.keys(fieldLabels).reduce((acc, field) => {
        if (!['name', 'type', 'email', 'phone', 'status', 'rating', 'city', 'contactPerson', 'createdAt'].includes(field)) {
          acc[field] = false;
        }
        return acc;
      }, {})
    });
  };

  const filterData = (data) => {
    return data.filter(item => {
      // Filtro per stato
      if (filterOptions.status !== 'all' && item.status !== filterOptions.status) {
        return false;
      }
      
      // Filtro per tipo
      if (filterOptions.type !== 'all' && item.type !== filterOptions.type) {
        return false;
      }
      
      // Filtro per rating minimo
      if (item.rating < filterOptions.minRating) {
        return false;
      }
      
      return true;
    });
  };

  const prepareDataForExport = () => {
    const filteredData = filterData(data);
    const selectedFieldKeys = Object.keys(selectedFields).filter(key => selectedFields[key]);
    
    return filteredData.map(item => {
      const exportItem = {};
      selectedFieldKeys.forEach(field => {
        if (field === 'specializations' && Array.isArray(item[field])) {
          exportItem[fieldLabels[field]] = item[field].join(', ');
        } else if (field === 'status') {
          exportItem[fieldLabels[field]] = item[field] === 'active' ? 'Attivo' : 
                                          item[field] === 'inactive' ? 'Inattivo' : 'Sospeso';
        } else if (field === 'type') {
          exportItem[fieldLabels[field]] = item[field] === 'supplier' ? 'Fornitore' : 
                                          item[field] === 'manufacturer' ? 'Produttore' : 'Partner';
        } else if (field === 'createdAt' || field === 'updatedAt') {
          exportItem[fieldLabels[field]] = item[field] ? new Date(item[field]).toLocaleDateString('it-IT') : '';
        } else {
          exportItem[fieldLabels[field]] = item[field] || '';
        }
      });
      return exportItem;
    });
  };

  const exportToExcel = async () => {
    const exportData = prepareDataForExport();
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Fornitori');
    
    // Styling
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const address = XLSX.utils.encode_col(C) + "1";
      if (!ws[address]) continue;
      ws[address].s = {
        font: { bold: true },
        fill: { fgColor: { rgb: "EEEEEE" } }
      };
    }
    
    XLSX.writeFile(wb, `${fileName}.xlsx`);
  };

  const exportToCSV = () => {
    const exportData = prepareDataForExport();
    const ws = XLSX.utils.json_to_sheet(exportData);
    const csv = XLSX.utils.sheet_to_csv(ws);
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${fileName}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    const exportData = prepareDataForExport();
    const doc = new jsPDF('l', 'mm', 'a4'); // landscape
    
    // Titolo
    doc.setFontSize(16);
    doc.text('Report Fornitori', 14, 15);
    doc.setFontSize(10);
    doc.text(`Generato il: ${new Date().toLocaleDateString('it-IT')}`, 14, 22);
    doc.text(`Totale record: ${exportData.length}`, 14, 27);
    
    // Tabella
    const headers = Object.keys(exportData[0] || {});
    const rows = exportData.map(item => headers.map(header => item[header]));
    
    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 35,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [66, 139, 202] },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      margin: { top: 35 }
    });
    
    doc.save(`${fileName}.pdf`);
  };

  const exportToJSON = () => {
    const exportData = prepareDataForExport();
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName}.json`;
    link.click();
  };

  const openPreview = () => {
    setShowPreview(true);
  };

  const openTemplateManager = () => {
    setShowTemplates(true);
  };

  const openScheduler = () => {
    setShowScheduler(true);
  };

  const applyTemplate = (template) => {
    setSelectedFields(template.fields);
    setExportFormat(template.format);
    if (template.filters.status) setFilterOptions(prev => ({ ...prev, status: template.filters.status }));
    if (template.filters.type) setFilterOptions(prev => ({ ...prev, type: template.filters.type }));
    if (template.filters.minRating) setFilterOptions(prev => ({ ...prev, minRating: template.filters.minRating }));
  };

  const getCurrentConfig = () => {
    return {
      selectedFields: Object.keys(selectedFields).filter(key => selectedFields[key]),
      format: exportFormat,
      filters: {
        status: filterOptions.status,
        type: filterOptions.type,
        minRating: filterOptions.minRating
      }
    };
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportProgress(0);
    
    // Simulazione progresso
    const progressInterval = setInterval(() => {
      setExportProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 100);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simula elaborazione
      
      switch (exportFormat) {
        case 'excel':
          await exportToExcel();
          break;
        case 'csv':
          exportToCSV();
          break;
        case 'pdf':
          exportToPDF();
          break;
        case 'json':
          exportToJSON();
          break;
        default:
          break;
      }
      
      setExportProgress(100);
      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(0);
        onClose();
      }, 500);
      
    } catch (error) {
      console.error('Errore durante l\'esportazione:', error);
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const selectedFieldsCount = Object.values(selectedFields).filter(Boolean).length;
  const filteredDataCount = filterData(data).length;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Download color="primary" />
            <Typography variant="h6">{title}</Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
             <Tooltip title="Esportazioni Programmate">
               <IconButton onClick={openScheduler} color="secondary">
                 <ScheduleIcon />
               </IconButton>
             </Tooltip>
             <Tooltip title="Gestisci Template">
               <IconButton onClick={openTemplateManager} color="primary">
                 <TemplateIcon />
               </IconButton>
             </Tooltip>
             <IconButton onClick={onClose} color="inherit">
               <CloseIcon />
             </IconButton>
           </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Grid container spacing={3}>
          {/* Formato di esportazione */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Formato di Esportazione
            </Typography>
            <RadioGroup
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value)}
              row
            >
              {formatOptions.map(option => (
                <FormControlLabel
                  key={option.value}
                  value={option.value}
                  control={<Radio />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {option.icon}
                      {option.label}
                    </Box>
                  }
                />
              ))}
            </RadioGroup>
          </Grid>
          
          <Grid item xs={12}>
            <Divider />
          </Grid>
          
          {/* Nome file */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Nome File"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              helperText="Senza estensione"
            />
          </Grid>
          
          {/* Filtri */}
          <Grid item xs={12} sm={6}>
            <Typography variant="h6" gutterBottom>
              Filtri Dati
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Stato</InputLabel>
                  <Select
                    value={filterOptions.status}
                    label="Stato"
                    onChange={(e) => setFilterOptions(prev => ({ ...prev, status: e.target.value }))}
                  >
                    <MenuItem value="all">Tutti</MenuItem>
                    <MenuItem value="active">Attivi</MenuItem>
                    <MenuItem value="inactive">Inattivi</MenuItem>
                    <MenuItem value="suspended">Sospesi</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Tipo</InputLabel>
                  <Select
                    value={filterOptions.type}
                    label="Tipo"
                    onChange={(e) => setFilterOptions(prev => ({ ...prev, type: e.target.value }))}
                  >
                    <MenuItem value="all">Tutti</MenuItem>
                    <MenuItem value="supplier">Fornitori</MenuItem>
                    <MenuItem value="manufacturer">Produttori</MenuItem>
                    <MenuItem value="partner">Partner</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Grid>
          
          <Grid item xs={12}>
            <Divider />
          </Grid>
          
          {/* Selezione campi */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Campi da Esportare
              </Typography>
              <Box>
                <Button size="small" onClick={selectEssentialFields} sx={{ mr: 1 }}>
                  Essenziali
                </Button>
                <Button size="small" onClick={selectAllFields}>
                  Seleziona Tutti
                </Button>
              </Box>
            </Box>
            
            <Paper sx={{ p: 2, maxHeight: 300, overflow: 'auto' }}>
              <FormGroup>
                <Grid container>
                  {Object.entries(fieldLabels).map(([field, label]) => (
                    <Grid item xs={6} sm={4} key={field}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={selectedFields[field]}
                            onChange={() => handleFieldChange(field)}
                            size="small"
                          />
                        }
                        label={label}
                      />
                    </Grid>
                  ))}
                </Grid>
              </FormGroup>
            </Paper>
          </Grid>
          
          {/* Riepilogo */}
          <Grid item xs={12}>
            <Alert severity="info">
              <Typography variant="body2">
                <strong>Riepilogo:</strong> {filteredDataCount} record, {selectedFieldsCount} campi selezionati
              </Typography>
            </Alert>
          </Grid>
          
          {/* Progress bar durante esportazione */}
          {isExporting && (
            <Grid item xs={12}>
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Esportazione in corso... {exportProgress}%
                </Typography>
                <LinearProgress variant="determinate" value={exportProgress} />
              </Box>
            </Grid>
          )}
        </Grid>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose} disabled={isExporting}>
          Annulla
        </Button>
        <Button
          onClick={openPreview}
          variant="outlined"
          startIcon={<VisibilityIcon />}
          disabled={selectedFieldsCount === 0}
          sx={{ mr: 1 }}
        >
          Anteprima
        </Button>
        <Button
          onClick={handleExport}
          variant="contained"
          disabled={selectedFieldsCount === 0 || isExporting}
          startIcon={<GetApp />}
        >
          {isExporting ? 'Esportazione...' : 'Esporta'}
        </Button>
      </DialogActions>

      {/* Preview Dialog */}
      <ExportPreviewDialog
        open={showPreview}
        onClose={() => setShowPreview(false)}
        data={filterData(data)}
        selectedFields={Object.keys(selectedFields).filter(key => selectedFields[key])}
        exportFormat={exportFormat}
        onConfirmExport={() => {
          setShowPreview(false);
          handleExport();
        }}
      />

      {/* Template Manager */}
       <ExportTemplateManager
         open={showTemplates}
         onClose={() => setShowTemplates(false)}
         currentConfig={getCurrentConfig()}
         onApplyTemplate={applyTemplate}
       />

       {/* Scheduled Export Manager */}
       <ScheduledExportManager
         open={showScheduler}
         onClose={() => setShowScheduler(false)}
         exportConfig={getCurrentConfig()}
       />
    </Dialog>
  );
};

export default AdvancedExportDialog;