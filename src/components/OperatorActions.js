import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton
} from '@mui/material';
import {
  GetApp as WithdrawIcon,
  Assignment as ReturnIcon,
  Warning as ReportIcon,
  CheckCircle as ConfirmIcon,
  Info as InfoIcon,
  Lightbulb as SuggestionIcon,
  SwapHoriz as AlternativeIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const OperatorActions = ({ equipment, onAction }) => {
  const { user, canWithdrawEquipment, canReportMalfunctions } = useAuth();
  const [withdrawDialog, setWithdrawDialog] = useState(false);
  const [returnDialog, setReturnDialog] = useState(false);
  const [reportDialog, setReportDialog] = useState(false);
  const [alternativesDialog, setAlternativesDialog] = useState(false);
  const [confirmationSignature, setConfirmationSignature] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [reportType, setReportType] = useState('');

  // Simulazione dati per alternative
  const alternatives = [
    { id: 2, nome: 'Sony FX3', categoria: 'Telecamere', disponibile: true },
    { id: 3, nome: 'Canon C70', categoria: 'Telecamere', disponibile: true },
    { id: 4, nome: 'Blackmagic 6K Pro', categoria: 'Telecamere', disponibile: false }
  ];

  // Suggerimenti per l'uso corretto
  const usageSuggestions = {
    'Telecamere': [
      'Verificare sempre il livello della batteria prima dell\'uso',
      'Utilizzare un treppiede stabile per riprese professionali',
      'Controllare le impostazioni di registrazione (risoluzione, frame rate)',
      'Pulire delicatamente l\'obiettivo con un panno in microfibra'
    ],
    'Microfoni': [
      'Testare sempre l\'audio prima della registrazione',
      'Posizionare il microfono alla giusta distanza dalla fonte',
      'Verificare che non ci siano interferenze elettromagnetiche',
      'Utilizzare un filtro anti-pop per registrazioni vocali'
    ],
    'Luci': [
      'Controllare la temperatura colore per coerenza',
      'Posizionare le luci per evitare ombre dure',
      'Verificare che i cavi siano ben fissati',
      'Non superare mai la potenza massima consigliata'
    ]
  };

  const handleWithdraw = () => {
    if (!confirmationSignature.trim()) {
      toast.error('È necessaria la conferma per procedere');
      return;
    }

    // Simulazione prelievo
    const withdrawalData = {
      equipmentId: equipment.id,
      userId: user.id,
      timestamp: new Date().toISOString(),
      signature: confirmationSignature,
      action: 'withdraw'
    };

    console.log('Prelievo registrato:', withdrawalData);
    toast.success(`Attrezzatura "${equipment.nome}" prelevata con successo`);
    
    setWithdrawDialog(false);
    setConfirmationSignature('');
    onAction && onAction('withdraw', withdrawalData);
  };

  const handleReturn = () => {
    if (!confirmationSignature.trim()) {
      toast.error('È necessaria la conferma per procedere');
      return;
    }

    // Simulazione riconsegna
    const returnData = {
      equipmentId: equipment.id,
      userId: user.id,
      timestamp: new Date().toISOString(),
      signature: confirmationSignature,
      action: 'return'
    };

    console.log('Riconsegna registrata:', returnData);
    toast.success(`Attrezzatura "${equipment.nome}" riconsegnata con successo`);
    
    setReturnDialog(false);
    setConfirmationSignature('');
    onAction && onAction('return', returnData);
  };

  const handleReportMalfunction = () => {
    if (!reportDescription.trim() || !reportType) {
      toast.error('Compilare tutti i campi obbligatori');
      return;
    }

    // Simulazione segnalazione
    const reportData = {
      equipmentId: equipment.id,
      userId: user.id,
      timestamp: new Date().toISOString(),
      type: reportType,
      description: reportDescription,
      action: 'report_malfunction'
    };

    console.log('Segnalazione registrata:', reportData);
    toast.success('Segnalazione inviata con successo');
    
    setReportDialog(false);
    setReportDescription('');
    setReportType('');
    onAction && onAction('report', reportData);
  };

  const isEquipmentAvailable = equipment?.stato === 'disponibile';
  const isEquipmentInUse = equipment?.stato === 'in_uso';
  const currentUser = equipment?.utilizzatore;

  return (
    <Box>
      {/* Azioni principali */}
      <Box display="flex" gap={2} mb={2} className="stack-mobile">
        {canWithdrawEquipment() && isEquipmentAvailable && (
          <Button
            variant="contained"
            startIcon={<WithdrawIcon />}
            onClick={() => setWithdrawDialog(true)}
            sx={{ 
              backgroundColor: '#10b981',
              '&:hover': { backgroundColor: '#059669' }
            }}
            className="full-width-mobile"
          >
            Preleva
          </Button>
        )}

        {canWithdrawEquipment() && isEquipmentInUse && currentUser?.id === user.id && (
          <Button
            variant="contained"
            startIcon={<ReturnIcon />}
            onClick={() => setReturnDialog(true)}
            sx={{ 
              backgroundColor: '#f59e0b',
              '&:hover': { backgroundColor: '#d97706' }
            }}
            className="full-width-mobile"
          >
            Riconsegna
          </Button>
        )}

        {canReportMalfunctions() && (
          <Button
            variant="outlined"
            startIcon={<ReportIcon />}
            onClick={() => setReportDialog(true)}
            color="error"
            className="full-width-mobile"
          >
            Segnala Problema
          </Button>
        )}

        {!isEquipmentAvailable && (
          <Button
            variant="outlined"
            startIcon={<AlternativeIcon />}
            onClick={() => setAlternativesDialog(true)}
            className="full-width-mobile"
          >
            Vedi Alternative
          </Button>
        )}
      </Box>

      {/* Stato attrezzatura */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            <Typography variant="h6">Stato Attuale</Typography>
            <Chip
              label={equipment?.stato || 'Sconosciuto'}
              color={isEquipmentAvailable ? 'success' : isEquipmentInUse ? 'warning' : 'error'}
            />
          </Box>
          
          {isEquipmentInUse && currentUser && (
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>In uso da:</strong> {currentUser.nome} {currentUser.cognome}
                <br />
                <strong>Dal:</strong> {new Date(equipment.dataPrelievo || Date.now()).toLocaleString('it-IT')}
              </Typography>
            </Alert>
          )}

          {/* Suggerimenti per l'uso */}
          {usageSuggestions[equipment?.categoria] && (
            <Box>
              <Typography variant="subtitle2" gutterBottom startIcon={<SuggestionIcon />}>
                💡 Suggerimenti per l'uso corretto:
              </Typography>
              <List dense>
                {usageSuggestions[equipment.categoria].map((suggestion, index) => (
                  <ListItem key={index} sx={{ py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 20 }}>
                      <InfoIcon fontSize="small" color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={suggestion}
                      primaryTypographyProps={{ variant: 'body2' }}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Dialog Prelievo */}
      <Dialog open={withdrawDialog} onClose={() => setWithdrawDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Conferma Prelievo Attrezzatura</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Stai per prelevare: <strong>{equipment?.nome}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Data e ora: {new Date().toLocaleString('it-IT')}
          </Typography>
          
          <TextField
            fullWidth
            label="Conferma digitando il tuo nome e cognome"
            value={confirmationSignature}
            onChange={(e) => setConfirmationSignature(e.target.value)}
            margin="normal"
            required
            placeholder={`${user?.nome} ${user?.cognome}`}
          />
          
          <Alert severity="warning" sx={{ mt: 2 }}>
            Assicurati di seguire le procedure di sicurezza e di restituire l'attrezzatura nelle condizioni originali.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setWithdrawDialog(false)}>Annulla</Button>
          <Button onClick={handleWithdraw} variant="contained" startIcon={<ConfirmIcon />}>
            Conferma Prelievo
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Riconsegna */}
      <Dialog open={returnDialog} onClose={() => setReturnDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Conferma Riconsegna Attrezzatura</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Stai per riconsegnare: <strong>{equipment?.nome}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Data e ora: {new Date().toLocaleString('it-IT')}
          </Typography>
          
          <TextField
            fullWidth
            label="Conferma digitando il tuo nome e cognome"
            value={confirmationSignature}
            onChange={(e) => setConfirmationSignature(e.target.value)}
            margin="normal"
            required
            placeholder={`${user?.nome} ${user?.cognome}`}
          />
          
          <Alert severity="info" sx={{ mt: 2 }}>
            Verifica che l'attrezzatura sia in buone condizioni prima della riconsegna.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReturnDialog(false)}>Annulla</Button>
          <Button onClick={handleReturn} variant="contained" startIcon={<ConfirmIcon />}>
            Conferma Riconsegna
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Segnalazione */}
      <Dialog open={reportDialog} onClose={() => setReportDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Segnala Problema</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Attrezzatura: <strong>{equipment?.nome}</strong>
          </Typography>
          
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Tipo di problema</InputLabel>
            <Select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              label="Tipo di problema"
            >
              <MenuItem value="malfunzionamento">Malfunzionamento</MenuItem>
              <MenuItem value="danno_fisico">Danno fisico</MenuItem>
              <MenuItem value="accessorio_mancante">Accessorio mancante</MenuItem>
              <MenuItem value="problema_software">Problema software</MenuItem>
              <MenuItem value="altro">Altro</MenuItem>
            </Select>
          </FormControl>
          
          <TextField
            fullWidth
            label="Descrizione dettagliata del problema"
            value={reportDescription}
            onChange={(e) => setReportDescription(e.target.value)}
            margin="normal"
            required
            multiline
            rows={4}
            placeholder="Descrivi il problema riscontrato in modo dettagliato..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReportDialog(false)}>Annulla</Button>
          <Button onClick={handleReportMalfunction} variant="contained" color="error">
            Invia Segnalazione
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Alternative */}
      <Dialog open={alternativesDialog} onClose={() => setAlternativesDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Alternative Disponibili</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            L'attrezzatura <strong>{equipment?.nome}</strong> non è attualmente disponibile.
            Ecco alcune alternative nella stessa categoria:
          </Typography>
          
          <List>
            {alternatives.map((alt) => (
              <ListItem key={alt.id} divider>
                <ListItemText
                  primary={alt.nome}
                  secondary={`Categoria: ${alt.categoria}`}
                />
                <Chip
                  label={alt.disponibile ? 'Disponibile' : 'Non disponibile'}
                  color={alt.disponibile ? 'success' : 'error'}
                  size="small"
                />
                {alt.disponibile && (
                  <IconButton
                    color="primary"
                    onClick={() => {
                      setAlternativesDialog(false);
                      toast.info(`Selezionata alternativa: ${alt.nome}`);
                    }}
                  >
                    <WithdrawIcon />
                  </IconButton>
                )}
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAlternativesDialog(false)}>Chiudi</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OperatorActions;