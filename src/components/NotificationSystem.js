import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Badge,
  Menu,
  MenuItem,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  Grid,
  Switch,
  FormControlLabel,
  Alert,
  Tabs,
  Tab
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  CheckCircle as SuccessIcon,
  Schedule as ScheduleIcon,
  Assignment as ContractIcon,
  Inventory as InventoryIcon,
  TrendingUp as TrendingUpIcon,
  Close as CloseIcon,
  Settings as SettingsIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Build as BuildIcon,
  Business as BusinessIcon
} from '@mui/icons-material';

const NotificationSystem = ({ suppliers = [], onNotificationClick }) => {
  const [notifications, setNotifications] = useState([]);
  const [equipmentNotifications, setEquipmentNotifications] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [notificationSettings, setNotificationSettings] = useState({
    contractExpiry: { enabled: true, daysBefore: 30 },
    lowInventory: { enabled: true, threshold: 10 },
    paymentOverdue: { enabled: true, daysPast: 7 },
    performanceAlert: { enabled: true, ratingThreshold: 3 },
    maintenanceReminder: { enabled: true, daysBefore: 15 }
  });

  // Carica notifiche attrezzature dal localStorage
  useEffect(() => {
    const loadEquipmentNotifications = () => {
      const storedNotifications = localStorage.getItem('equipmentNotifications');
      if (storedNotifications) {
        const parsed = JSON.parse(storedNotifications);
        const pendingNotifications = parsed.filter(n => n.status === 'pending');
        setEquipmentNotifications(pendingNotifications);
      }
    };

    loadEquipmentNotifications();
    // Ricarica ogni 30 secondi per aggiornamenti
    const interval = setInterval(loadEquipmentNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Genera notifiche basate sui dati dei fornitori
  useEffect(() => {
    const generateNotifications = () => {
      const newNotifications = [];
      const today = new Date();
      const baseTimestamp = new Date(); // Timestamp fisso per evitare loop infiniti

      suppliers.forEach(supplier => {
        // Notifiche scadenza contratti
        if (notificationSettings.contractExpiry.enabled && supplier.contracts) {
          supplier.contracts.forEach(contract => {
            if (contract.endDate) {
              const endDate = new Date(contract.endDate);
              const daysUntilExpiry = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
              
              if (daysUntilExpiry <= notificationSettings.contractExpiry.daysBefore && daysUntilExpiry > 0) {
                newNotifications.push({
                  id: `contract-${supplier.id}-${contract.id}`,
                  type: 'warning',
                  title: 'Contratto in scadenza',
                  message: `Il contratto "${contract.name}" con ${supplier.name} scade tra ${daysUntilExpiry} giorni`,
                  timestamp: baseTimestamp,
                  priority: daysUntilExpiry <= 7 ? 'high' : 'medium',
                  category: 'contract',
                  supplierId: supplier.id,
                  actionRequired: true
                });
              } else if (daysUntilExpiry <= 0) {
                newNotifications.push({
                  id: `contract-expired-${supplier.id}-${contract.id}`,
                  type: 'error',
                  title: 'Contratto scaduto',
                  message: `Il contratto "${contract.name}" con ${supplier.name} è scaduto`,
                  timestamp: baseTimestamp,
                  priority: 'high',
                  category: 'contract',
                  supplierId: supplier.id,
                  actionRequired: true
                });
              }
            }
          });
        }

        // Notifiche performance fornitori
        if (notificationSettings.performanceAlert.enabled && supplier.rating < notificationSettings.performanceAlert.ratingThreshold) {
          newNotifications.push({
            id: `performance-${supplier.id}`,
            type: 'warning',
            title: 'Performance fornitore bassa',
            message: `${supplier.name} ha una valutazione di ${supplier.rating}/5. Considera una revisione.`,
            timestamp: baseTimestamp,
            priority: 'medium',
            category: 'performance',
            supplierId: supplier.id,
            actionRequired: false
          });
        }

        // Notifiche ordini in ritardo (simulazione)
        if (supplier.orderHistory && supplier.orderHistory.length > 0) {
          const pendingOrders = supplier.orderHistory.filter(order => order.status === 'pending');
          pendingOrders.forEach(order => {
            if (order.deliveryDate) {
              const deliveryDate = new Date(order.deliveryDate);
              const daysOverdue = Math.ceil((today - deliveryDate) / (1000 * 60 * 60 * 24));
              
              if (daysOverdue > 0) {
                newNotifications.push({
                  id: `overdue-${supplier.id}-${order.id}`,
                  type: 'error',
                  title: 'Ordine in ritardo',
                  message: `L'ordine ${order.orderNumber} da ${supplier.name} è in ritardo di ${daysOverdue} giorni`,
                  timestamp: baseTimestamp,
                  priority: 'high',
                  category: 'order',
                  supplierId: supplier.id,
                  actionRequired: true
                });
              }
            }
          });
        }
      });

      // Ordina per priorità e timestamp
      newNotifications.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        return new Date(b.timestamp) - new Date(a.timestamp);
      });

      // Aggiorna solo se le notifiche sono realmente cambiate
      setNotifications(prevNotifications => {
        const notificationsChanged = JSON.stringify(prevNotifications.map(n => n.id).sort()) !== 
                                   JSON.stringify(newNotifications.map(n => n.id).sort());
        return notificationsChanged ? newNotifications : prevNotifications;
      });
    };

    generateNotifications();
    // Aggiorna le notifiche ogni 5 minuti
    const interval = setInterval(generateNotifications, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [suppliers, notificationSettings]);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'error': return <ErrorIcon color="error" />;
      case 'warning': return <WarningIcon color="warning" />;
      case 'info': return <InfoIcon color="info" />;
      case 'success': return <SuccessIcon color="success" />;
      default: return <NotificationsIcon />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'contract': return <ContractIcon />;
      case 'order': return <InventoryIcon />;
      case 'performance': return <TrendingUpIcon />;
      case 'maintenance': return <ScheduleIcon />;
      default: return <NotificationsIcon />;
    }
  };

  const handleNotificationClick = (notification) => {
    if (onNotificationClick) {
      onNotificationClick(notification);
    }
    // Rimuovi la notifica dopo il click se non richiede azione
    if (!notification.actionRequired) {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }
  };

  const dismissNotification = (notificationId) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSettingsChange = (category, setting, value) => {
    setNotificationSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value
      }
    }));
  };

  const unreadCount = notifications.filter(n => !n.read).length + equipmentNotifications.filter(n => !n.read).length;

  return (
    <>
      {/* Notification Bell Icon */}
      <IconButton
        color="inherit"
        onClick={handleMenuOpen}
        sx={{ mr: 1 }}
      >
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>

      {/* Notifications Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: { width: 400, maxHeight: 500 }
        }}
      >
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Notifiche</Typography>
            <IconButton size="small" onClick={() => setSettingsOpen(true)}>
              <SettingsIcon />
            </IconButton>
          </Box>
        </Box>

        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} variant="fullWidth">
          <Tab 
            icon={<BusinessIcon />} 
            label="Fornitori" 
            iconPosition="start"
          />
          <Tab 
            icon={<BuildIcon />} 
            label="Attrezzature" 
            iconPosition="start"
          />
        </Tabs>
        <Divider />
        
        {activeTab === 0 && (
          notifications.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <NotificationsIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
              <Typography color="text.secondary">
                Nessuna notifica fornitori
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0, maxHeight: 400, overflow: 'auto' }}>
              {notifications.map((notification, index) => (
                <React.Fragment key={notification.id}>
                  <ListItem
                    button
                    onClick={() => handleNotificationClick(notification)}
                    sx={{
                      backgroundColor: notification.read ? 'transparent' : 'action.hover',
                      '&:hover': { backgroundColor: 'action.selected' }
                    }}
                  >
                    <ListItemIcon>
                      {getNotificationIcon(notification.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="subtitle2">
                            {notification.title}
                          </Typography>
                          <Chip
                            size="small"
                            label={notification.priority}
                            color={getPriorityColor(notification.priority)}
                            variant="outlined"
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {notification.timestamp.toLocaleString()}
                          </Typography>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          dismissNotification(notification.id);
                        }}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < notifications.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )
        )}
        
        {activeTab === 1 && (
          equipmentNotifications.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <BuildIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
              <Typography color="text.secondary">
                Nessuna notifica attrezzature
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0, maxHeight: 400, overflow: 'auto' }}>
              {equipmentNotifications.map((notification, index) => (
                <React.Fragment key={notification.id}>
                  <ListItem
                    button
                    onClick={() => {
                      // Mark as read and update localStorage
                      const updatedNotifications = equipmentNotifications.map(n => 
                        n.id === notification.id ? { ...n, read: true } : n
                      );
                      setEquipmentNotifications(updatedNotifications);
                      
                      // Update localStorage
                      const allNotifications = JSON.parse(localStorage.getItem('equipmentNotifications') || '[]');
                      const updated = allNotifications.map(n => 
                        n.id === notification.id ? { ...n, read: true } : n
                      );
                      localStorage.setItem('equipmentNotifications', JSON.stringify(updated));
                    }}
                    sx={{
                      backgroundColor: notification.read ? 'transparent' : 'action.hover',
                      '&:hover': { backgroundColor: 'action.selected' }
                    }}
                  >
                    <ListItemIcon>
                      <BuildIcon color={notification.priority === 'high' ? 'error' : notification.priority === 'medium' ? 'warning' : 'info'} />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="subtitle2">
                            {notification.equipmentName}
                          </Typography>
                          <Chip
                            size="small"
                            label={notification.priority}
                            color={getPriorityColor(notification.priority)}
                            variant="outlined"
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(notification.timestamp).toLocaleString('it-IT')}
                          </Typography>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Remove from state
                          setEquipmentNotifications(prev => prev.filter(n => n.id !== notification.id));
                          
                          // Update localStorage
                          const allNotifications = JSON.parse(localStorage.getItem('equipmentNotifications') || '[]');
                          const filtered = allNotifications.filter(n => n.id !== notification.id);
                          localStorage.setItem('equipmentNotifications', JSON.stringify(filtered));
                        }}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < equipmentNotifications.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )
        )}

        {(notifications.length > 0 || equipmentNotifications.length > 0) && (
          <Box sx={{ p: 1, borderTop: 1, borderColor: 'divider' }}>
            <Button
              fullWidth
              size="small"
              onClick={() => {
                if (activeTab === 0) {
                  setNotifications([]);
                } else {
                  setEquipmentNotifications([]);
                  localStorage.setItem('equipmentNotifications', JSON.stringify([]));
                }
              }}
            >
              Cancella tutte
            </Button>
          </Box>
        )}
      </Menu>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Impostazioni Notifiche</DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* Scadenza Contratti */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                  <Typography variant="subtitle1">Scadenza Contratti</Typography>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationSettings.contractExpiry.enabled}
                        onChange={(e) => handleSettingsChange('contractExpiry', 'enabled', e.target.checked)}
                      />
                    }
                    label="Attivo"
                  />
                </Box>
                {notificationSettings.contractExpiry.enabled && (
                  <TextField
                    fullWidth
                    type="number"
                    label="Giorni prima della scadenza"
                    value={notificationSettings.contractExpiry.daysBefore}
                    onChange={(e) => handleSettingsChange('contractExpiry', 'daysBefore', parseInt(e.target.value))}
                    size="small"
                  />
                )}
              </Paper>
            </Grid>

            {/* Performance Alert */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                  <Typography variant="subtitle1">Alert Performance</Typography>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationSettings.performanceAlert.enabled}
                        onChange={(e) => handleSettingsChange('performanceAlert', 'enabled', e.target.checked)}
                      />
                    }
                    label="Attivo"
                  />
                </Box>
                {notificationSettings.performanceAlert.enabled && (
                  <TextField
                    fullWidth
                    type="number"
                    label="Soglia valutazione (1-5)"
                    value={notificationSettings.performanceAlert.ratingThreshold}
                    onChange={(e) => handleSettingsChange('performanceAlert', 'ratingThreshold', parseFloat(e.target.value))}
                    inputProps={{ min: 1, max: 5, step: 0.1 }}
                    size="small"
                  />
                )}
              </Paper>
            </Grid>

            {/* Pagamenti in Ritardo */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                  <Typography variant="subtitle1">Pagamenti in Ritardo</Typography>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationSettings.paymentOverdue.enabled}
                        onChange={(e) => handleSettingsChange('paymentOverdue', 'enabled', e.target.checked)}
                      />
                    }
                    label="Attivo"
                  />
                </Box>
                {notificationSettings.paymentOverdue.enabled && (
                  <TextField
                    fullWidth
                    type="number"
                    label="Giorni di ritardo"
                    value={notificationSettings.paymentOverdue.daysPast}
                    onChange={(e) => handleSettingsChange('paymentOverdue', 'daysPast', parseInt(e.target.value))}
                    size="small"
                  />
                )}
              </Paper>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingsOpen(false)}>Chiudi</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default NotificationSystem;