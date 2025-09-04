import React, { useState, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Divider,
  Paper
} from '@mui/material';
import {
  QrCode as QrCodeIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  Visibility as ViewIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import QRCode from 'qrcode';

const QRCodeGenerator = ({ equipment = [], open, onClose }) => {
  const [selectedEquipment, setSelectedEquipment] = useState('');
  const [qrCodeData, setQrCodeData] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const canvasRef = useRef(null);

  // Genera QR code per singola attrezzatura
  const generateQRCode = async (equipmentItem) => {
    if (!equipmentItem) return;

    setLoading(true);
    try {
      // Crea i dati del QR code con informazioni essenziali
      const qrData = {
        id: equipmentItem.id,
        nome: equipmentItem.nome,
        codice: equipmentItem.codice,
        categoria: equipmentItem.categoria,
        stato: equipmentItem.stato,
        ubicazione: equipmentItem.ubicazione,
        url: `${window.location.origin}/equipment/${equipmentItem.id}`,
        timestamp: new Date().toISOString()
      };

      // Genera il QR code come data URL
      const qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(qrData), {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'M'
      });

      setQrCodeData(qrData);
      setQrCodeUrl(qrCodeDataUrl);
    } catch (error) {
      console.error('Errore nella generazione del QR code:', error);
    } finally {
      setLoading(false);
    }
  };

  // Genera QR codes per tutte le attrezzature
  const generateAllQRCodes = async () => {
    if (equipment.length === 0) return;

    setLoading(true);
    try {
      const qrCodes = [];
      
      for (const item of equipment) {
        const qrData = {
          id: item.id,
          nome: item.nome,
          codice: item.codice,
          categoria: item.categoria,
          stato: item.stato,
          ubicazione: item.ubicazione,
          url: `${window.location.origin}/equipment/${item.id}`,
          timestamp: new Date().toISOString()
        };

        const qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(qrData), {
          width: 200,
          margin: 1,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          },
          errorCorrectionLevel: 'M'
        });

        qrCodes.push({
          equipment: item,
          qrCode: qrCodeDataUrl,
          data: qrData
        });
      }

      // Crea un PDF con tutti i QR codes
      await downloadAllQRCodesPDF(qrCodes);
    } catch (error) {
      console.error('Errore nella generazione dei QR codes:', error);
    } finally {
      setLoading(false);
    }
  };

  // Download singolo QR code
  const downloadQRCode = () => {
    if (!qrCodeUrl || !qrCodeData) return;

    const link = document.createElement('a');
    link.download = `qr-code-${qrCodeData.codice}.png`;
    link.href = qrCodeUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Stampa QR code
  const printQRCode = () => {
    if (!qrCodeUrl || !qrCodeData) return;

    const printWindow = window.open('', '_blank');
    const equipmentItem = equipment.find(eq => eq.id === qrCodeData.id);
    
    printWindow.document.write(`
      <html>
        <head>
          <title>QR Code - ${qrCodeData.nome}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              text-align: center;
              padding: 20px;
            }
            .qr-container {
              border: 2px solid #000;
              padding: 20px;
              margin: 20px auto;
              width: fit-content;
              background: white;
            }
            .equipment-info {
              margin-bottom: 15px;
            }
            .equipment-info h2 {
              margin: 0 0 10px 0;
              color: #333;
            }
            .equipment-info p {
              margin: 5px 0;
              color: #666;
            }
            .qr-code {
              margin: 15px 0;
            }
            .footer {
              margin-top: 15px;
              font-size: 12px;
              color: #999;
            }
          </style>
        </head>
        <body>
          <div class="qr-container">
            <div class="equipment-info">
              <h2>${qrCodeData.nome}</h2>
              <p><strong>Codice:</strong> ${qrCodeData.codice}</p>
              <p><strong>Categoria:</strong> ${qrCodeData.categoria}</p>
              <p><strong>Stato:</strong> ${qrCodeData.stato}</p>
              ${qrCodeData.ubicazione ? `<p><strong>Ubicazione:</strong> ${qrCodeData.ubicazione}</p>` : ''}
            </div>
            <div class="qr-code">
              <img src="${qrCodeUrl}" alt="QR Code" />
            </div>
            <div class="footer">
              <p>Scansiona per accedere alle informazioni dettagliate</p>
              <p>Generato il: ${new Date().toLocaleDateString('it-IT')}</p>
            </div>
          </div>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
  };

  // Download PDF con tutti i QR codes
  const downloadAllQRCodesPDF = async (qrCodes) => {
    // Simulazione di creazione PDF - in un'implementazione reale useresti jsPDF
    const htmlContent = `
      <html>
        <head>
          <title>QR Codes Attrezzature</title>
          <style>
            body { font-family: Arial, sans-serif; }
            .page { page-break-after: always; }
            .qr-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; padding: 20px; }
            .qr-item { border: 1px solid #ccc; padding: 15px; text-align: center; }
            .qr-item h3 { margin: 0 0 10px 0; font-size: 14px; }
            .qr-item p { margin: 2px 0; font-size: 12px; color: #666; }
            .qr-item img { width: 150px; height: 150px; }
          </style>
        </head>
        <body>
          <h1 style="text-align: center; margin-bottom: 30px;">QR Codes Attrezzature</h1>
          <div class="qr-grid">
            ${qrCodes.map(item => `
              <div class="qr-item">
                <h3>${item.equipment.nome}</h3>
                <p><strong>Codice:</strong> ${item.equipment.codice}</p>
                <p><strong>Categoria:</strong> ${item.equipment.categoria}</p>
                <p><strong>Stato:</strong> ${item.equipment.stato}</p>
                <img src="${item.qrCode}" alt="QR Code" />
              </div>
            `).join('')}
          </div>
          <div style="text-align: center; margin-top: 30px; font-size: 12px; color: #999;">
            <p>Generato il: ${new Date().toLocaleDateString('it-IT')}</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
  };

  // Condividi QR code
  const shareQRCode = async () => {
    if (!qrCodeData) return;

    const shareData = {
      title: `QR Code - ${qrCodeData.nome}`,
      text: `QR Code per l'attrezzatura: ${qrCodeData.nome} (${qrCodeData.codice})`,
      url: qrCodeData.url
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Condivisione annullata');
      }
    } else {
      // Fallback: copia URL negli appunti
      navigator.clipboard.writeText(qrCodeData.url);
      alert('URL copiato negli appunti!');
    }
  };

  const handleEquipmentChange = (equipmentId) => {
    setSelectedEquipment(equipmentId);
    const equipmentItem = equipment.find(eq => eq.id === equipmentId);
    if (equipmentItem) {
      generateQRCode(equipmentItem);
    }
  };

  const getStatusColor = (stato) => {
    switch (stato) {
      case 'disponibile': return 'success';
      case 'in_uso': return 'warning';
      case 'manutenzione': return 'error';
      default: return 'default';
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <QrCodeIcon color="primary" />
            <Typography variant="h6">Generatore QR Code</Typography>
          </Box>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Grid container spacing={3}>
          {/* Selezione attrezzatura */}
          <Grid item xs={12}>
            <Alert severity="info" sx={{ mb: 2 }}>
              I QR code contengono informazioni essenziali dell'attrezzatura e un link per accedere ai dettagli completi.
            </Alert>
            
            <FormControl fullWidth>
              <InputLabel>Seleziona Attrezzatura</InputLabel>
              <Select
                value={selectedEquipment}
                onChange={(e) => handleEquipmentChange(e.target.value)}
                label="Seleziona Attrezzatura"
              >
                {equipment.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <Box>
                        <Typography variant="body1">{item.nome}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.codice} - {item.categoria}
                        </Typography>
                      </Box>
                      <Chip 
                        label={item.stato} 
                        color={getStatusColor(item.stato)}
                        size="small"
                      />
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Azioni rapide */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                startIcon={<QrCodeIcon />}
                onClick={generateAllQRCodes}
                disabled={loading || equipment.length === 0}
              >
                Genera Tutti i QR Code
              </Button>
            </Box>
          </Grid>

          {/* Visualizzazione QR code */}
          {qrCodeUrl && qrCodeData && (
            <>
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
                  <Typography variant="h6" gutterBottom>
                    {qrCodeData.nome}
                  </Typography>
                  <img 
                    src={qrCodeUrl} 
                    alt="QR Code" 
                    style={{ width: '100%', maxWidth: '300px', height: 'auto' }}
                  />
                  <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                    Scansiona per accedere alle informazioni
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Informazioni Attrezzatura
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">Codice</Typography>
                      <Typography variant="body1" fontWeight={500}>{qrCodeData.codice}</Typography>
                    </Box>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">Categoria</Typography>
                      <Typography variant="body1">{qrCodeData.categoria}</Typography>
                    </Box>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">Stato</Typography>
                      <Chip 
                        label={qrCodeData.stato} 
                        color={getStatusColor(qrCodeData.stato)}
                        size="small"
                      />
                    </Box>
                    {qrCodeData.ubicazione && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">Ubicazione</Typography>
                        <Typography variant="body1">{qrCodeData.ubicazione}</Typography>
                      </Box>
                    )}
                    
                    <Divider sx={{ my: 2 }} />
                    
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Azioni
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      <Tooltip title="Scarica QR Code">
                        <IconButton onClick={downloadQRCode} color="primary">
                          <DownloadIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Stampa QR Code">
                        <IconButton onClick={printQRCode} color="primary">
                          <PrintIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Condividi">
                        <IconButton onClick={shareQRCode} color="primary">
                          <ShareIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </>
          )}
        </Grid>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>
          Chiudi
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default QRCodeGenerator;