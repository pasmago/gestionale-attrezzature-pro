import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Autocomplete,
  Stepper,
  Step,
  StepLabel,
  Chip,
  Grid,
  Alert
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
  GetApp as CheckoutIcon,
  Assignment as CheckinIcon,
  AccessTime as DurationIcon,
  SwapHoriz as TransactionIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const Transactions = () => {
  const { user, mockEquipment } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState('checkout'); // 'checkout' o 'checkin'
  const [activeStep, setActiveStep] = useState(0);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');
  const [allEquipment, setAllEquipment] = useState([]);

  // Dati mock per le transazioni
  const mockTransactions = [
    {
      id: 1,
      dataOra: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      tipo: 'Prelievo',
      attrezzaturaNome: 'Sony FX6',
      operatore: 'Mario Rossi',
      scopo: 'Riprese evento aziendale',
      stato: 'In corso',
      oreUtilizzo: 2
    },
    {
      id: 2,
      dataOra: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      tipo: 'Riconsegna',
      attrezzaturaNome: 'Canon EOS R5',
      operatore: 'Giulia Bianchi',
      scopo: 'Servizio fotografico prodotti',
      stato: 'Completato',
      oreUtilizzo: 6
    }
  ];

  // Funzione per caricare tutte le attrezzature (mock + localStorage)
  const loadAllEquipment = () => {
    try {
      const savedEquipment = localStorage.getItem('equipmentData');
      let equipmentData = [...mockEquipment];
      
      if (savedEquipment) {
        const parsedData = JSON.parse(savedEquipment);
        // Combina dati mock con quelli salvati, evitando duplicati
        const mockIds = mockEquipment.map(item => item.id);
        const additionalEquipment = parsedData.filter(item => !mockIds.includes(item.id));
        equipmentData = [...mockEquipment, ...additionalEquipment];
      }
      
      setAllEquipment(equipmentData);
    } catch (error) {
      console.error('Errore nel caricamento delle attrezzature:', error);
      setAllEquipment([...mockEquipment]);
    }
  };

  // Carica le transazioni salvate dal localStorage
  const loadSavedTransactions = () => {
    try {
      const savedTransactions = localStorage.getItem('transactionsData');
      if (savedTransactions) {
        const transactionsData = JSON.parse(savedTransactions);
        // Combina transazioni mock con quelle salvate
        const combinedTransactions = [...transactionsData, ...mockTransactions];
        setTransactions(combinedTransactions);
      } else {
        setTransactions(mockTransactions);
      }
    } catch (error) {
      console.error('Errore nel caricamento delle transazioni:', error);
      setTransactions(mockTransactions);
    }
  };

  useEffect(() => {
    loadSavedTransactions();
    loadAllEquipment();
  }, [mockEquipment]);

  // Ricarica le attrezzature quando la pagina diventa visibile
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        loadAllEquipment();
      }
    };

    const handleStorageChange = () => {
      loadAllEquipment();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', loadAllEquipment);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', loadAllEquipment);
    };
  }, []);

  // Carica le transazioni salvate per determinare le attrezzature prelevate dall'utente
  const getUserWithdrawnEquipment = () => {
    try {
      const savedTransactions = localStorage.getItem('transactionsData');
      if (!savedTransactions) return [];
      
      const transactionsData = JSON.parse(savedTransactions);
      const currentUser = user?.nome || 'Utente';
      
      // Trova tutte le attrezzature prelevate dall'utente corrente che non sono state ancora riconsegnate
      const withdrawnEquipment = [];
      const equipmentStatus = {};
      
      // Ordina le transazioni per data (più vecchie prima) per processarle cronologicamente
      const sortedTransactions = transactionsData
        .filter(transaction => transaction.operatore === currentUser && transaction.attrezzaturaId)
        .sort((a, b) => new Date(a.dataOra) - new Date(b.dataOra));
      
      // Processa le transazioni in ordine cronologico
      sortedTransactions.forEach(transaction => {
        if (transaction.tipo === 'Prelievo') {
          equipmentStatus[transaction.attrezzaturaId] = 'withdrawn';
        } else if (transaction.tipo === 'Riconsegna') {
          equipmentStatus[transaction.attrezzaturaId] = 'returned';
        }
      });
      
      // Filtra le attrezzature che sono state prelevate ma non riconsegnate
      Object.keys(equipmentStatus).forEach(equipmentId => {
        if (equipmentStatus[equipmentId] === 'withdrawn') {
          const equipment = allEquipment.find(eq => eq.id.toString() === equipmentId.toString());
          if (equipment) {
            withdrawnEquipment.push(equipment);
          }
        }
      });
      
      return withdrawnEquipment;
    } catch (error) {
      console.error('Errore nel caricamento delle transazioni:', error);
      return [];
    }
  };

  // Filtra le attrezzature disponibili e in uso (compatibile con entrambi i formati)
  const availableEquipment = allEquipment.filter(eq => {
    // Supporta sia il formato mock (available: true/false) che il formato salvato (stato: 'disponibile')
    return eq.stato === 'disponibile' || (eq.available === true && !eq.stato);
  });
  
  // Per la riconsegna, mostra solo le attrezzature prelevate dall'utente corrente
  const equipmentInUse = getUserWithdrawnEquipment();

  const steps = ['Selezione Attrezzatura', 'Dettagli', 'Conferma'];

  const columns = [
    {
      field: 'dataOra',
      headerName: 'Data e Ora',
      width: 180,
      renderCell: (params) => {
        if (!params.value) {
          return (
            <Box>
              <Typography variant="body2">-</Typography>
              <Typography variant="caption" color="text.secondary">-</Typography>
            </Box>
          );
        }
        
        const date = new Date(params.value);
        if (isNaN(date.getTime())) {
          return (
            <Box>
              <Typography variant="body2">Data non valida</Typography>
              <Typography variant="caption" color="text.secondary">-</Typography>
            </Box>
          );
        }
        
        return (
          <Box>
            <Typography variant="body2">
              {date.toLocaleDateString('it-IT')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {date.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
            </Typography>
          </Box>
        );
      }
    },
    {
      field: 'tipo',
      headerName: 'Tipo',
      width: 120,
      renderCell: (params) => (
        <Chip
          icon={params.value === 'Prelievo' ? <CheckoutIcon /> : <CheckinIcon />}
          label={params.value}
          color={params.value === 'Prelievo' ? 'primary' : 'success'}
          size="small"
        />
      )
    },
    {
      field: 'attrezzaturaNome',
      headerName: 'Attrezzatura',
      width: 200
    },
    {
      field: 'operatore',
      headerName: 'Operatore',
      width: 150
    },
    {
      field: 'scopo',
      headerName: 'Scopo',
      width: 250
    },
    {
      field: 'stato',
      headerName: 'Stato',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value || 'N/A'}
          color={params.value === 'Completato' ? 'success' : 'warning'}
          size="small"
        />
      )
    },
    {
      field: 'oreUtilizzo',
      headerName: 'Ore Utilizzo',
      width: 120,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <DurationIcon fontSize="small" color="action" />
          <Typography variant="body2">{params.value || 0}h</Typography>
        </Box>
      )
    }
  ];

  const handleOpenDialog = (type) => {
    setDialogType(type);
    setDialogOpen(true);
    setActiveStep(0);
    setSelectedEquipment(null);
    setPurpose('');
    setNotes('');
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setActiveStep(0);
    setSelectedEquipment(null);
    setPurpose('');
    setNotes('');
  };

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const updateEquipmentStatus = (equipmentId, newStatus) => {
    try {
      const savedEquipment = localStorage.getItem('equipmentData');
      let equipmentData = [...mockEquipment];
      
      if (savedEquipment) {
        const parsedData = JSON.parse(savedEquipment);
        const mockIds = mockEquipment.map(item => item.id);
        const additionalEquipment = parsedData.filter(item => !mockIds.includes(item.id));
        equipmentData = [...mockEquipment, ...additionalEquipment];
      }
      
      // Aggiorna lo stato dell'attrezzatura
      const updatedEquipment = equipmentData.map(item => {
        if (item.id === equipmentId) {
          return { ...item, stato: newStatus };
        }
        return item;
      });
      
      // Salva tutte le attrezzature aggiornate nel localStorage
      // Questo include sia le attrezzature mock che quelle aggiunte dall'utente
      localStorage.setItem('equipmentData', JSON.stringify(updatedEquipment));
      
      // Aggiorna lo stato locale
      setAllEquipment(updatedEquipment);
      
    } catch (error) {
      console.error('Errore nell\'aggiornamento dello stato attrezzatura:', error);
    }
  };

  const handleSubmit = () => {
    const newTransaction = {
      id: transactions.length + 1,
      dataOra: new Date().toISOString(),
      tipo: dialogType === 'checkout' ? 'Prelievo' : 'Riconsegna',
      attrezzaturaNome: selectedEquipment?.nome || '',
      attrezzaturaId: selectedEquipment?.id,
      operatore: user?.nome || 'Utente',
      scopo: purpose,
      stato: 'Completato',
      oreUtilizzo: dialogType === 'checkin' ? Math.floor(Math.random() * 8) + 1 : 0
    };

    // Aggiorna lo stato dell'attrezzatura
    if (dialogType === 'checkout') {
      updateEquipmentStatus(selectedEquipment.id, 'in_uso');
    } else if (dialogType === 'checkin') {
      updateEquipmentStatus(selectedEquipment.id, 'disponibile');
    }

    // Salva la transazione nel localStorage
    try {
      const savedTransactions = localStorage.getItem('transactionsData');
      let transactionsData = [];
      if (savedTransactions) {
        transactionsData = JSON.parse(savedTransactions);
      }
      transactionsData.unshift(newTransaction);
      localStorage.setItem('transactionsData', JSON.stringify(transactionsData));
    } catch (error) {
      console.error('Errore nel salvataggio della transazione:', error);
    }

    setTransactions(prev => [newTransaction, ...prev]);
    toast.success(`${dialogType === 'checkout' ? 'Prelievo' : 'Riconsegna'} registrato con successo!`);
    handleCloseDialog();
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ mt: 2 }}>
            <Autocomplete
              options={dialogType === 'checkout' ? availableEquipment : equipmentInUse}
              getOptionLabel={(option) => `${option.nome} (${option.codice || option.serialNumber || 'N/A'})`}
              value={selectedEquipment}
              onChange={(event, newValue) => setSelectedEquipment(newValue)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={dialogType === 'checkout' ? 'Seleziona attrezzatura da prelevare' : 'Seleziona attrezzatura da riconsegnare'}
                  fullWidth
                />
              )}
            />
          </Box>
        );
      case 1:
        return (
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Scopo utilizzo"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              fullWidth
              multiline
              rows={3}
              required
            />
            <TextField
              label="Note aggiuntive"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              fullWidth
              multiline
              rows={2}
            />
          </Box>
        );
      case 2:
        return (
          <Box sx={{ mt: 2 }}>
            <Alert severity="info" sx={{ mb: 2 }}>
              Conferma i dettagli della transazione
            </Alert>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="subtitle2">Attrezzatura:</Typography>
                <Typography>{selectedEquipment?.nome} ({selectedEquipment?.codice || selectedEquipment?.serialNumber || 'N/A'})</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2">Tipo operazione:</Typography>
                <Typography>{dialogType === 'checkout' ? 'Prelievo' : 'Riconsegna'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2">Scopo:</Typography>
                <Typography>{purpose}</Typography>
              </Grid>
              {notes && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2">Note:</Typography>
                  <Typography>{notes}</Typography>
                </Grid>
              )}
            </Grid>
          </Box>
        );
      default:
        return null;
    }
  };

  const isStepValid = (step) => {
    switch (step) {
      case 0:
        return selectedEquipment !== null;
      case 1:
        return purpose.trim() !== '';
      case 2:
        return true;
      default:
        return false;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Transazioni
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<CheckoutIcon />}
            onClick={() => handleOpenDialog('checkout')}
            sx={{ bgcolor: 'primary.main' }}
          >
            Prelievo
          </Button>
          <Button
            variant="contained"
            startIcon={<CheckinIcon />}
            onClick={() => handleOpenDialog('checkin')}
            sx={{ bgcolor: 'success.main' }}
          >
            Riconsegna
          </Button>
        </Box>
      </Box>

      <Card>
        <CardContent>
          <Box sx={{ height: 600, width: '100%' }}>
            <DataGrid
              rows={transactions}
              columns={columns}
              pageSize={10}
              rowsPerPageOptions={[10, 25, 50]}
              disableSelectionOnClick
              sx={{
                '& .MuiDataGrid-cell': {
                  borderBottom: '1px solid #f0f0f0',
                },
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: '#f8f9fa',
                  borderBottom: '2px solid #e9ecef',
                },
              }}
            />
          </Box>
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TransactionIcon />
            {dialogType === 'checkout' ? 'Nuovo Prelievo' : 'Nuova Riconsegna'}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Stepper activeStep={activeStep} sx={{ mt: 2, mb: 3 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          {renderStepContent(activeStep)}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Annulla</Button>
          {activeStep > 0 && (
            <Button onClick={handleBack}>Indietro</Button>
          )}
          {activeStep < steps.length - 1 ? (
            <Button
              onClick={handleNext}
              variant="contained"
              disabled={!isStepValid(activeStep)}
            >
              Avanti
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              variant="contained"
              disabled={!isStepValid(activeStep)}
            >
              Conferma
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Transactions;