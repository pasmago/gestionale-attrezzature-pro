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
  Badge,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  Event as EventIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Pending as PendingIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  Close as CloseIcon,
  Notifications as NotificationsIcon
} from '@mui/icons-material';
import { DatePicker, TimePicker } from '@mui/x-date-pickers';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { it } from 'date-fns/locale';
import { format, addDays, isSameDay, isAfter, isBefore } from 'date-fns';

const EquipmentBookingSystem = ({ equipment = [], open, onClose, currentUser }) => {
  // Verifica se l'utente è amministratore
  const isAdmin = currentUser?.ruolo === 'amministratore';
  
  // Ottieni il nome completo dell'utente
  const getUserFullName = (user) => {
    if (!user) return 'Utente';
    if (user.name) return user.name; // Per compatibilità con eventuali utenti che hanno già la proprietà name
    return `${user.nome || ''} ${user.cognome || ''}`.trim() || 'Utente';
  };
  const [activeTab, setActiveTab] = useState(0);
  const [bookings, setBookings] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [newBooking, setNewBooking] = useState({
    equipmentId: '',
    startDate: new Date(),
    endDate: new Date(),
    startTime: new Date(),
    endTime: new Date(),
    purpose: '',
    notes: '',
    priority: 'normale',
    status: 'pending'
  });

  // Carica prenotazioni dal localStorage
  useEffect(() => {
    const savedBookings = localStorage.getItem('equipmentBookings');
    if (savedBookings) {
      try {
        const parsed = JSON.parse(savedBookings);
        setBookings(parsed.map(booking => ({
          ...booking,
          startDate: new Date(booking.startDate),
          endDate: new Date(booking.endDate),
          startTime: new Date(booking.startTime),
          endTime: new Date(booking.endTime)
        })));
      } catch (error) {
        console.error('Errore nel caricamento delle prenotazioni:', error);
      }
    }
  }, []);

  // Salva prenotazioni nel localStorage
  const saveBookings = (updatedBookings) => {
    try {
      localStorage.setItem('equipmentBookings', JSON.stringify(updatedBookings));
      setBookings(updatedBookings);
    } catch (error) {
      console.error('Errore nel salvataggio delle prenotazioni:', error);
    }
  };

  // Crea nuova prenotazione
  const handleCreateBooking = () => {
    if (!newBooking.equipmentId || !newBooking.purpose) {
      alert('Compila tutti i campi obbligatori');
      return;
    }

    // Verifica conflitti
    const conflicts = checkBookingConflicts(newBooking);
    if (conflicts.length > 0) {
      alert('Conflitto con prenotazioni esistenti. Scegli un altro orario.');
      return;
    }

    const booking = {
      id: Date.now().toString(),
      ...newBooking,
      userId: currentUser?.id || 'user1',
      userName: getUserFullName(currentUser),
      createdAt: new Date(),
      status: 'pending'
    };

    const updatedBookings = [...bookings, booking];
    saveBookings(updatedBookings);
    setShowBookingDialog(false);
    resetBookingForm();
  };

  // Modifica prenotazione
  const handleEditBooking = (booking) => {
    setEditingBooking(booking);
    setNewBooking({
      equipmentId: booking.equipmentId,
      startDate: booking.startDate,
      endDate: booking.endDate,
      startTime: booking.startTime,
      endTime: booking.endTime,
      purpose: booking.purpose,
      notes: booking.notes,
      priority: booking.priority,
      status: booking.status
    });
    setShowBookingDialog(true);
  };

  // Salva modifiche prenotazione
  const handleSaveEdit = () => {
    if (!newBooking.equipmentId || !newBooking.purpose) {
      alert('Compila tutti i campi obbligatori');
      return;
    }

    // Verifica conflitti (escludendo la prenotazione corrente)
    const conflicts = checkBookingConflicts(newBooking, editingBooking.id);
    if (conflicts.length > 0) {
      alert('Conflitto con prenotazioni esistenti. Scegli un altro orario.');
      return;
    }

    const updatedBookings = bookings.map(booking => 
      booking.id === editingBooking.id 
        ? { ...booking, ...newBooking, updatedAt: new Date() }
        : booking
    );
    
    saveBookings(updatedBookings);
    setShowBookingDialog(false);
    setEditingBooking(null);
    resetBookingForm();
  };

  // Elimina prenotazione
  const handleDeleteBooking = (bookingId) => {
    if (window.confirm('Sei sicuro di voler eliminare questa prenotazione?')) {
      const updatedBookings = bookings.filter(booking => booking.id !== bookingId);
      saveBookings(updatedBookings);
    }
  };

  // Invia notifica per cambio stato prenotazione
  const sendBookingNotification = (booking, newStatus) => {
    const equipmentItem = equipment.find(eq => eq.id === booking.equipmentId);
    const equipmentName = equipmentItem ? equipmentItem.name : 'Attrezzatura';
    
    let notificationMessage = '';
    let notificationType = 'info';
    
    switch (newStatus) {
      case 'cancelled':
        notificationMessage = `La tua prenotazione per "${equipmentName}" dal ${new Date(booking.startDate).toLocaleDateString('it-IT')} è stata cancellata.`;
        notificationType = 'warning';
        break;
      case 'rejected':
        notificationMessage = `La tua richiesta di prenotazione per "${equipmentName}" dal ${new Date(booking.startDate).toLocaleDateString('it-IT')} è stata rifiutata.`;
        notificationType = 'error';
        break;
      case 'approved':
        notificationMessage = `La tua prenotazione per "${equipmentName}" dal ${new Date(booking.startDate).toLocaleDateString('it-IT')} è stata approvata!`;
        notificationType = 'success';
        break;
      default:
        return; // Non inviare notifica per altri stati
    }
    
    // Crea notifica
    const notification = {
      id: `booking-${booking.id}-${Date.now()}`,
      type: notificationType,
      title: `Aggiornamento Prenotazione`,
      message: notificationMessage,
      timestamp: new Date(),
      priority: newStatus === 'rejected' || newStatus === 'cancelled' ? 'high' : 'medium',
      category: 'booking',
      bookingId: booking.id,
      userId: booking.userId,
      userName: booking.userName,
      equipmentName: equipmentName,
      actionRequired: false,
      read: false
    };
    
    // Salva notifica nel localStorage
    const existingNotifications = JSON.parse(localStorage.getItem('bookingNotifications') || '[]');
    const updatedNotifications = [notification, ...existingNotifications];
    localStorage.setItem('bookingNotifications', JSON.stringify(updatedNotifications));
    
    // Mostra messaggio di conferma
    console.log(`Notifica inviata a ${booking.userName}: ${notificationMessage}`);
  };

  // Approva/Rifiuta prenotazione
  const handleBookingStatusChange = (bookingId, newStatus) => {
    const booking = bookings.find(b => b.id === bookingId);
    
    const updatedBookings = bookings.map(booking => 
      booking.id === bookingId 
        ? { ...booking, status: newStatus, reviewedAt: new Date(), reviewedBy: getUserFullName(currentUser) }
        : booking
    );
    
    saveBookings(updatedBookings);
    
    // Invia notifica se la prenotazione viene cancellata, rifiutata o approvata
    if (booking && ['cancelled', 'rejected', 'approved'].includes(newStatus)) {
      sendBookingNotification(booking, newStatus);
    }
  };

  // Verifica conflitti di prenotazione
  const checkBookingConflicts = (newBooking, excludeId = null) => {
    return bookings.filter(booking => {
      if (excludeId && booking.id === excludeId) return false;
      if (booking.equipmentId !== newBooking.equipmentId) return false;
      if (booking.status === 'cancelled') return false;

      const newStart = new Date(newBooking.startDate);
      newStart.setHours(newBooking.startTime.getHours(), newBooking.startTime.getMinutes());
      
      const newEnd = new Date(newBooking.endDate);
      newEnd.setHours(newBooking.endTime.getHours(), newBooking.endTime.getMinutes());
      
      const existingStart = new Date(booking.startDate);
      existingStart.setHours(booking.startTime.getHours(), booking.startTime.getMinutes());
      
      const existingEnd = new Date(booking.endDate);
      existingEnd.setHours(booking.endTime.getHours(), booking.endTime.getMinutes());

      // Verifica sovrapposizione
      return (newStart < existingEnd && newEnd > existingStart);
    });
  };

  // Reset form prenotazione
  const resetBookingForm = () => {
    setNewBooking({
      equipmentId: '',
      startDate: new Date(),
      endDate: new Date(),
      startTime: new Date(),
      endTime: new Date(),
      purpose: '',
      notes: '',
      priority: 'normale',
      status: 'pending'
    });
  };

  // Ottieni prenotazioni per data
  const getBookingsForDate = (date) => {
    return bookings.filter(booking => {
      const bookingStart = new Date(booking.startDate);
      const bookingEnd = new Date(booking.endDate);
      return date >= bookingStart && date <= bookingEnd;
    });
  };

  // Ottieni prenotazioni per attrezzatura
  const getBookingsForEquipment = (equipmentId) => {
    return bookings.filter(booking => booking.equipmentId === equipmentId);
  };

  // Ottieni stato prenotazione
  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircleIcon />;
      case 'pending': return <PendingIcon />;
      case 'cancelled': return <CancelIcon />;
      default: return <ScheduleIcon />;
    }
  };

  // Ottieni priorità colore
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'alta': return 'error';
      case 'media': return 'warning';
      case 'normale': return 'default';
      default: return 'default';
    }
  };

  // Genera calendario settimanale
  const generateWeekDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(addDays(selectedDate, i));
    }
    return days;
  };

  const weekDays = generateWeekDays();

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={it}>
      <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <EventIcon color="primary" />
              <Typography variant="h6">Sistema Prenotazioni Attrezzature</Typography>
            </Box>
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        
        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
              <Tab label="Calendario" icon={<CalendarIcon />} />
              <Tab label="Le Mie Prenotazioni" icon={<PersonIcon />} />
              <Tab label="Tutte le Prenotazioni" icon={<ScheduleIcon />} />
              {isAdmin && <Tab label="Gestione" icon={<NotificationsIcon />} />}
            </Tabs>
          </Box>

          <Box sx={{ p: 3 }}>
            {/* Tab Calendario */}
            {activeTab === 0 && (
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h6">
                      Calendario Prenotazioni - {format(selectedDate, 'MMMM yyyy', { locale: it })}
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => setShowBookingDialog(true)}
                    >
                      Nuova Prenotazione
                    </Button>
                  </Box>
                </Grid>

                {/* Controlli data */}
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                    <Button onClick={() => setSelectedDate(addDays(selectedDate, -7))}>
                      ← Settimana Precedente
                    </Button>
                    <DatePicker
                      label="Seleziona Data"
                      value={selectedDate}
                      onChange={(newDate) => setSelectedDate(newDate)}
                      renderInput={(params) => <TextField {...params} />}
                    />
                    <Button onClick={() => setSelectedDate(addDays(selectedDate, 7))}>
                      Settimana Successiva →
                    </Button>
                  </Box>
                </Grid>

                {/* Calendario settimanale */}
                <Grid item xs={12}>
                  <Grid container spacing={1}>
                    {weekDays.map((day, index) => {
                      const dayBookings = getBookingsForDate(day);
                      return (
                        <Grid item xs={12/7} key={index}>
                          <Paper 
                            elevation={isSameDay(day, new Date()) ? 3 : 1}
                            sx={{ 
                              p: 2, 
                              minHeight: 200,
                              bgcolor: isSameDay(day, new Date()) ? 'primary.light' : 'background.paper',
                              color: isSameDay(day, new Date()) ? 'primary.contrastText' : 'text.primary'
                            }}
                          >
                            <Typography variant="h6" gutterBottom>
                              {format(day, 'EEE dd', { locale: it })}
                            </Typography>
                            {dayBookings.map((booking) => {
                              const equipmentItem = equipment.find(eq => eq.id === booking.equipmentId);
                              return (
                                <Card key={booking.id} sx={{ mb: 1, cursor: 'pointer' }} onClick={() => handleEditBooking(booking)}>
                                  <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                                    <Typography variant="caption" display="block">
                                      {equipmentItem?.nome || 'Attrezzatura'}
                                    </Typography>
                                    <Typography variant="body2" fontWeight={500}>
                                      {format(booking.startTime, 'HH:mm')} - {format(booking.endTime, 'HH:mm')}
                                    </Typography>
                                    <Chip 
                                      label={booking.status} 
                                      color={getStatusColor(booking.status)}
                                      size="small"
                                    />
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </Paper>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Grid>
              </Grid>
            )}

            {/* Tab Le Mie Prenotazioni */}
            {activeTab === 1 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Le Mie Prenotazioni
                </Typography>
                <List>
                  {bookings
                    .filter(booking => booking.userId === currentUser?.id)
                    .map((booking) => {
                      const equipmentItem = equipment.find(eq => eq.id === booking.equipmentId);
                      return (
                        <ListItem key={booking.id}>
                          <ListItemIcon>
                            {getStatusIcon(booking.status)}
                          </ListItemIcon>
                          <ListItemText
                            primary={equipmentItem?.nome || 'Attrezzatura'}
                            secondary={
                              <Box>
                                <Typography variant="body2">
                                  {format(booking.startDate, 'dd/MM/yyyy')} - {format(booking.endDate, 'dd/MM/yyyy')}
                                </Typography>
                                <Typography variant="body2">
                                  {format(booking.startTime, 'HH:mm')} - {format(booking.endTime, 'HH:mm')}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {booking.purpose}
                                </Typography>
                              </Box>
                            }
                          />
                          <ListItemSecondaryAction>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                              <Chip 
                                label={booking.status} 
                                color={getStatusColor(booking.status)}
                                size="small"
                              />
                              <Chip 
                                label={booking.priority} 
                                color={getPriorityColor(booking.priority)}
                                size="small"
                              />
                              <IconButton onClick={() => handleEditBooking(booking)}>
                                <EditIcon />
                              </IconButton>
                              <IconButton onClick={() => handleDeleteBooking(booking.id)}>
                                <DeleteIcon />
                              </IconButton>
                            </Box>
                          </ListItemSecondaryAction>
                        </ListItem>
                      );
                    })}
                </List>
              </Box>
            )}

            {/* Tab Tutte le Prenotazioni */}
            {activeTab === 2 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Tutte le Prenotazioni
                </Typography>
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Attrezzatura</TableCell>
                        <TableCell>Utente</TableCell>
                        <TableCell>Data/Ora</TableCell>
                        <TableCell>Scopo</TableCell>
                        <TableCell>Priorità</TableCell>
                        <TableCell>Stato</TableCell>
                        {isAdmin && <TableCell>Azioni</TableCell>}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {bookings.map((booking) => {
                        const equipmentItem = equipment.find(eq => eq.id === booking.equipmentId);
                        return (
                          <TableRow key={booking.id}>
                            <TableCell>{equipmentItem?.nome || 'Attrezzatura'}</TableCell>
                            <TableCell>{booking.userName}</TableCell>
                            <TableCell>
                              <Box>
                                <Typography variant="body2">
                                  {format(booking.startDate, 'dd/MM/yyyy')}
                                </Typography>
                                <Typography variant="caption">
                                  {format(booking.startTime, 'HH:mm')} - {format(booking.endTime, 'HH:mm')}
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>{booking.purpose}</TableCell>
                            <TableCell>
                              <Chip 
                                label={booking.priority} 
                                color={getPriorityColor(booking.priority)}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <Chip 
                                label={booking.status} 
                                color={getStatusColor(booking.status)}
                                size="small"
                              />
                            </TableCell>
                            {isAdmin && (
                              <TableCell>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                  <IconButton size="small" onClick={() => handleEditBooking(booking)}>
                                    <EditIcon />
                                  </IconButton>
                                  <IconButton size="small" onClick={() => handleDeleteBooking(booking.id)}>
                                    <DeleteIcon />
                                  </IconButton>
                                </Box>
                              </TableCell>
                            )}
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {/* Tab Gestione */}
            {activeTab === 3 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Gestione Prenotazioni
                </Typography>
                <Alert severity="info" sx={{ mb: 2 }}>
                  Prenotazioni in attesa di approvazione: {bookings.filter(b => b.status === 'pending').length}
                </Alert>
                <List>
                  {bookings
                    .filter(booking => booking.status === 'pending')
                    .map((booking) => {
                      const equipmentItem = equipment.find(eq => eq.id === booking.equipmentId);
                      return (
                        <ListItem key={booking.id}>
                          <ListItemIcon>
                            <PendingIcon color="warning" />
                          </ListItemIcon>
                          <ListItemText
                            primary={`${equipmentItem?.nome || 'Attrezzatura'} - ${booking.userName}`}
                            secondary={
                              <Box>
                                <Typography variant="body2">
                                  {format(booking.startDate, 'dd/MM/yyyy')} {format(booking.startTime, 'HH:mm')} - 
                                  {format(booking.endDate, 'dd/MM/yyyy')} {format(booking.endTime, 'HH:mm')}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {booking.purpose}
                                </Typography>
                              </Box>
                            }
                          />
                          <ListItemSecondaryAction>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button
                                size="small"
                                variant="contained"
                                color="success"
                                onClick={() => handleBookingStatusChange(booking.id, 'approved')}
                              >
                                Approva
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                onClick={() => handleBookingStatusChange(booking.id, 'cancelled')}
                              >
                                Rifiuta
                              </Button>
                            </Box>
                          </ListItemSecondaryAction>
                        </ListItem>
                      );
                    })}
                </List>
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

      {/* Dialog Nuova/Modifica Prenotazione */}
      <Dialog open={showBookingDialog} onClose={() => setShowBookingDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingBooking ? 'Modifica Prenotazione' : 'Nuova Prenotazione'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Attrezzatura</InputLabel>
                <Select
                  value={newBooking.equipmentId}
                  onChange={(e) => setNewBooking({...newBooking, equipmentId: e.target.value})}
                  label="Attrezzatura"
                >
                  {equipment.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.nome} - {item.categoria}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={6}>
              <DatePicker
                label="Data Inizio"
                value={newBooking.startDate}
                onChange={(date) => setNewBooking({...newBooking, startDate: date})}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Grid>
            
            <Grid item xs={6}>
              <DatePicker
                label="Data Fine"
                value={newBooking.endDate}
                onChange={(date) => setNewBooking({...newBooking, endDate: date})}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Grid>
            
            <Grid item xs={6}>
              <TimePicker
                label="Ora Inizio"
                value={newBooking.startTime}
                onChange={(time) => setNewBooking({...newBooking, startTime: time})}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Grid>
            
            <Grid item xs={6}>
              <TimePicker
                label="Ora Fine"
                value={newBooking.endTime}
                onChange={(time) => setNewBooking({...newBooking, endTime: time})}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Scopo della Prenotazione"
                value={newBooking.purpose}
                onChange={(e) => setNewBooking({...newBooking, purpose: e.target.value})}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Note Aggiuntive"
                value={newBooking.notes}
                onChange={(e) => setNewBooking({...newBooking, notes: e.target.value})}
                multiline
                rows={3}
              />
            </Grid>
            
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Priorità</InputLabel>
                <Select
                  value={newBooking.priority}
                  onChange={(e) => setNewBooking({...newBooking, priority: e.target.value})}
                  label="Priorità"
                >
                  <MenuItem value="normale">Normale</MenuItem>
                  <MenuItem value="media">Media</MenuItem>
                  <MenuItem value="alta">Alta</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setShowBookingDialog(false);
            setEditingBooking(null);
            resetBookingForm();
          }}>
            Annulla
          </Button>
          <Button 
            variant="contained" 
            onClick={editingBooking ? handleSaveEdit : handleCreateBooking}
          >
            {editingBooking ? 'Salva Modifiche' : 'Crea Prenotazione'}
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default EquipmentBookingSystem;