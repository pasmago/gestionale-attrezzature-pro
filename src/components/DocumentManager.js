import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Chip,
  Avatar,
  Divider,
  Alert,
  MenuItem
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Description as DocumentIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Assignment as ContractIcon,
  Security as CertificationIcon,
  Receipt as InvoiceIcon,
  Folder as FolderIcon
} from '@mui/icons-material';

const DocumentManager = () => {
  const [documents, setDocuments] = useState([]);

  // Carica i documenti salvati da localStorage all'avvio
  useEffect(() => {
    const savedDocuments = localStorage.getItem('uploadedDocuments');
    if (savedDocuments) {
      setDocuments(JSON.parse(savedDocuments));
    } else {
      // Documenti dimostrativi di default
      const defaultDocuments = [
        {
          id: 1,
          name: 'Contratto Fornitore ABC',
          type: 'contract',
          size: '2.5 MB',
          uploadDate: '2024-01-15',
          supplier: 'ABC Supplies',
          status: 'active'
        },
        {
          id: 2,
          name: 'Certificazione ISO 9001',
          type: 'certification',
          size: '1.8 MB',
          uploadDate: '2024-01-10',
          supplier: 'XYZ Materials',
          status: 'active'
        },
        {
          id: 3,
          name: 'Fattura Gennaio 2024',
          type: 'invoice',
          size: '0.5 MB',
          uploadDate: '2024-01-20',
          supplier: 'DEF Components',
          status: 'processed'
        }
      ];
      setDocuments(defaultDocuments);
    }
  }, []);

  const [openUpload, setOpenUpload] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadForm, setUploadForm] = useState({
    name: '',
    type: 'contract',
    supplier: ''
  });

  const documentTypes = {
    contract: { label: 'Contratto', icon: ContractIcon, color: 'primary' },
    certification: { label: 'Certificazione', icon: CertificationIcon, color: 'success' },
    invoice: { label: 'Fattura', icon: InvoiceIcon, color: 'warning' },
    other: { label: 'Altro', icon: DocumentIcon, color: 'default' }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setUploadForm(prev => ({
        ...prev,
        name: file.name
      }));
    }
  };

  const handleUpload = () => {
    if (selectedFile && uploadForm.name && uploadForm.supplier) {
      // Converti il file in base64 per salvarlo in localStorage
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileData = e.target.result;
        const newDocument = {
          id: Date.now(), // Usa timestamp per ID unico
          name: uploadForm.name,
          type: uploadForm.type,
          size: `${(selectedFile.size / 1024 / 1024).toFixed(1)} MB`,
          uploadDate: new Date().toISOString().split('T')[0],
          supplier: uploadForm.supplier,
          status: 'active',
          fileData: fileData, // Salva i dati del file
          fileType: selectedFile.type, // Salva il tipo MIME
          originalName: selectedFile.name
        };
        
        const updatedDocuments = [...documents, newDocument];
        setDocuments(updatedDocuments);
        
        // Salva in localStorage
        localStorage.setItem('uploadedDocuments', JSON.stringify(updatedDocuments));
        
        setOpenUpload(false);
        setSelectedFile(null);
        setUploadForm({ name: '', type: 'contract', supplier: '' });
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleDelete = (id) => {
    const updatedDocuments = documents.filter(doc => doc.id !== id);
    setDocuments(updatedDocuments);
    // Aggiorna localStorage
    localStorage.setItem('uploadedDocuments', JSON.stringify(updatedDocuments));
  };

  const handleView = (document) => {
    if (document.fileData) {
      // Se è un PDF, aprilo direttamente
      if (document.fileType === 'application/pdf') {
        const newWindow = window.open('', '_blank');
        newWindow.document.write(`
          <html>
            <head>
              <title>${document.name}</title>
              <style>
                body { margin: 0; padding: 0; }
                iframe { width: 100%; height: 100vh; border: none; }
              </style>
            </head>
            <body>
              <iframe src="${document.fileData}" type="application/pdf"></iframe>
            </body>
          </html>
        `);
        newWindow.document.close();
      } else if (document.fileType && document.fileType.startsWith('image/')) {
        // Se è un'immagine, mostrala in una nuova finestra
        const newWindow = window.open('', '_blank');
        newWindow.document.write(`
          <html>
            <head>
              <title>${document.name}</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 20px; text-align: center; }
                .header { border-bottom: 2px solid #1976d2; padding-bottom: 10px; margin-bottom: 20px; }
                .info { background: #f5f5f5; padding: 15px; border-radius: 5px; margin-bottom: 20px; text-align: left; }
                img { max-width: 100%; height: auto; border: 1px solid #ddd; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>${document.name}</h1>
              </div>
              <div class="info">
                <p><strong>Fornitore:</strong> ${document.supplier}</p>
                <p><strong>Tipo:</strong> ${document.type}</p>
                <p><strong>Dimensione:</strong> ${document.size}</p>
                <p><strong>Data caricamento:</strong> ${document.uploadDate}</p>
                <p><strong>Stato:</strong> ${document.status}</p>
              </div>
              <div>
                <img src="${document.fileData}" alt="${document.name}" />
              </div>
            </body>
          </html>
        `);
        newWindow.document.close();
      } else {
        // Per altri tipi di file, mostra le informazioni
        const newWindow = window.open('', '_blank');
        newWindow.document.write(`
          <html>
            <head>
              <title>${document.name}</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                .header { border-bottom: 2px solid #1976d2; padding-bottom: 10px; margin-bottom: 20px; }
                .info { background: #f5f5f5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
                .content { text-align: center; padding: 50px; background: #fafafa; border-radius: 5px; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>${document.name}</h1>
              </div>
              <div class="info">
                <p><strong>Fornitore:</strong> ${document.supplier}</p>
                <p><strong>Tipo:</strong> ${document.type}</p>
                <p><strong>Dimensione:</strong> ${document.size}</p>
                <p><strong>Data caricamento:</strong> ${document.uploadDate}</p>
                <p><strong>Stato:</strong> ${document.status}</p>
                <p><strong>Tipo file:</strong> ${document.fileType}</p>
              </div>
              <div class="content">
                <h2>Documento Caricato</h2>
                <p>File: ${document.originalName}</p>
                <p>Questo tipo di file non può essere visualizzato direttamente nel browser.</p>
                <p>Usa il pulsante Download per scaricare il file.</p>
              </div>
            </body>
          </html>
        `);
        newWindow.document.close();
      }
    } else {
      // Fallback per documenti dimostrativi
      const newWindow = window.open('', '_blank');
      newWindow.document.write(`
        <html>
          <head>
            <title>${document.name}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              .header { border-bottom: 2px solid #1976d2; padding-bottom: 10px; margin-bottom: 20px; }
              .info { background: #f5f5f5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
              .content { text-align: center; padding: 50px; background: #fafafa; border-radius: 5px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>${document.name}</h1>
            </div>
            <div class="info">
              <p><strong>Fornitore:</strong> ${document.supplier}</p>
              <p><strong>Tipo:</strong> ${document.type}</p>
              <p><strong>Dimensione:</strong> ${document.size}</p>
              <p><strong>Data caricamento:</strong> ${document.uploadDate}</p>
              <p><strong>Stato:</strong> ${document.status}</p>
            </div>
            <div class="content">
              <h2>Documento Dimostrativo</h2>
              <p>Questo è un documento di esempio.</p>
              <p>In un'implementazione reale, qui verrebbe mostrato il contenuto del documento.</p>
            </div>
          </body>
        </html>
      `);
      newWindow.document.close();
    }
  };

  const handleDownload = (doc) => {
    if (doc.fileData) {
      // Scarica il file reale
      const element = window.document.createElement('a');
      element.href = doc.fileData;
      element.download = doc.originalName || doc.name;
      window.document.body.appendChild(element);
      element.click();
      window.document.body.removeChild(element);
    } else {
      // Fallback per documenti dimostrativi
      const element = window.document.createElement('a');
      const fileContent = `Documento: ${doc.name}\nFornitore: ${doc.supplier}\nTipo: ${doc.type}\nData: ${doc.uploadDate}\n\nQuesto è un documento dimostrativo.`;
      const file = new Blob([fileContent], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = `${doc.name}.txt`;
      window.document.body.appendChild(element);
      element.click();
      window.document.body.removeChild(element);
    }
  };

  const getDocumentIcon = (type) => {
    const IconComponent = documentTypes[type]?.icon || DocumentIcon;
    return <IconComponent />;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'expired': return 'error';
      case 'processed': return 'info';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Gestione Documenti
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenUpload(true)}
        >
          Carica Documento
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Statistiche */}
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <DocumentIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">{documents.length}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Documenti Totali
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <ContractIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {documents.filter(d => d.type === 'contract').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Contratti
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <CertificationIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {documents.filter(d => d.type === 'certification').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Certificazioni
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <InvoiceIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {documents.filter(d => d.type === 'invoice').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Fatture
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Lista Documenti */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Documenti Recenti
            </Typography>
            <List>
              {documents.map((doc, index) => (
                <React.Fragment key={doc.id}>
                  <ListItem>
                    <ListItemIcon>
                      {getDocumentIcon(doc.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={doc.name}
                      secondary={
                        <Box>
                          <Typography variant="body2" component="span">
                            {doc.supplier} • {doc.size} • {doc.uploadDate}
                          </Typography>
                          <Box sx={{ mt: 1 }}>
                            <Chip
                              label={documentTypes[doc.type]?.label || 'Altro'}
                              size="small"
                              color={documentTypes[doc.type]?.color || 'default'}
                              sx={{ mr: 1 }}
                            />
                            <Chip
                              label={doc.status}
                              size="small"
                              color={getStatusColor(doc.status)}
                            />
                          </Box>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <IconButton 
                        size="small" 
                        sx={{ mr: 1 }}
                        onClick={() => handleView(doc)}
                        title="Visualizza documento"
                      >
                        <ViewIcon />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        sx={{ mr: 1 }}
                        onClick={() => handleDownload(doc)}
                        title="Scarica documento"
                      >
                        <DownloadIcon />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={() => handleDelete(doc.id)}
                        title="Elimina documento"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < documents.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>

      {/* Dialog Upload */}
      <Dialog open={openUpload} onClose={() => setOpenUpload(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Carica Nuovo Documento</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <input
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              style={{ display: 'none' }}
              id="file-upload"
              type="file"
              onChange={handleFileSelect}
            />
            <label htmlFor="file-upload">
              <Button
                variant="outlined"
                component="span"
                startIcon={<UploadIcon />}
                fullWidth
                sx={{ mb: 2 }}
              >
                Seleziona File
              </Button>
            </label>
            
            {selectedFile && (
              <Alert severity="info" sx={{ mb: 2 }}>
                File selezionato: {selectedFile.name}
              </Alert>
            )}

            <TextField
              fullWidth
              label="Nome Documento"
              value={uploadForm.name}
              onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              select
              label="Tipo Documento"
              value={uploadForm.type}
              onChange={(e) => setUploadForm(prev => ({ ...prev, type: e.target.value }))}
              sx={{ mb: 2 }}
            >
              {Object.entries(documentTypes).map(([key, type]) => (
                <MenuItem key={key} value={key}>
                  {type.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              label="Fornitore"
              value={uploadForm.supplier}
              onChange={(e) => setUploadForm(prev => ({ ...prev, supplier: e.target.value }))}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUpload(false)}>Annulla</Button>
          <Button 
            onClick={handleUpload} 
            variant="contained"
            disabled={!selectedFile || !uploadForm.name || !uploadForm.supplier}
          >
            Carica
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DocumentManager;