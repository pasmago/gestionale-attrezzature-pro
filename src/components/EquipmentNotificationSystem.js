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
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Snackbar
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  NotificationImportant as NotificationImportantIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  CheckCircle as CheckCircleIcon,
  Settings as SettingsIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  Phone as PhoneIcon,
  Build as BuildIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon,
  Group as GroupIcon,
  ExpandMore as ExpandMoreIcon,
  Send as SendIcon,
  History as HistoryIcon,
  BugReport as BugReportIcon
} from '@mui/icons-material';
import { format, addDays, differenceInDays, isBefore, isAfter } from 'date-fns';
import { it } from 'date-fns/locale';

const EquipmentNotificationSystem = ({ equipment = [], open, onClose, currentUser }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [notificationRules, setNotificationRules] = useState([]);
  const [showRuleDialog, setShowRuleDialog] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [notificationHistory, setNotificationHistory] = useState([]);
  
  const [newRule, setNewRule] = useState({
    name: '',
    type: 'maintenance', // maintenance, inspection, warranty, custom
    daysBeforeAlert: 7,
    recipients: [],
    methods: ['email'], // email, sms, push
    isActive: true,
    equipmentTypes: [], // filtro per tipo di attrezzatura
    priority: 'medium', // low, medium, high, critical
    message: '',
    repeatInterval: 'once' // once, daily, weekly
  });

  // Carica dati dal localStorage
  useEffect(() => {
    const savedNotifications = localStorage.getItem('equipmentNotifications');
    const savedRules = localStorage.getItem('notificationRules');
    const savedHistory = localStorage.getItem('notificationHistory');
    
    if (savedNotifications) {
      try {
        const parsed = JSON.parse(savedNotifications);
        setNotifications(parsed.map(item => ({
          ...item,
          createdAt: new Date(item.createdAt),
          dueDate: new Date(item.dueDate)
        })));
      } catch (error) {
        console.error('Errore nel caricamento notifiche:', error);
      }
    }
    
    if (savedRules) {
      try {
        setNotificationRules(JSON.parse(savedRules));
      } catch (error) {
        console.error('Errore nel caricamento regole:', error);
      }
    }
    
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        setNotificationHistory(parsed.map(item => ({
          ...item,
          sentAt: new Date(item.sentAt)
        })));
      } catch (error) {
        console.error('Errore nel caricamento cronologia:', error);
      }
    }
  }, []);

  // Genera notifiche automatiche basate sulle regole
  useEffect(() => {
    if (equipment.length > 0 && notificationRules.length > 0) {
      generateNotifications();
    }
  }, [equipment, notificationRules]);

  // Salva dati nel localStorage
  const saveNotifications = (data) => {
    try {
      localStorage.setItem('equipmentNotifications', JSON.stringify(data));
      setNotifications(data);
    } catch (error) {
      console.error('Errore nel salvataggio notifiche:', error);
    }
  };

  const saveNotificationRules = (rules) => {
    try {
      localStorage.setItem('notificationRules', JSON.stringify(rules));
      setNotificationRules(rules);
    } catch (error) {
      console.error('Errore nel salvataggio regole:', error);
    }
  };

  const saveNotificationHistory = (history) => {
    try {
      localStorage.setItem('notificationHistory', JSON.stringify(history));
      setNotificationHistory(history);
    } catch (error) {
      console.error('Errore nel salvataggio cronologia:', error);
    }
  };

  // Genera notifiche automatiche
  const generateNotifications = (testMode = false) => {
    const newNotifications = [];
    const today = new Date();
    const baseTimestamp = new Date(); // Timestamp fisso per evitare loop infiniti
    
    equipment.forEach(item => {
      notificationRules.filter(rule => rule.isActive).forEach(rule => {
        // Verifica se la regola si applica a questo tipo di attrezzatura
        if (rule.equipmentTypes.length > 0 && !rule.equipmentTypes.includes(item.tipo)) {
          return;
        }
        
        let dueDate = null;
        let notificationType = rule.type;
        
        // Calcola la data di scadenza basata sul tipo di regola
        if (testMode) {
          // Modalità test: crea scadenze ravvicinate per test immediati
          switch (rule.type) {
            case 'maintenance':
              dueDate = addDays(today, Math.floor(Math.random() * 7) + 1); // 1-7 giorni
              break;
            case 'inspection':
              dueDate = addDays(today, Math.floor(Math.random() * 5) + 1); // 1-5 giorni
              break;
            case 'warranty':
              dueDate = addDays(today, Math.floor(Math.random() * 10) + 1); // 1-10 giorni
              break;
            case 'custom':
              dueDate = addDays(today, Math.floor(Math.random() * 3) + 1); // 1-3 giorni
              break;
          }
        } else {
          // Modalità normale: usa date reali
          switch (rule.type) {
            case 'maintenance':
              if (item.prossimaManutenzione) {
                dueDate = new Date(item.prossimaManutenzione);
              }
              break;
            case 'inspection':
              // Simula data di ispezione (6 mesi dalla data di acquisto)
              if (item.dataAcquisto) {
                dueDate = addDays(new Date(item.dataAcquisto), 180);
              }
              break;
            case 'warranty':
              // Simula scadenza garanzia (2 anni dalla data di acquisto)
              if (item.dataAcquisto) {
                dueDate = addDays(new Date(item.dataAcquisto), 730);
              }
              break;
          }
        }
        
        if (dueDate) {
          const daysUntilDue = differenceInDays(dueDate, today);
          
          // Crea notifica se siamo nel periodo di preavviso
          if (daysUntilDue <= rule.daysBeforeAlert && daysUntilDue >= 0) {
            // Verifica se non esiste già una notifica simile
            const existingNotification = notifications.find(n => 
              n.equipmentId === item.id && 
              n.type === notificationType &&
              Math.abs(differenceInDays(n.dueDate, dueDate)) < 1
            );
            
            if (!existingNotification) {
              // Usa un ID deterministico per evitare duplicati
              const notificationId = `${item.id}-${rule.type}-${dueDate.getTime()}`;
              newNotifications.push({
                id: notificationId,
                equipmentId: item.id,
                equipmentName: item.nome,
                type: notificationType,
                priority: rule.priority,
                message: rule.message || `${getNotificationTypeLabel(notificationType)} in scadenza per ${item.nome}`,
                dueDate,
                daysUntilDue,
                recipients: rule.recipients,
                methods: rule.methods,
                status: 'pending', // pending, sent, dismissed
                createdAt: baseTimestamp,
                ruleId: rule.id
              });
            }
          }
        }
      });
    });
    
    if (newNotifications.length > 0) {
      // Verifica se le notifiche sono realmente nuove
      const existingIds = notifications.map(n => n.id);
      const reallyNewNotifications = newNotifications.filter(n => !existingIds.includes(n.id));
      
      if (reallyNewNotifications.length > 0) {
        const updatedNotifications = [...notifications, ...reallyNewNotifications];
        saveNotifications(updatedNotifications);
        
        setSnackbar({
          open: true,
          message: `${reallyNewNotifications.length} nuove notifiche generate`,
          severity: 'info'
        });
      }
    }
  };

  // Ottieni etichetta per tipo di notifica
  const getNotificationTypeLabel = (type) => {
    switch (type) {
      case 'maintenance': return 'Manutenzione';
      case 'inspection': return 'Ispezione';
      case 'warranty': return 'Garanzia';
      case 'custom': return 'Personalizzata';
      default: return 'Notifica';
    }
  };

  // Ottieni colore per priorità
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'default';
      default: return 'default';
    }
  };

  // Ottieni icona per tipo di notifica
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'maintenance': return <BuildIcon />;
      case 'inspection': return <ScheduleIcon />;
      case 'warranty': return <WarningIcon />;
      case 'custom': return <NotificationsIcon />;
      default: return <NotificationsIcon />;
    }
  };

  // Invia notifica
  const sendNotification = (notification) => {
    // Simula invio notifica
    const sentNotification = {
      ...notification,
      sentAt: new Date(),
      sentBy: currentUser?.name || 'Sistema',
      status: 'sent'
    };
    
    // Aggiorna stato notifica
    const updatedNotifications = notifications.map(n => 
      n.id === notification.id ? { ...n, status: 'sent' } : n
    );
    saveNotifications(updatedNotifications);
    
    // Aggiungi alla cronologia
    const updatedHistory = [sentNotification, ...notificationHistory];
    saveNotificationHistory(updatedHistory);
    
    setSnackbar({
      open: true,
      message: `Notifica inviata per ${notification.equipmentName}`,
      severity: 'success'
    });
  };

  // Elimina notifica
  const dismissNotification = (notificationId) => {
    const updatedNotifications = notifications.map(n => 
      n.id === notificationId ? { ...n, status: 'dismissed' } : n
    );
    saveNotifications(updatedNotifications);
  };

  // Salva regola di notifica
  const saveRule = () => {
    if (!newRule.name.trim()) {
      setSnackbar({ open: true, message: 'Nome regola obbligatorio', severity: 'error' });
      return;
    }
    
    const rule = {
      ...newRule,
      id: editingRule ? editingRule.id : `rule-${Date.now()}`,
      createdAt: editingRule ? editingRule.createdAt : new Date(),
      updatedAt: new Date()
    };
    
    let updatedRules;
    if (editingRule) {
      updatedRules = notificationRules.map(r => r.id === rule.id ? rule : r);
    } else {
      updatedRules = [...notificationRules, rule];
    }
    
    saveNotificationRules(updatedRules);
    setShowRuleDialog(false);
    setEditingRule(null);
    setNewRule({
      name: '',
      type: 'maintenance',
      daysBeforeAlert: 7,
      recipients: [],
      methods: ['email'],
      isActive: true,
      equipmentTypes: [],
      priority: 'medium',
      message: '',
      repeatInterval: 'once'
    });
    
    setSnackbar({
      open: true,
      message: editingRule ? 'Regola aggiornata' : 'Regola creata',
      severity: 'success'
    });
  };

  // Elimina regola
  const deleteRule = (ruleId) => {
    const updatedRules = notificationRules.filter(r => r.id !== ruleId);
    saveNotificationRules(updatedRules);
    
    setSnackbar({
      open: true,
      message: 'Regola eliminata',
      severity: 'success'
    });
  };

  // Modifica regola
  const editRule = (rule) => {
    setEditingRule(rule);
    setNewRule({ ...rule });
    setShowRuleDialog(true);
  };

  // Attiva/Disattiva regola
  const toggleRule = (ruleId, isActive) => {
    const updatedRules = notificationRules.map(r => 
      r.id === ruleId ? { ...r, isActive } : r
    );
    saveNotificationRules(updatedRules);
  };

  // Filtra notifiche per stato
  const getNotificationsByStatus = (status) => {
    return notifications.filter(n => n.status === status);
  };

  const pendingNotifications = getNotificationsByStatus('pending');
  const sentNotifications = getNotificationsByStatus('sent');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Badge badgeContent={pendingNotifications.length} color="error">
              <NotificationsIcon color="primary" />
            </Badge>
            <Typography variant="h6">Sistema Notifiche Automatiche</Typography>
          </Box>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab 
              label={
                <Badge badgeContent={pendingNotifications.length} color="error">
                  Notifiche Attive
                </Badge>
              } 
              icon={<NotificationImportantIcon />} 
            />
            <Tab label="Regole" icon={<SettingsIcon />} />
            <Tab label="Cronologia" icon={<HistoryIcon />} />
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Tab Notifiche Attive */}
          {activeTab === 0 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Notifiche Pendenti ({pendingNotifications.length})
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    onClick={() => generateNotifications(true)}
                    startIcon={<BugReportIcon />}
                    color="warning"
                  >
                    Test Immediato
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => generateNotifications(false)}
                    startIcon={<NotificationsIcon />}
                  >
                    Aggiorna Notifiche
                  </Button>
                </Box>
              </Box>
              
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Test Immediato:</strong> Genera notifiche con scadenze simulate (1-10 giorni) per testare il sistema immediatamente.<br/>
                  <strong>Aggiorna Notifiche:</strong> Genera notifiche basate sulle date reali delle attrezzature.
                </Typography>
              </Alert>
              
              {pendingNotifications.length === 0 ? (
                <Alert severity="success">
                  Nessuna notifica pendente al momento
                </Alert>
              ) : (
                <Grid container spacing={2}>
                  {pendingNotifications.map((notification) => (
                    <Grid item xs={12} md={6} lg={4} key={notification.id}>
                      <Card 
                        sx={{ 
                          border: notification.priority === 'critical' ? '2px solid' : '1px solid',
                          borderColor: notification.priority === 'critical' ? 'error.main' : 'divider'
                        }}
                      >
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {getNotificationIcon(notification.type)}
                              <Typography variant="h6" noWrap>
                                {notification.equipmentName}
                              </Typography>
                            </Box>
                            <Chip 
                              label={notification.priority} 
                              color={getPriorityColor(notification.priority)}
                              size="small"
                            />
                          </Box>
                          
                          <Typography variant="body2" gutterBottom>
                            {getNotificationTypeLabel(notification.type)}
                          </Typography>
                          
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {notification.message}
                          </Typography>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2, mb: 2 }}>
                            <CalendarIcon fontSize="small" />
                            <Typography variant="caption">
                              Scadenza: {format(notification.dueDate, 'dd/MM/yyyy', { locale: it })}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <TimeIcon fontSize="small" />
                            <Typography variant="caption" color={notification.daysUntilDue <= 3 ? 'error' : 'text.secondary'}>
                              {notification.daysUntilDue === 0 ? 'Scade oggi!' : 
                               notification.daysUntilDue === 1 ? 'Scade domani' :
                               `Scade tra ${notification.daysUntilDue} giorni`}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                            <Button 
                              size="small" 
                              variant="contained"
                              color="primary"
                              onClick={() => sendNotification(notification)}
                              startIcon={<SendIcon />}
                            >
                              Invia
                            </Button>
                            <Button 
                              size="small" 
                              variant="outlined"
                              onClick={() => dismissNotification(notification.id)}
                            >
                              Ignora
                            </Button>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}

          {/* Tab Regole */}
          {activeTab === 1 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Regole di Notifica ({notificationRules.length})
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => setShowRuleDialog(true)}
                  startIcon={<AddIcon />}
                >
                  Nuova Regola
                </Button>
              </Box>
              
              {notificationRules.length === 0 ? (
                <Alert severity="info">
                  Nessuna regola configurata. Crea la prima regola per iniziare a ricevere notifiche automatiche.
                </Alert>
              ) : (
                <Box>
                  {notificationRules.map((rule) => (
                    <Accordion key={rule.id}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                          <Switch
                            checked={rule.isActive}
                            onChange={(e) => toggleRule(rule.id, e.target.checked)}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <Typography variant="h6" sx={{ flexGrow: 1 }}>
                            {rule.name}
                          </Typography>
                          <Chip 
                            label={getNotificationTypeLabel(rule.type)} 
                            size="small"
                            color="primary"
                          />
                          <Chip 
                            label={rule.priority} 
                            size="small"
                            color={getPriorityColor(rule.priority)}
                          />
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={6}>
                            <Typography variant="body2" gutterBottom>
                              <strong>Tipo:</strong> {getNotificationTypeLabel(rule.type)}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                              <strong>Preavviso:</strong> {rule.daysBeforeAlert} giorni
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                              <strong>Priorità:</strong> {rule.priority}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                              <strong>Metodi:</strong> {rule.methods.join(', ')}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <Typography variant="body2" gutterBottom>
                              <strong>Destinatari:</strong> {rule.recipients.length || 'Nessuno'}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                              <strong>Tipi Attrezzatura:</strong> {rule.equipmentTypes.length ? rule.equipmentTypes.join(', ') : 'Tutti'}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                              <strong>Ripetizione:</strong> {rule.repeatInterval}
                            </Typography>
                          </Grid>
                          {rule.message && (
                            <Grid item xs={12}>
                              <Typography variant="body2" gutterBottom>
                                <strong>Messaggio:</strong> {rule.message}
                              </Typography>
                            </Grid>
                          )}
                          <Grid item xs={12}>
                            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                              <Button 
                                size="small" 
                                variant="outlined"
                                onClick={() => editRule(rule)}
                                startIcon={<EditIcon />}
                              >
                                Modifica
                              </Button>
                              <Button 
                                size="small" 
                                variant="outlined"
                                color="error"
                                onClick={() => deleteRule(rule.id)}
                                startIcon={<DeleteIcon />}
                              >
                                Elimina
                              </Button>
                            </Box>
                          </Grid>
                        </Grid>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Box>
              )}
            </Box>
          )}

          {/* Tab Cronologia */}
          {activeTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Cronologia Notifiche Inviate ({notificationHistory.length})
              </Typography>
              
              {notificationHistory.length === 0 ? (
                <Alert severity="info">
                  Nessuna notifica inviata ancora
                </Alert>
              ) : (
                <List>
                  {notificationHistory.map((notification, index) => (
                    <ListItem key={index} divider>
                      <ListItemIcon>
                        {getNotificationIcon(notification.type)}
                      </ListItemIcon>
                      <ListItemText
                        primary={`${notification.equipmentName} - ${getNotificationTypeLabel(notification.type)}`}
                        secondary={
                          <Box>
                            <Typography variant="body2">
                              {notification.message}
                            </Typography>
                            <Typography variant="caption">
                              Inviata il {format(notification.sentAt, 'dd/MM/yyyy HH:mm', { locale: it })} da {notification.sentBy}
                            </Typography>
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Chip 
                          label={notification.priority} 
                          size="small"
                          color={getPriorityColor(notification.priority)}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          )}
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>
          Chiudi
        </Button>
      </DialogActions>

      {/* Dialog Creazione/Modifica Regola */}
      <Dialog open={showRuleDialog} onClose={() => setShowRuleDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingRule ? 'Modifica Regola' : 'Nuova Regola di Notifica'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nome Regola"
                value={newRule.name}
                onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Tipo Notifica</InputLabel>
                <Select
                  value={newRule.type}
                  onChange={(e) => setNewRule({ ...newRule, type: e.target.value })}
                >
                  <MenuItem value="maintenance">Manutenzione</MenuItem>
                  <MenuItem value="inspection">Ispezione</MenuItem>
                  <MenuItem value="warranty">Garanzia</MenuItem>
                  <MenuItem value="custom">Personalizzata</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Giorni di Preavviso"
                value={newRule.daysBeforeAlert}
                onChange={(e) => setNewRule({ ...newRule, daysBeforeAlert: parseInt(e.target.value) })}
                inputProps={{ min: 1, max: 365 }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Priorità</InputLabel>
                <Select
                  value={newRule.priority}
                  onChange={(e) => setNewRule({ ...newRule, priority: e.target.value })}
                >
                  <MenuItem value="low">Bassa</MenuItem>
                  <MenuItem value="medium">Media</MenuItem>
                  <MenuItem value="high">Alta</MenuItem>
                  <MenuItem value="critical">Critica</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Ripetizione</InputLabel>
                <Select
                  value={newRule.repeatInterval}
                  onChange={(e) => setNewRule({ ...newRule, repeatInterval: e.target.value })}
                >
                  <MenuItem value="once">Una volta</MenuItem>
                  <MenuItem value="daily">Giornaliera</MenuItem>
                  <MenuItem value="weekly">Settimanale</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Messaggio Personalizzato (opzionale)"
                value={newRule.message}
                onChange={(e) => setNewRule({ ...newRule, message: e.target.value })}
                placeholder="Messaggio che verrà incluso nella notifica"
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={newRule.isActive}
                    onChange={(e) => setNewRule({ ...newRule, isActive: e.target.checked })}
                  />
                }
                label="Regola Attiva"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowRuleDialog(false)}>
            Annulla
          </Button>
          <Button onClick={saveRule} variant="contained">
            {editingRule ? 'Aggiorna' : 'Crea'} Regola
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar per messaggi */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Dialog>
  );
};

export default EquipmentNotificationSystem;