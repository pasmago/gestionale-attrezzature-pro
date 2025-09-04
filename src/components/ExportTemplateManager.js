import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Typography,
  Box,
  Chip,
  Divider,
  Alert,
  Tooltip,
  Card,
  CardContent,
  CardActions
} from '@mui/material';
import {
  Save as SaveIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Assignment as TemplateIcon,
  Close as CloseIcon,
  Add as AddIcon,
  Download as DownloadIcon
} from '@mui/icons-material';

const ExportTemplateManager = ({ 
  open, 
  onClose, 
  currentConfig, 
  onApplyTemplate, 
  onSaveTemplate 
}) => {
  const [templates, setTemplates] = useState([]);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  useEffect(() => {
    // Carica i template salvati dal localStorage
    const savedTemplates = localStorage.getItem('exportTemplates');
    if (savedTemplates) {
      setTemplates(JSON.parse(savedTemplates));
    } else {
      // Template predefiniti
      const defaultTemplates = [
        {
          id: 'basic-info',
          name: 'Informazioni Base',
          description: 'Nome, email, telefono e stato',
          fields: ['nome', 'email', 'telefono', 'stato'],
          format: 'excel',
          filters: {},
          isDefault: true
        },
        {
          id: 'complete-profile',
          name: 'Profilo Completo',
          description: 'Tutti i campi disponibili',
          fields: ['nome', 'email', 'telefono', 'tipo', 'stato', 'rating', 'indirizzo', 'dataRegistrazione', 'ultimoOrdine', 'totaleOrdini'],
          format: 'excel',
          filters: {},
          isDefault: true
        },
        {
          id: 'financial-report',
          name: 'Report Finanziario',
          description: 'Focus su dati economici',
          fields: ['nome', 'tipo', 'rating', 'ultimoOrdine', 'totaleOrdini'],
          format: 'pdf',
          filters: { minRating: 3 },
          isDefault: true
        }
      ];
      setTemplates(defaultTemplates);
      localStorage.setItem('exportTemplates', JSON.stringify(defaultTemplates));
    }
  }, []);

  const saveTemplate = () => {
    if (!newTemplateName.trim()) return;

    const newTemplate = {
      id: Date.now().toString(),
      name: newTemplateName,
      description: `Template personalizzato con ${currentConfig.selectedFields?.length || 0} campi`,
      fields: currentConfig.selectedFields || [],
      format: currentConfig.format || 'excel',
      filters: currentConfig.filters || {},
      isDefault: false,
      createdAt: new Date().toISOString()
    };

    const updatedTemplates = [...templates, newTemplate];
    setTemplates(updatedTemplates);
    localStorage.setItem('exportTemplates', JSON.stringify(updatedTemplates));
    
    setNewTemplateName('');
    setShowSaveDialog(false);
    
    if (onSaveTemplate) {
      onSaveTemplate(newTemplate);
    }
  };

  const deleteTemplate = (templateId) => {
    const updatedTemplates = templates.filter(t => t.id !== templateId);
    setTemplates(updatedTemplates);
    localStorage.setItem('exportTemplates', JSON.stringify(updatedTemplates));
  };

  const applyTemplate = (template) => {
    if (onApplyTemplate) {
      onApplyTemplate(template);
    }
    onClose();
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

  const getFormatColor = (format) => {
    switch (format) {
      case 'excel': return 'success';
      case 'csv': return 'info';
      case 'pdf': return 'error';
      case 'json': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TemplateIcon color="primary" />
            <Typography variant="h6">Gestione Template di Esportazione</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        {/* Sezione Salva Template Corrente */}
        <Card sx={{ mb: 3, bgcolor: 'primary.50' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              💾 Salva Configurazione Corrente
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Salva la configurazione attuale come template riutilizzabile
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <TextField
                size="small"
                placeholder="Nome del template..."
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                sx={{ flexGrow: 1 }}
              />
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={saveTemplate}
                disabled={!newTemplateName.trim()}
              >
                Salva
              </Button>
            </Box>
            {currentConfig.selectedFields && Array.isArray(currentConfig.selectedFields) && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Campi selezionati: {currentConfig.selectedFields.length}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                  {currentConfig.selectedFields.slice(0, 5).map(field => (
                    <Chip key={field} label={getFieldLabel(field)} size="small" />
                  ))}
                  {currentConfig.selectedFields.length > 5 && (
                    <Chip label={`+${currentConfig.selectedFields.length - 5} altri`} size="small" variant="outlined" />
                  )}
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>

        <Divider sx={{ my: 2 }} />

        {/* Lista Template Salvati */}
        <Typography variant="h6" gutterBottom>
          📋 Template Salvati
        </Typography>
        
        {templates.length === 0 ? (
          <Alert severity="info">
            Nessun template salvato. Crea il tuo primo template dalla configurazione corrente!
          </Alert>
        ) : (
          <Box sx={{ display: 'grid', gap: 2 }}>
            {templates.map((template) => (
              <Card key={template.id} variant="outlined">
                <CardContent sx={{ pb: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      {template.name}
                      {template.isDefault && (
                        <Chip label="Predefinito" size="small" color="primary" sx={{ ml: 1 }} />
                      )}
                    </Typography>
                    <Chip 
                      label={template.format?.toUpperCase()} 
                      size="small" 
                      color={getFormatColor(template.format)}
                    />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {template.description}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {template.fields.slice(0, 4).map(field => (
                      <Chip key={field} label={getFieldLabel(field)} size="small" variant="outlined" />
                    ))}
                    {template.fields.length > 4 && (
                      <Chip 
                        label={`+${template.fields.length - 4}`} 
                        size="small" 
                        variant="outlined" 
                        color="secondary"
                      />
                    )}
                  </Box>
                </CardContent>
                
                <CardActions sx={{ pt: 0 }}>
                  <Button 
                    size="small" 
                    startIcon={<DownloadIcon />}
                    onClick={() => applyTemplate(template)}
                  >
                    Applica
                  </Button>
                  {!template.isDefault && (
                    <Tooltip title="Elimina template">
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={() => deleteTemplate(template.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </CardActions>
              </Card>
            ))}
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="outlined">
          Chiudi
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExportTemplateManager;