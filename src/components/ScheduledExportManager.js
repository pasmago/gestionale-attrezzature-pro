import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Box,
  Card,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  Switch,
  FormControlLabel,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Tooltip
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Close as CloseIcon,
  Add as AddIcon,
  AccessTime as TimeIcon,
  Email as EmailIcon,
  Download as DownloadIcon
} from '@mui/icons-material';

const ScheduledExportManager = ({ open, onClose, exportConfig }) => {
  const [scheduledExports, setScheduledExports] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    name: '',
    frequency: 'weekly',
    dayOfWeek: 1, // Lunedì
    time: '09:00',
    emailRecipients: '',
    isActive: true,
    config: null
  });

  useEffect(() => {
    // Carica le esportazioni programmate dal localStorage
    const saved = localStorage.getItem('scheduledExports');
    if (saved) {
      setScheduledExports(JSON.parse(saved));
    }
  }, []);

  const saveScheduledExports = (exports) => {
    setScheduledExports(exports);
    localStorage.setItem('scheduledExports', JSON.stringify(exports));
  };

  const createScheduledExport = () => {
    if (!newSchedule.name.trim()) return;

    const schedule = {
      id: Date.now().toString(),
      ...newSchedule,
      config: exportConfig,
      createdAt: new Date().toISOString(),
      lastRun: null,
      nextRun: calculateNextRun(newSchedule.frequency, newSchedule.dayOfWeek, newSchedule.time)
    };

    const updated = [...scheduledExports, schedule];
    saveScheduledExports(updated);
    
    setNewSchedule({
      name: '',
      frequency: 'weekly',
      dayOfWeek: 1,
      time: '09:00',
      emailRecipients: '',
      isActive: true,
      config: null
    });
    setShowCreateForm(false);
  };

  const calculateNextRun = (frequency, dayOfWeek, time) => {
    const now = new Date();
    const [hours, minutes] = time.split(':').map(Number);
    
    let nextRun = new Date();
    nextRun.setHours(hours, minutes, 0, 0);
    
    if (frequency === 'daily') {
      if (nextRun <= now) {
        nextRun.setDate(nextRun.getDate() + 1);
      }
    } else if (frequency === 'weekly') {
      const currentDay = now.getDay();
      const targetDay = dayOfWeek === 0 ? 7 : dayOfWeek; // Domenica = 7
      const daysUntilTarget = (targetDay - currentDay + 7) % 7;
      
      if (daysUntilTarget === 0 && nextRun <= now) {
        nextRun.setDate(nextRun.getDate() + 7);
      } else {
        nextRun.setDate(nextRun.getDate() + daysUntilTarget);
      }
    } else if (frequency === 'monthly') {
      nextRun.setMonth(nextRun.getMonth() + 1, 1);
      nextRun.setHours(hours, minutes, 0, 0);
    }
    
    return nextRun.toISOString();
  };

  const toggleSchedule = (id) => {
    const updated = scheduledExports.map(schedule => 
      schedule.id === id 
        ? { ...schedule, isActive: !schedule.isActive }
        : schedule
    );
    saveScheduledExports(updated);
  };

  const deleteSchedule = (id) => {
    const updated = scheduledExports.filter(schedule => schedule.id !== id);
    saveScheduledExports(updated);
  };

  const runScheduleNow = (schedule) => {
    // Simula l'esecuzione immediata
    const updated = scheduledExports.map(s => 
      s.id === schedule.id 
        ? { 
            ...s, 
            lastRun: new Date().toISOString(),
            nextRun: calculateNextRun(s.frequency, s.dayOfWeek, s.time)
          }
        : s
    );
    saveScheduledExports(updated);
    
    // Qui potresti integrare la logica di esportazione effettiva
    alert(`Esportazione "${schedule.name}" eseguita con successo!`);
  };

  const getFrequencyLabel = (frequency) => {
    const labels = {
      daily: 'Giornaliera',
      weekly: 'Settimanale',
      monthly: 'Mensile'
    };
    return labels[frequency] || frequency;
  };

  const getDayLabel = (dayOfWeek) => {
    const days = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
    return days[dayOfWeek] || '';
  };

  const formatNextRun = (nextRun) => {
    if (!nextRun) return 'Non programmata';
    const date = new Date(nextRun);
    return date.toLocaleString('it-IT', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ScheduleIcon color="primary" />
            <Typography variant="h6">Esportazioni Programmate</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        {/* Pulsante Crea Nuova Programmazione */}
        <Box sx={{ mb: 3 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setShowCreateForm(true)}
            disabled={!exportConfig}
          >
            Nuova Esportazione Programmata
          </Button>
          {!exportConfig && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Configura prima un'esportazione per poterla programmare
            </Alert>
          )}
        </Box>

        {/* Form Creazione Nuova Programmazione */}
        {showCreateForm && (
          <Card sx={{ mb: 3, bgcolor: 'primary.50' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                ⏰ Nuova Programmazione
              </Typography>
              
              <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                <TextField
                  label="Nome Programmazione"
                  value={newSchedule.name}
                  onChange={(e) => setNewSchedule({ ...newSchedule, name: e.target.value })}
                  fullWidth
                  size="small"
                />
                
                <FormControl size="small">
                  <InputLabel>Frequenza</InputLabel>
                  <Select
                    value={newSchedule.frequency}
                    onChange={(e) => setNewSchedule({ ...newSchedule, frequency: e.target.value })}
                  >
                    <MenuItem value="daily">Giornaliera</MenuItem>
                    <MenuItem value="weekly">Settimanale</MenuItem>
                    <MenuItem value="monthly">Mensile</MenuItem>
                  </Select>
                </FormControl>
                
                {newSchedule.frequency === 'weekly' && (
                  <FormControl size="small">
                    <InputLabel>Giorno della Settimana</InputLabel>
                    <Select
                      value={newSchedule.dayOfWeek}
                      onChange={(e) => setNewSchedule({ ...newSchedule, dayOfWeek: e.target.value })}
                    >
                      <MenuItem value={1}>Lunedì</MenuItem>
                      <MenuItem value={2}>Martedì</MenuItem>
                      <MenuItem value={3}>Mercoledì</MenuItem>
                      <MenuItem value={4}>Giovedì</MenuItem>
                      <MenuItem value={5}>Venerdì</MenuItem>
                      <MenuItem value={6}>Sabato</MenuItem>
                      <MenuItem value={0}>Domenica</MenuItem>
                    </Select>
                  </FormControl>
                )}
                
                <TextField
                  label="Orario"
                  type="time"
                  value={newSchedule.time}
                  onChange={(e) => setNewSchedule({ ...newSchedule, time: e.target.value })}
                  size="small"
                  InputLabelProps={{ shrink: true }}
                />
                
                <TextField
                  label="Email Destinatari (separati da virgola)"
                  value={newSchedule.emailRecipients}
                  onChange={(e) => setNewSchedule({ ...newSchedule, emailRecipients: e.target.value })}
                  fullWidth
                  size="small"
                  placeholder="email1@example.com, email2@example.com"
                />
              </Box>
            </CardContent>
            
            <CardActions>
              <Button onClick={() => setShowCreateForm(false)}>
                Annulla
              </Button>
              <Button 
                variant="contained" 
                onClick={createScheduledExport}
                disabled={!newSchedule.name.trim()}
              >
                Crea Programmazione
              </Button>
            </CardActions>
          </Card>
        )}

        {/* Lista Esportazioni Programmate */}
        <Typography variant="h6" gutterBottom>
          📅 Programmazioni Attive
        </Typography>
        
        {scheduledExports.length === 0 ? (
          <Alert severity="info">
            Nessuna esportazione programmata. Crea la tua prima programmazione!
          </Alert>
        ) : (
          <Box sx={{ display: 'grid', gap: 2 }}>
            {scheduledExports.map((schedule) => (
              <Card key={schedule.id} variant="outlined">
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {schedule.name}
                        <Chip 
                          label={schedule.isActive ? 'Attiva' : 'Sospesa'} 
                          color={schedule.isActive ? 'success' : 'default'}
                          size="small"
                        />
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {getFrequencyLabel(schedule.frequency)}
                        {schedule.frequency === 'weekly' && ` - ${getDayLabel(schedule.dayOfWeek)}`}
                        {` alle ${schedule.time}`}
                      </Typography>
                    </Box>
                    
                    <FormControlLabel
                      control={
                        <Switch 
                          checked={schedule.isActive}
                          onChange={() => toggleSchedule(schedule.id)}
                          size="small"
                        />
                      }
                      label=""
                    />
                  </Box>
                  
                  <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Prossima Esecuzione</Typography>
                      <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <TimeIcon fontSize="small" />
                        {formatNextRun(schedule.nextRun)}
                      </Typography>
                    </Box>
                    
                    {schedule.emailRecipients && (
                      <Box>
                        <Typography variant="caption" color="text.secondary">Destinatari Email</Typography>
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <EmailIcon fontSize="small" />
                          {schedule.emailRecipients.split(',').length} destinatari
                        </Typography>
                      </Box>
                    )}
                    
                    <Box>
                      <Typography variant="caption" color="text.secondary">Formato Export</Typography>
                      <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <DownloadIcon fontSize="small" />
                        {schedule.config?.format?.toUpperCase() || 'N/A'}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
                
                <CardActions>
                  <Tooltip title="Esegui ora">
                    <IconButton 
                      size="small" 
                      color="primary"
                      onClick={() => runScheduleNow(schedule)}
                      disabled={!schedule.isActive}
                    >
                      <PlayIcon />
                    </IconButton>
                  </Tooltip>
                  
                  <Tooltip title="Elimina programmazione">
                    <IconButton 
                      size="small" 
                      color="error"
                      onClick={() => deleteSchedule(schedule.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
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

export default ScheduledExportManager;