import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  FormControlLabel,
  Grid,
  Chip,
  Alert,
  AlertTitle,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip
} from '@mui/material';
import {
  Security as SecurityIcon,
  AdminPanelSettings as AdminIcon,
  Person as PersonIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  Block as BlockIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon
} from '@mui/icons-material';

// Definizione dei permessi del sistema
const SYSTEM_PERMISSIONS = {
  users: {
    name: 'Gestione Utenti',
    description: 'Controllo completo su utenti e profili',
    actions: {
      create: 'Creare nuovi utenti',
      read: 'Visualizzare utenti',
      update: 'Modificare utenti',
      delete: 'Eliminare utenti',
      manage_roles: 'Gestire ruoli utenti',
      view_profiles: 'Visualizzare profili dettagliati',
      edit_profiles: 'Modificare profili utenti'
    }
  },
  analytics: {
    name: 'Dashboard Analytics',
    description: 'Accesso alle statistiche e metriche del sistema',
    actions: {
      view_dashboard: 'Visualizzare dashboard analytics',
      export_data: 'Esportare dati analytics',
      view_reports: 'Visualizzare report dettagliati',
      manage_metrics: 'Gestire metriche personalizzate'
    }
  },
  badges: {
    name: 'Sistema Badge',
    description: 'Gestione badge e achievement',
    actions: {
      view_badges: 'Visualizzare badge utenti',
      create_badges: 'Creare nuovi badge',
      assign_badges: 'Assegnare badge manualmente',
      manage_criteria: 'Gestire criteri badge'
    }
  },
  system: {
    name: 'Amministrazione Sistema',
    description: 'Controlli di sistema e configurazione',
    actions: {
      manage_permissions: 'Gestire permessi',
      system_config: 'Configurazione sistema',
      audit_logs: 'Visualizzare log di audit',
      backup_restore: 'Backup e ripristino'
    }
  }
};

// Ruoli predefiniti con permessi
const DEFAULT_ROLES = {
  'Amministratore': {
    name: 'Amministratore',
    description: 'Accesso completo a tutte le funzionalità',
    permissions: {
      users: ['create', 'read', 'update', 'delete', 'manage_roles', 'view_profiles', 'edit_profiles'],
      analytics: ['view_dashboard', 'export_data', 'view_reports', 'manage_metrics'],
      badges: ['view_badges', 'create_badges', 'assign_badges', 'manage_criteria'],
      system: ['manage_permissions', 'system_config', 'audit_logs', 'backup_restore']
    }
  },
  'Operatore': {
    name: 'Operatore',
    description: 'Accesso limitato alle funzionalità operative',
    permissions: {
      users: ['read', 'view_profiles'],
      analytics: [],
      badges: ['view_badges'],
      system: []
    }
  },
  'Supervisore': {
    name: 'Supervisore',
    description: 'Accesso intermedio con alcune funzionalità amministrative',
    permissions: {
      users: ['read', 'update', 'view_profiles', 'edit_profiles'],
      analytics: ['view_dashboard', 'view_reports'],
      badges: ['view_badges', 'assign_badges'],
      system: ['audit_logs']
    }
  }
};

const AdminAccessControl = ({ currentUser, users = [], onPermissionChange }) => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [editDialog, setEditDialog] = useState(false);
  const [customPermissions, setCustomPermissions] = useState({});
  const [auditLogs, setAuditLogs] = useState([]);
  const [showAuditLogs, setShowAuditLogs] = useState(false);

  // Verifica se l'utente corrente è amministratore
  const isCurrentUserAdmin = currentUser?.ruolo === 'Amministratore';

  useEffect(() => {
    // Simula il caricamento dei log di audit
    const mockAuditLogs = [
      {
        id: 1,
        action: 'PERMISSION_CHANGED',
        user: 'admin@example.com',
        target: 'mario.rossi@example.com',
        details: 'Modificati permessi analytics',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 2,
        action: 'ROLE_ASSIGNED',
        user: 'admin@example.com',
        target: 'giulia.bianchi@example.com',
        details: 'Assegnato ruolo Supervisore',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 3,
        action: 'BADGE_ASSIGNED',
        user: 'admin@example.com',
        target: 'luca.verdi@example.com',
        details: 'Assegnato badge "Expert"',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
      }
    ];
    setAuditLogs(mockAuditLogs);
  }, []);

  // Funzione per verificare se un utente ha un permesso specifico
  const hasPermission = (userId, module, action) => {
    const user = users.find(u => u.id === userId);
    if (!user) return false;

    const rolePermissions = DEFAULT_ROLES[user.ruolo]?.permissions || {};
    const userCustomPermissions = customPermissions[userId] || {};
    
    const modulePermissions = {
      ...rolePermissions[module] || [],
      ...userCustomPermissions[module] || []
    };

    return modulePermissions.includes(action);
  };

  // Funzione per aggiornare i permessi personalizzati
  const updateCustomPermissions = (userId, module, action, granted) => {
    setCustomPermissions(prev => {
      const updated = { ...prev };
      if (!updated[userId]) updated[userId] = {};
      if (!updated[userId][module]) updated[userId][module] = [];
      
      if (granted) {
        if (!updated[userId][module].includes(action)) {
          updated[userId][module].push(action);
        }
      } else {
        updated[userId][module] = updated[userId][module].filter(a => a !== action);
      }
      
      return updated;
    });

    // Notifica il cambiamento
    if (onPermissionChange) {
      onPermissionChange(userId, module, action, granted);
    }

    // Aggiungi al log di audit
    const newLog = {
      id: auditLogs.length + 1,
      action: 'PERMISSION_CHANGED',
      user: currentUser?.email || 'Sistema',
      target: users.find(u => u.id === userId)?.email || 'Utente sconosciuto',
      details: `${granted ? 'Concesso' : 'Revocato'} permesso ${action} per ${module}`,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const getPermissionColor = (module, action, userId) => {
    const user = users.find(u => u.id === userId);
    if (!user) return 'default';

    const rolePermissions = DEFAULT_ROLES[user.ruolo]?.permissions[module] || [];
    const hasRolePermission = rolePermissions.includes(action);
    const hasCustomPermission = customPermissions[userId]?.[module]?.includes(action);

    if (hasRolePermission && hasCustomPermission) return 'primary';
    if (hasRolePermission) return 'success';
    if (hasCustomPermission) return 'warning';
    return 'default';
  };

  if (!isCurrentUserAdmin) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Alert severity="error">
          <AlertTitle>Accesso Negato</AlertTitle>
          Solo gli amministratori possono accedere ai controlli di accesso.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Controlli di Accesso Amministratore
      </Typography>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        <AlertTitle>Gestione Permessi</AlertTitle>
        Configura i permessi per utenti e ruoli. I permessi personalizzati si aggiungono a quelli del ruolo base.
      </Alert>

      {/* Panoramica Ruoli */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Ruoli del Sistema
          </Typography>
          <Grid container spacing={2}>
            {Object.entries(DEFAULT_ROLES).map(([roleKey, role]) => (
              <Grid item xs={12} md={4} key={roleKey}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom>
                      {role.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {role.description}
                    </Typography>
                    <Box>
                      {Object.entries(role.permissions).map(([module, actions]) => (
                        <Chip
                          key={module}
                          label={`${SYSTEM_PERMISSIONS[module]?.name}: ${actions.length}`}
                          size="small"
                          sx={{ mr: 1, mb: 1 }}
                          color={actions.length > 0 ? 'primary' : 'default'}
                        />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Gestione Permessi Utenti */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              Permessi Utenti
            </Typography>
            <Button
              variant="outlined"
              startIcon={<InfoIcon />}
              onClick={() => setShowAuditLogs(true)}
            >
              Log Audit
            </Button>
          </Box>
          
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Utente</TableCell>
                  <TableCell>Ruolo</TableCell>
                  <TableCell>Gestione Utenti</TableCell>
                  <TableCell>Analytics</TableCell>
                  <TableCell>Badge</TableCell>
                  <TableCell>Sistema</TableCell>
                  <TableCell>Azioni</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <PersonIcon sx={{ mr: 1 }} />
                        <Box>
                          <Typography variant="body2">
                            {user.nome} {user.cognome}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {user.email}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={user.ruolo} 
                        color={user.ruolo === 'Amministratore' ? 'error' : user.ruolo === 'Supervisore' ? 'warning' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    {Object.keys(SYSTEM_PERMISSIONS).map(module => {
                      const rolePermissions = DEFAULT_ROLES[user.ruolo]?.permissions[module] || [];
                      const customPerms = customPermissions[user.id]?.[module] || [];
                      const totalPermissions = [...new Set([...rolePermissions, ...customPerms])];
                      
                      return (
                        <TableCell key={module}>
                          <Tooltip title={`${totalPermissions.length} permessi attivi`}>
                            <Chip
                              label={totalPermissions.length}
                              size="small"
                              color={totalPermissions.length > 0 ? 'primary' : 'default'}
                            />
                          </Tooltip>
                        </TableCell>
                      );
                    })}
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSelectedUser(user);
                          setEditDialog(true);
                        }}
                      >
                        <EditIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Dialog Modifica Permessi */}
      <Dialog
        open={editDialog}
        onClose={() => setEditDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Modifica Permessi - {selectedUser?.nome} {selectedUser?.cognome}
        </DialogTitle>
        <DialogContent>
          {selectedUser && (
            <Box>
              <Alert severity="info" sx={{ mb: 2 }}>
                Ruolo attuale: <strong>{selectedUser.ruolo}</strong>. 
                I permessi personalizzati si aggiungono a quelli del ruolo base.
              </Alert>
              
              {Object.entries(SYSTEM_PERMISSIONS).map(([module, moduleInfo]) => (
                <Card key={module} sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {moduleInfo.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {moduleInfo.description}
                    </Typography>
                    
                    <Grid container spacing={1}>
                      {Object.entries(moduleInfo.actions).map(([action, description]) => {
                        const rolePermissions = DEFAULT_ROLES[selectedUser.ruolo]?.permissions[module] || [];
                        const hasRolePermission = rolePermissions.includes(action);
                        const hasCustomPermission = customPermissions[selectedUser.id]?.[module]?.includes(action);
                        
                        return (
                          <Grid item xs={12} sm={6} key={action}>
                            <FormControlLabel
                              control={
                                <Switch
                                  checked={hasRolePermission || hasCustomPermission}
                                  onChange={(e) => updateCustomPermissions(
                                    selectedUser.id, 
                                    module, 
                                    action, 
                                    e.target.checked
                                  )}
                                  disabled={hasRolePermission}
                                />
                              }
                              label={
                                <Box>
                                  <Typography variant="body2">
                                    {description}
                                  </Typography>
                                  {hasRolePermission && (
                                    <Chip label="Da ruolo" size="small" color="success" />
                                  )}
                                  {hasCustomPermission && !hasRolePermission && (
                                    <Chip label="Personalizzato" size="small" color="warning" />
                                  )}
                                </Box>
                              }
                            />
                          </Grid>
                        );
                      })}
                    </Grid>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Chiudi</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Log Audit */}
      <Dialog
        open={showAuditLogs}
        onClose={() => setShowAuditLogs(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>Log di Audit - Controlli di Accesso</DialogTitle>
        <DialogContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Data/Ora</TableCell>
                  <TableCell>Azione</TableCell>
                  <TableCell>Utente</TableCell>
                  <TableCell>Target</TableCell>
                  <TableCell>Dettagli</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {auditLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      {new Date(log.timestamp).toLocaleString('it-IT')}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={log.action} 
                        size="small"
                        color={log.action.includes('PERMISSION') ? 'primary' : 'default'}
                      />
                    </TableCell>
                    <TableCell>{log.user}</TableCell>
                    <TableCell>{log.target}</TableCell>
                    <TableCell>{log.details}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAuditLogs(false)}>Chiudi</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminAccessControl;
export { SYSTEM_PERMISSIONS, DEFAULT_ROLES };