import React, { useState, useEffect } from 'react';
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  History as HistoryIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  TrendingUp as TrendingIcon,
  AttachMoney as CostIcon,
  Build as MaintenanceIcon,
  Schedule as TimeIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const AdminActions = ({ equipment }) => {
  const { user, canCancelWithdrawals, canViewActionLogs, canViewSensitiveData } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [actionLogs, setActionLogs] = useState([]);
  const [userHistory, setUserHistory] = useState([]);
  const [sensitiveData, setSensitiveData] = useState({});
  const [cancelDialog, setCancelDialog] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  // Simulazione dati per demo
  useEffect(() => {
    // Caricamento log azioni
    if (canViewActionLogs()) {
      setActionLogs([
        {
          id: 1,
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          action: 'withdraw',
          user: 'Giulia Bianchi',
          equipment: equipment?.nome || 'Sony FX6',
          details: 'Prelievo regolare',
          status: 'active'
        },
        {
          id: 2,
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          action: 'return',
          user: 'Luca Verdi',
          equipment: equipment?.nome || 'Sony FX6',
          details: 'Riconsegna regolare',
          status: 'completed'
        },
        {
          id: 3,
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          action: 'withdraw_cancelled',
          user: 'Admin',
          equipment: equipment?.nome || 'Sony FX6',
          details: 'Prelievo errato cancellato',
          status: 'cancelled',
          cancelledBy: 'Mario Rossi',
          cancelReason: 'Prelievo registrato per errore'
        }
      ]);
    }

    // Caricamento storico utenti
    setUserHistory([
      {
        id: 1,
        user: 'Giulia Bianchi',
        totalWithdrawals: 45,
        totalHours: 120,
        lastUsage: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        reliability: 95
      },
      {
        id: 2,
        user: 'Luca Verdi',
        totalWithdrawals: 32,
        totalHours: 89,
        lastUsage: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        reliability: 88
      },
      {
        id: 3,
        user: 'Marco Bianchi',
        totalWithdrawals: 28,
        totalHours: 76,
        lastUsage: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        reliability: 92
      }
    ]);

    // Caricamento dati sensibili
    if (canViewSensitiveData()) {
      setSensitiveData({
        acquisitionCost: 4500,
        currentValue: 3200,
        depreciation: 28.9,
        maintenanceCost: 450,
        totalUsageHours: 1240,
        averageUsagePerMonth: 45,
        maintenanceSchedule: [
          { type: 'Pulizia sensore', nextDate: '2024-03-15', cost: 150 },
          { type: 'Calibrazione colore', nextDate: '2024-04-20', cost: 200 },
          { type: 'Controllo generale', nextDate: '2024-06-01', cost: 100 }
        ]
      });
    }
  }, [equipment, canViewActionLogs, canViewSensitiveData]);

  const handleCancelWithdrawal = () => {
    if (!cancelReason.trim()) {
      toast.error('Specificare il motivo della cancellazione');
      return;
    }

    // Simulazione cancellazione prelievo
    const cancellationData = {
      withdrawalId: selectedWithdrawal.id,
      cancelledBy: user.id,
      cancelReason: cancelReason,
      timestamp: new Date().toISOString()
    };

    console.log('Prelievo cancellato:', cancellationData);
    toast.success('Prelievo cancellato con successo');
    
    // Aggiorna i log
    setActionLogs(prev => prev.map(log => 
      log.id === selectedWithdrawal.id 
        ? { ...log, status: 'cancelled', cancelledBy: user.nome, cancelReason }
        : log
    ));

    setCancelDialog(false);
    setSelectedWithdrawal(null);
    setCancelReason('');
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'withdraw': return <TrendingIcon color="primary" />;
      case 'return': return <InfoIcon color="success" />;
      case 'withdraw_cancelled': return <WarningIcon color="error" />;
      default: return <InfoIcon />;
    }
  };

  const getActionLabel = (action) => {
    switch (action) {
      case 'withdraw': return 'Prelievo';
      case 'return': return 'Riconsegna';
      case 'withdraw_cancelled': return 'Prelievo Cancellato';
      default: return action;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'warning';
      case 'completed': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Pannello Amministratore
          </Typography>
          
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Log Azioni" />
            <Tab label="Storico Utenti" />
            {canViewSensitiveData() && <Tab label="Dati Gestionali" />}
          </Tabs>

          {/* Tab Log Azioni */}
          {activeTab === 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Cronologia Azioni per {equipment?.nome}
              </Typography>
              
              <TableContainer component={Paper} sx={{ mt: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Data/Ora</TableCell>
                      <TableCell>Azione</TableCell>
                      <TableCell>Utente</TableCell>
                      <TableCell>Stato</TableCell>
                      <TableCell>Dettagli</TableCell>
                      <TableCell>Azioni</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {actionLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>
                          {new Date(log.timestamp).toLocaleString('it-IT')}
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            {getActionIcon(log.action)}
                            {getActionLabel(log.action)}
                          </Box>
                        </TableCell>
                        <TableCell>{log.user}</TableCell>
                        <TableCell>
                          <Chip 
                            label={log.status} 
                            color={getStatusColor(log.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {log.details}
                          {log.cancelReason && (
                            <Typography variant="caption" display="block" color="error">
                              Motivo: {log.cancelReason}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          {canCancelWithdrawals() && log.action === 'withdraw' && log.status === 'active' && (
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => {
                                setSelectedWithdrawal(log);
                                setCancelDialog(true);
                              }}
                            >
                              <DeleteIcon />
                            </IconButton>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {/* Tab Storico Utenti */}
          {activeTab === 1 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Storico Utilizzatori per {equipment?.nome}
              </Typography>
              
              <TableContainer component={Paper} sx={{ mt: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Utente</TableCell>
                      <TableCell>Prelievi Totali</TableCell>
                      <TableCell>Ore Utilizzo</TableCell>
                      <TableCell>Ultimo Uso</TableCell>
                      <TableCell>Affidabilità</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {userHistory.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <PersonIcon color="primary" />
                            {user.user}
                          </Box>
                        </TableCell>
                        <TableCell>{user.totalWithdrawals}</TableCell>
                        <TableCell>{user.totalHours}h</TableCell>
                        <TableCell>
                          {new Date(user.lastUsage).toLocaleDateString('it-IT')}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={`${user.reliability}%`}
                            color={user.reliability >= 90 ? 'success' : user.reliability >= 80 ? 'warning' : 'error'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {/* Tab Dati Gestionali */}
          {activeTab === 2 && canViewSensitiveData() && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Dati Gestionali per {equipment?.nome}
              </Typography>
              
              <Grid container spacing={3} sx={{ mt: 1 }}>
                {/* Costi */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        <CostIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                        Informazioni Economiche
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemText 
                            primary="Costo di Acquisizione"
                            secondary={`€ ${sensitiveData.acquisitionCost?.toLocaleString('it-IT')}`}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText 
                            primary="Valore Attuale"
                            secondary={`€ ${sensitiveData.currentValue?.toLocaleString('it-IT')}`}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText 
                            primary="Ammortamento"
                            secondary={`${sensitiveData.depreciation}%`}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText 
                            primary="Costi Manutenzione"
                            secondary={`€ ${sensitiveData.maintenanceCost?.toLocaleString('it-IT')}`}
                          />
                        </ListItem>
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Utilizzo */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        <TimeIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                        Statistiche Utilizzo
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemText 
                            primary="Ore Totali di Utilizzo"
                            secondary={`${sensitiveData.totalUsageHours}h`}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText 
                            primary="Media Mensile"
                            secondary={`${sensitiveData.averageUsagePerMonth}h/mese`}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText 
                            primary="Efficienza"
                            secondary="87% (Ottima)"
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText 
                            primary="ROI Stimato"
                            secondary="142% in 3 anni"
                          />
                        </ListItem>
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Manutenzione */}
                <Grid item xs={12}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        <MaintenanceIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                        Programma Manutenzione
                      </Typography>
                      <TableContainer>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell>Tipo Intervento</TableCell>
                              <TableCell>Data Prevista</TableCell>
                              <TableCell>Costo Stimato</TableCell>
                              <TableCell>Stato</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {sensitiveData.maintenanceSchedule?.map((maintenance, index) => (
                              <TableRow key={index}>
                                <TableCell>{maintenance.type}</TableCell>
                                <TableCell>{new Date(maintenance.nextDate).toLocaleDateString('it-IT')}</TableCell>
                                <TableCell>€ {maintenance.cost}</TableCell>
                                <TableCell>
                                  <Chip 
                                    label="Programmato" 
                                    color="info" 
                                    size="small"
                                  />
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Dialog Cancellazione Prelievo */}
      <Dialog open={cancelDialog} onClose={() => setCancelDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Cancella Prelievo</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Stai per cancellare un prelievo attivo. Questa azione verrà registrata nei log di sistema.
          </Alert>
          
          {selectedWithdrawal && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>Prelievo:</strong> {selectedWithdrawal.equipment}
              </Typography>
              <Typography variant="body2">
                <strong>Utente:</strong> {selectedWithdrawal.user}
              </Typography>
              <Typography variant="body2">
                <strong>Data:</strong> {new Date(selectedWithdrawal.timestamp).toLocaleString('it-IT')}
              </Typography>
            </Box>
          )}
          
          <TextField
            fullWidth
            label="Motivo della cancellazione"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            margin="normal"
            required
            multiline
            rows={3}
            placeholder="Specifica il motivo per cui stai cancellando questo prelievo..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialog(false)}>Annulla</Button>
          <Button onClick={handleCancelWithdrawal} variant="contained" color="error">
            Conferma Cancellazione
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminActions;