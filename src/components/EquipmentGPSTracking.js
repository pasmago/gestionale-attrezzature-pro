import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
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
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Avatar,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  GpsFixed as GpsIcon,
  Map as MapIcon,
  Timeline as TimelineIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Close as CloseIcon,
  MyLocation as MyLocationIcon,
  Place as PlaceIcon,
  Speed as SpeedIcon,
  BatteryFull as BatteryIcon,
  Signal as SignalIcon,
  History as HistoryIcon
} from '@mui/icons-material';
import { format, formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';

const EquipmentGPSTracking = ({ equipment = [], open, onClose, currentUser }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [gpsData, setGpsData] = useState([]);
  const [trackingSettings, setTrackingSettings] = useState({});
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [locationHistory, setLocationHistory] = useState([]);
  const [isTracking, setIsTracking] = useState(false);
  const [watchId, setWatchId] = useState(null);

  // Carica dati GPS dal localStorage
  useEffect(() => {
    const savedGpsData = localStorage.getItem('equipmentGpsData');
    const savedSettings = localStorage.getItem('gpsTrackingSettings');
    const savedHistory = localStorage.getItem('locationHistory');
    
    if (savedGpsData) {
      try {
        const parsed = JSON.parse(savedGpsData);
        setGpsData(parsed.map(item => ({
          ...item,
          lastUpdate: new Date(item.lastUpdate)
        })));
      } catch (error) {
        console.error('Errore nel caricamento dati GPS:', error);
      }
    }
    
    if (savedSettings) {
      try {
        setTrackingSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Errore nel caricamento impostazioni:', error);
      }
    }
    
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        setLocationHistory(parsed.map(item => ({
          ...item,
          timestamp: new Date(item.timestamp)
        })));
      } catch (error) {
        console.error('Errore nel caricamento cronologia:', error);
      }
    }
  }, []);

  // Salva dati GPS nel localStorage
  const saveGpsData = (data) => {
    try {
      localStorage.setItem('equipmentGpsData', JSON.stringify(data));
      setGpsData(data);
    } catch (error) {
      console.error('Errore nel salvataggio dati GPS:', error);
    }
  };

  // Salva impostazioni tracking
  const saveTrackingSettings = (settings) => {
    try {
      localStorage.setItem('gpsTrackingSettings', JSON.stringify(settings));
      setTrackingSettings(settings);
    } catch (error) {
      console.error('Errore nel salvataggio impostazioni:', error);
    }
  };

  // Salva cronologia posizioni
  const saveLocationHistory = (history) => {
    try {
      localStorage.setItem('locationHistory', JSON.stringify(history));
      setLocationHistory(history);
    } catch (error) {
      console.error('Errore nel salvataggio cronologia:', error);
    }
  };

  // Simula dati GPS per le attrezzature
  const generateMockGpsData = () => {
    const mockData = equipment.map(item => {
      const isActive = Math.random() > 0.3; // 70% delle attrezzature hanno GPS attivo
      const latitude = 41.9028 + (Math.random() - 0.5) * 0.1; // Roma ± variazione
      const longitude = 12.4964 + (Math.random() - 0.5) * 0.1;
      
      return {
        equipmentId: item.id,
        equipmentName: item.nome,
        isActive,
        latitude: isActive ? latitude : null,
        longitude: isActive ? longitude : null,
        accuracy: isActive ? Math.floor(Math.random() * 20) + 5 : null,
        speed: isActive ? Math.floor(Math.random() * 60) : null,
        batteryLevel: isActive ? Math.floor(Math.random() * 100) : null,
        signalStrength: isActive ? Math.floor(Math.random() * 5) + 1 : null,
        lastUpdate: isActive ? new Date() : null,
        status: isActive ? (Math.random() > 0.8 ? 'warning' : 'active') : 'inactive',
        address: isActive ? `Via ${['Roma', 'Milano', 'Napoli', 'Torino'][Math.floor(Math.random() * 4)]}, ${Math.floor(Math.random() * 100) + 1}` : null
      };
    });
    
    saveGpsData(mockData);
  };

  // Avvia tracking GPS reale
  const startRealTimeTracking = () => {
    if (!navigator.geolocation) {
      alert('Geolocalizzazione non supportata dal browser');
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000
    };

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date(),
          userId: currentUser?.id || 'user1',
          userName: currentUser?.name || 'Utente'
        };
        
        const updatedHistory = [newLocation, ...locationHistory.slice(0, 99)];
        saveLocationHistory(updatedHistory);
      },
      (error) => {
        console.error('Errore GPS:', error);
        setIsTracking(false);
      },
      options
    );

    setWatchId(id);
    setIsTracking(true);
  };

  // Ferma tracking GPS
  const stopRealTimeTracking = () => {
    if (watchId) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    setIsTracking(false);
  };

  // Aggiorna posizione singola attrezzatura
  const updateEquipmentLocation = (equipmentId) => {
    if (!navigator.geolocation) {
      alert('Geolocalizzazione non supportata');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const updatedData = gpsData.map(item => 
          item.equipmentId === equipmentId 
            ? {
                ...item,
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                lastUpdate: new Date(),
                status: 'active',
                isActive: true
              }
            : item
        );
        saveGpsData(updatedData);
      },
      (error) => {
        console.error('Errore aggiornamento posizione:', error);
        alert('Impossibile ottenere la posizione corrente');
      }
    );
  };

  // Attiva/Disattiva tracking per attrezzatura
  const toggleEquipmentTracking = (equipmentId, enabled) => {
    const updatedData = gpsData.map(item => 
      item.equipmentId === equipmentId 
        ? { ...item, isActive: enabled, status: enabled ? 'active' : 'inactive' }
        : item
    );
    saveGpsData(updatedData);
  };

  // Ottieni stato GPS
  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'warning': return 'warning';
      case 'inactive': return 'default';
      default: return 'error';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircleIcon />;
      case 'warning': return <WarningIcon />;
      case 'inactive': return <LocationIcon />;
      default: return <ErrorIcon />;
    }
  };

  // Calcola distanza tra due punti GPS
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Raggio della Terra in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Apri mappa esterna
  const openInMaps = (latitude, longitude, name) => {
    const url = `https://www.google.com/maps?q=${latitude},${longitude}&t=m&z=15`;
    window.open(url, '_blank');
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <GpsIcon color="primary" />
            <Typography variant="h6">Tracking GPS Attrezzature</Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              onClick={generateMockGpsData}
              startIcon={<RefreshIcon />}
            >
              Simula Dati
            </Button>
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Mappa Live" icon={<MapIcon />} />
            <Tab label="Lista Attrezzature" icon={<LocationIcon />} />
            <Tab label="Cronologia" icon={<HistoryIcon />} />
            <Tab label="Impostazioni" icon={<SettingsIcon />} />
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Tab Mappa Live */}
          {activeTab === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Alert severity="info" sx={{ mb: 2 }}>
                  Mappa interattiva con posizioni in tempo reale delle attrezzature. 
                  Integrazione con Google Maps o OpenStreetMap.
                </Alert>
                
                <Paper 
                  sx={{ 
                    height: 400, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    bgcolor: 'grey.100',
                    border: '2px dashed',
                    borderColor: 'grey.300'
                  }}
                >
                  <Box sx={{ textAlign: 'center' }}>
                    <MapIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
                    <Typography variant="h6" color="grey.600">
                      Mappa Interattiva
                    </Typography>
                    <Typography variant="body2" color="grey.500">
                      Qui verrà integrata la mappa con le posizioni delle attrezzature
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Attrezzature Attive
                </Typography>
                <Grid container spacing={2}>
                  {gpsData.filter(item => item.isActive).map((item) => (
                    <Grid item xs={12} md={6} lg={4} key={item.equipmentId}>
                      <Card>
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                            <Typography variant="h6" noWrap>
                              {item.equipmentName}
                            </Typography>
                            <Chip 
                              label={item.status} 
                              color={getStatusColor(item.status)}
                              size="small"
                              icon={getStatusIcon(item.status)}
                            />
                          </Box>
                          
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {item.address || 'Indirizzo non disponibile'}
                          </Typography>
                          
                          <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <SpeedIcon fontSize="small" />
                              <Typography variant="caption">
                                {item.speed || 0} km/h
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <BatteryIcon fontSize="small" />
                              <Typography variant="caption">
                                {item.batteryLevel || 0}%
                              </Typography>
                            </Box>
                          </Box>
                          
                          <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                            <Button 
                              size="small" 
                              variant="outlined"
                              onClick={() => openInMaps(item.latitude, item.longitude, item.equipmentName)}
                            >
                              Apri Mappa
                            </Button>
                            <Button 
                              size="small" 
                              variant="text"
                              onClick={() => updateEquipmentLocation(item.equipmentId)}
                            >
                              Aggiorna
                            </Button>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            </Grid>
          )}

          {/* Tab Lista Attrezzature */}
          {activeTab === 1 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Gestione Tracking Attrezzature
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={isTracking}
                      onChange={(e) => e.target.checked ? startRealTimeTracking() : stopRealTimeTracking()}
                    />
                  }
                  label="Tracking Tempo Reale"
                />
              </Box>
              
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Attrezzatura</TableCell>
                      <TableCell>Stato</TableCell>
                      <TableCell>Posizione</TableCell>
                      <TableCell>Ultimo Aggiornamento</TableCell>
                      <TableCell>Precisione</TableCell>
                      <TableCell>Batteria</TableCell>
                      <TableCell>Azioni</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {gpsData.map((item) => (
                      <TableRow key={item.equipmentId}>
                        <TableCell>{item.equipmentName}</TableCell>
                        <TableCell>
                          <Chip 
                            label={item.status} 
                            color={getStatusColor(item.status)}
                            size="small"
                            icon={getStatusIcon(item.status)}
                          />
                        </TableCell>
                        <TableCell>
                          {item.latitude && item.longitude ? (
                            <Box>
                              <Typography variant="body2">
                                {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {item.address}
                              </Typography>
                            </Box>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              Non disponibile
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          {item.lastUpdate ? (
                            <Typography variant="body2">
                              {formatDistanceToNow(item.lastUpdate, { addSuffix: true, locale: it })}
                            </Typography>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              Mai
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          {item.accuracy ? `±${item.accuracy}m` : 'N/A'}
                        </TableCell>
                        <TableCell>
                          {item.batteryLevel ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <LinearProgress 
                                variant="determinate" 
                                value={item.batteryLevel} 
                                sx={{ width: 60 }}
                                color={item.batteryLevel > 20 ? 'primary' : 'error'}
                              />
                              <Typography variant="caption">
                                {item.batteryLevel}%
                              </Typography>
                            </Box>
                          ) : (
                            'N/A'
                          )}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Switch
                              size="small"
                              checked={item.isActive}
                              onChange={(e) => toggleEquipmentTracking(item.equipmentId, e.target.checked)}
                            />
                            <IconButton 
                              size="small" 
                              onClick={() => updateEquipmentLocation(item.equipmentId)}
                              disabled={!item.isActive}
                            >
                              <RefreshIcon />
                            </IconButton>
                            {item.latitude && item.longitude && (
                              <IconButton 
                                size="small" 
                                onClick={() => openInMaps(item.latitude, item.longitude, item.equipmentName)}
                              >
                                <MapIcon />
                              </IconButton>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {/* Tab Cronologia */}
          {activeTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Cronologia Posizioni
              </Typography>
              <List>
                {locationHistory.map((location, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <PlaceIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={`${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`}
                      secondary={
                        <Box>
                          <Typography variant="body2">
                            {format(location.timestamp, 'dd/MM/yyyy HH:mm:ss')}
                          </Typography>
                          <Typography variant="caption">
                            Precisione: ±{location.accuracy}m - {location.userName}
                          </Typography>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <IconButton 
                        onClick={() => openInMaps(location.latitude, location.longitude, 'Posizione Cronologia')}
                      >
                        <MapIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
                {locationHistory.length === 0 && (
                  <Alert severity="info">
                    Nessuna posizione registrata nella cronologia
                  </Alert>
                )}
              </List>
            </Box>
          )}

          {/* Tab Impostazioni */}
          {activeTab === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Impostazioni Tracking GPS
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Configurazione Generale
                      </Typography>
                      <FormControlLabel
                        control={<Switch defaultChecked />}
                        label="Tracking automatico all'avvio"
                      />
                      <FormControlLabel
                        control={<Switch defaultChecked />}
                        label="Notifiche movimento"
                      />
                      <FormControlLabel
                        control={<Switch />}
                        label="Salvataggio cronologia estesa"
                      />
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Precisione e Frequenza
                      </Typography>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel>Frequenza Aggiornamento</InputLabel>
                        <Select defaultValue="medium">
                          <MenuItem value="low">Bassa (5 min)</MenuItem>
                          <MenuItem value="medium">Media (1 min)</MenuItem>
                          <MenuItem value="high">Alta (30 sec)</MenuItem>
                        </Select>
                      </FormControl>
                      
                      <FormControl fullWidth>
                        <InputLabel>Precisione GPS</InputLabel>
                        <Select defaultValue="balanced">
                          <MenuItem value="low">Bassa (risparmio batteria)</MenuItem>
                          <MenuItem value="balanced">Bilanciata</MenuItem>
                          <MenuItem value="high">Alta precisione</MenuItem>
                        </Select>
                      </FormControl>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12}>
                  <Alert severity="warning">
                    <Typography variant="body2">
                      Il tracking GPS può consumare batteria. Configurare le impostazioni in base alle esigenze operative.
                    </Typography>
                  </Alert>
                </Grid>
              </Grid>
            </Box>
          )}
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>
          Chiudi
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EquipmentGPSTracking;