import React, { useState, useEffect } from 'react';
import BadgeSystem from '../components/BadgeSystem';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import AdminAccessControl from '../components/AdminAccessControl';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Avatar,
  Menu,
  ListItemIcon,
  ListItemText,
  InputAdornment,
  Badge,
  Drawer,
  List,
  ListItem,
  Divider,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CardMedia,
  CardActions,
  Tooltip,
  Collapse,
  Rating,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  StepContent
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  MoreVert as MoreVertIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
  Work as WorkIcon,
  Group as GroupIcon,
  PersonOff as PersonOffIcon,
  TrendingUp as TrendingUpIcon,
  Security as SecurityIcon,
  FilterList as FilterListIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  FileDownload as FileDownloadIcon,
  FileUpload as FileUploadIcon,
  GetApp as GetAppIcon,
  Notifications as NotificationsIcon,
  Message as MessageIcon,
  Send as SendIcon,
  Close as CloseIcon,
  NotificationsActive as NotificationsActiveIcon,
  History as HistoryIcon,
  Timeline as TimelineIcon,
  Assessment as ActivityIcon,
  AccessTime as AccessTimeIcon,
  PhotoCamera as PhotoCameraIcon,
  AccountCircle as AccountCircleIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationOnIcon,
  Business as BusinessIcon,
  School as SchoolIcon,
  Work as WorkHistoryIcon,
  Badge as BadgeIcon,
  ExpandMore as ExpandMoreProfileIcon,
  ExpandLess as ExpandLessProfileIcon,
  Assignment as AssignmentIcon,
  EmojiEvents as EmojiEventsIcon
} from '@mui/icons-material';
import {
  DataGrid,
  GridToolbarContainer,
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarColumnsButton,
} from '@mui/x-data-grid';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import ProtectedRoute from '../components/ProtectedRoute';

const Users = () => {
  const { hasPermission, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [lastAccessFilter, setLastAccessFilter] = useState('all');
  const [permissionFilter, setPermissionFilter] = useState('all');
  const [customDateFrom, setCustomDateFrom] = useState('');
  const [customDateTo, setCustomDateTo] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [dialogMode, setDialogMode] = useState('view'); // 'view', 'edit', 'add'
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [exportMenuAnchor, setExportMenuAnchor] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [messageDialog, setMessageDialog] = useState(false);
  const [messageRecipient, setMessageRecipient] = useState(null);
  const [messageContent, setMessageContent] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [messageSubject, setMessageSubject] = useState('');
  const [activityLogs, setActivityLogs] = useState([]);
  const [showActivityLogs, setShowActivityLogs] = useState(false);
  const [selectedUserForLogs, setSelectedUserForLogs] = useState(null);
  const [logTabValue, setLogTabValue] = useState(0);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [selectedUserProfile, setSelectedUserProfile] = useState(null);
  const [expandedProfile, setExpandedProfile] = useState(false);
  const [avatarUploadDialog, setAvatarUploadDialog] = useState(false);
  const [selectedAvatarUser, setSelectedAvatarUser] = useState(null);
  
  // Stati per il sistema di badge
  const [badgeNotifications, setBadgeNotifications] = useState([]);
  const [showBadgeNotification, setShowBadgeNotification] = useState(false);
  const [currentBadgeNotification, setCurrentBadgeNotification] = useState(null);
  
  // Stato per la dashboard analytics
  const [showAnalytics, setShowAnalytics] = useState(false);
  
  // Stato per i controlli di accesso
  const [showAccessControl, setShowAccessControl] = useState(false);

  // Statistiche utenti
  const [userStats, setUserStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    administrators: 0,
    operators: 0,
    recentRegistrations: 0
  });

  // Dati mock per le notifiche
  const mockNotifications = [
    {
      id: 1,
      type: 'message',
      title: 'Nuovo messaggio da Mario Rossi',
      content: 'Ti ha inviato un messaggio riguardo al progetto.',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      read: false,
      sender: { id: 1, nome: 'Mario', cognome: 'Rossi' }
    },
    {
      id: 2,
      type: 'system',
      title: 'Nuovo utente registrato',
      content: 'Un nuovo operatore si è registrato nel sistema.',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      read: false
    },
    {
      id: 3,
      type: 'message',
      title: 'Messaggio da Giulia Bianchi',
      content: 'Richiesta di supporto per l\'accesso al sistema.',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      read: true,
      sender: { id: 3, nome: 'Giulia', cognome: 'Bianchi' }
    }
  ];

  // Dati mock per i profili utente dettagliati
  const [mockUserProfiles, setMockUserProfiles] = useState({
    1: {
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      bio: 'Amministratore di sistema con oltre 10 anni di esperienza nella gestione di infrastrutture televisive.',
      telefono: '+39 123 456 7890',
      indirizzo: 'Via Roma 123, Milano, Italia',
      azienda: 'Emittente TV Nazionale',
      posizione: 'Amministratore di Sistema',
      dipartimento: 'IT & Tecnologia',
      tipoContratto: 'Assunto',
      dataAssunzione: '2014-01-15',
      competenze: ['Gestione Server', 'Sicurezza IT', 'Broadcasting', 'Leadership'],
      progetti: ['Migrazione Cloud 2023', 'Upgrade Sistema Broadcasting', 'Implementazione Sicurezza'],
      certificazioni: ['CISSP', 'AWS Solutions Architect', 'Cisco CCNA'],
      rating: 4.8,
      completamentoProfile: 95
    },
    2: {
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
      bio: 'Operatrice studio con specializzazione in regia e produzione televisiva.',
      telefono: '+39 123 456 7891',
      indirizzo: 'Via Milano 45, Roma, Italia',
      azienda: 'Emittente TV Nazionale',
      posizione: 'Operatrice Studio',
      dipartimento: 'Produzione',
      tipoContratto: 'Assunto',
      dataAssunzione: '2023-02-20',
      competenze: ['Regia TV', 'Montaggio Video', 'Audio Mixing', 'Live Streaming'],
      progetti: ['Telegiornale Serale', 'Programmi Mattutini', 'Eventi Speciali'],
      certificazioni: ['Avid Media Composer', 'Adobe Premiere Pro'],
      rating: 4.6,
      completamentoProfile: 88
    },
    3: {
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      bio: 'Operatore mobile specializzato in riprese esterne e reportage.',
      telefono: '+39 123 456 7892',
      indirizzo: 'Via Torino 67, Napoli, Italia',
      azienda: 'Emittente TV Nazionale',
      posizione: 'Operatore Mobile',
      dipartimento: 'Produzione Esterna',
      tipoContratto: 'Freelance',
      dataInizioCollaborazione: '2023-03-10',
      competenze: ['Riprese Esterne', 'Editing Mobile', 'Streaming Live', 'Drone Operation'],
      progetti: ['Copertura Eventi Sportivi', 'Reportage Giornalistici', 'Dirette Esterne'],
      certificazioni: ['Patentino Drone', 'Sony Camera Specialist'],
      rating: 4.7,
      completamentoProfile: 82
    },
    4: {
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
      bio: 'Operatrice con esperienza in post-produzione e grafica televisiva.',
      telefono: '+39 123 456 7893',
      indirizzo: 'Via Venezia 89, Firenze, Italia',
      azienda: 'Emittente TV Nazionale',
      posizione: 'Operatrice Post-Produzione',
      dipartimento: 'Post-Produzione',
      tipoContratto: 'Freelance',
      dataInizioCollaborazione: '2023-04-05',
      competenze: ['After Effects', 'Motion Graphics', 'Color Grading', '3D Animation'],
      progetti: ['Sigle Programmi', 'Effetti Speciali', 'Grafica Telegiornale'],
      certificazioni: ['Adobe Certified Expert', 'DaVinci Resolve Certified'],
      rating: 4.9,
      completamentoProfile: 91
    }
  });

  // Dati mock per i log delle attività
  const mockActivityLogs = {
    1: [
      {
        id: 1,
        type: 'login',
        action: 'Accesso al sistema',
        timestamp: new Date(Date.now() - 10 * 60 * 1000),
        ip: '192.168.1.100',
        device: 'Chrome - Windows 10',
        details: 'Accesso riuscito'
      },
      {
        id: 2,
        type: 'transaction',
        action: 'Creazione transazione T789',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        ip: '192.168.1.100',
        device: 'Chrome - Windows 10',
        details: 'Transazione per equipaggiamento E123'
      },
      {
        id: 3,
        type: 'profile',
        action: 'Modifica profilo utente',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        ip: '192.168.1.100',
        device: 'Chrome - Windows 10',
        details: 'Aggiornamento numero di telefono'
      },
      {
        id: 4,
        type: 'logout',
        action: 'Disconnessione dal sistema',
        timestamp: new Date(Date.now() - 25 * 60 * 60 * 1000),
        ip: '192.168.1.100',
        device: 'Chrome - Windows 10',
        details: 'Disconnessione normale'
      }
    ],
    2: [
      {
        id: 5,
        type: 'login',
        action: 'Accesso al sistema',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        ip: '192.168.1.101',
        device: 'Firefox - macOS',
        details: 'Accesso riuscito'
      },
      {
        id: 6,
        type: 'equipment',
        action: 'Visualizzazione equipaggiamento E456',
        timestamp: new Date(Date.now() - 45 * 60 * 1000),
        ip: '192.168.1.101',
        device: 'Firefox - macOS',
        details: 'Consultazione dettagli equipaggiamento'
      },
      {
        id: 7,
        type: 'report',
        action: 'Generazione report mensile',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
        ip: '192.168.1.101',
        device: 'Firefox - macOS',
        details: 'Report per il mese di gennaio 2024'
      }
    ]
  };

  // Dati utenti simulati per gli utenti
  const mockUsers = [
    {
      id: 1,
      username: 'admin',
      nome: 'Mario',
      cognome: 'Rossi',
      email: 'mario.rossi@emittente.tv',
      telefono: '+39 123 456 7890',
      ruolo: 'amministratore',
      attivo: true,
      dataCreazione: '2023-01-15',
      ultimoAccesso: '2024-01-22',
      note: 'Amministratore principale del sistema',
      tipoContratto: 'Assunto'
    },
    {
      id: 2,
      username: 'operatore1',
      nome: 'Giulia',
      cognome: 'Bianchi',
      email: 'giulia.bianchi@emittente.tv',
      telefono: '+39 123 456 7891',
      ruolo: 'operatore',
      attivo: true,
      dataCreazione: '2023-02-20',
      ultimoAccesso: '2024-01-21',
      note: 'Operatore studio principale',
      tipoContratto: 'Assunto'
    },
    {
      id: 3,
      username: 'operatore2',
      nome: 'Luca',
      cognome: 'Verdi',
      email: 'luca.verdi@emittente.tv',
      telefono: '+39 123 456 7892',
      ruolo: 'operatore',
      attivo: true,
      dataCreazione: '2023-03-10',
      ultimoAccesso: '2024-01-20',
      note: 'Operatore mobile e esterni',
      tipoContratto: 'Freelance'
    },
    {
      id: 4,
      username: 'operatore3',
      nome: 'Anna',
      cognome: 'Neri',
      email: 'anna.neri@emittente.tv',
      telefono: '+39 123 456 7893',
      ruolo: 'operatore',
      attivo: false,
      dataCreazione: '2023-04-05',
      ultimoAccesso: '2023-12-15',
      note: 'Account temporaneamente disattivato',
      tipoContratto: 'Freelance'
    },
    {
      id: 5,
      username: 'supervisor',
      nome: 'Roberto',
      cognome: 'Blu',
      email: 'roberto.blu@emittente.tv',
      telefono: '+39 123 456 7894',
      ruolo: 'amministratore',
      attivo: true,
      dataCreazione: '2023-01-20',
      ultimoAccesso: '2024-01-19',
      note: 'Supervisore tecnico',
      tipoContratto: 'Assunto'
    }
  ];

  // Funzione per calcolare le statistiche
  const calculateUserStats = (usersList) => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const stats = {
      totalUsers: usersList.length,
      activeUsers: usersList.filter(user => user.attivo).length,
      inactiveUsers: usersList.filter(user => !user.attivo).length,
      administrators: usersList.filter(user => user.ruolo === 'amministratore').length,
      operators: usersList.filter(user => user.ruolo === 'operatore').length,
      recentRegistrations: usersList.filter(user => {
        const registrationDate = new Date(user.dataCreazione || '2024-01-01');
        return registrationDate >= thirtyDaysAgo;
      }).length
    };
    
    setUserStats(stats);
  };

  useEffect(() => {
    // Simulazione caricamento dati
    const loadUsers = () => {
      setTimeout(() => {
        setUsers(mockUsers);
        setFilteredUsers(mockUsers);
        calculateUserStats(mockUsers);
        setNotifications(mockNotifications);
        setLoading(false);
      }, 1000);
    };

    loadUsers();
  }, []);

  // Funzione per applicare i filtri avanzati
  const applyAdvancedFilters = (usersList) => {
    let filtered = usersList;

    // Filtro per termine di ricerca
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.cognome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtro per ruolo
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.ruolo === roleFilter);
    }

    // Filtro per stato
    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => 
        statusFilter === 'active' ? user.attivo : !user.attivo
      );
    }

    // Filtro per data di creazione
    if (dateFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter(user => {
        const userDate = new Date(user.dataCreazione || '2024-01-01');
        switch (dateFilter) {
          case 'today':
            return userDate.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return userDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return userDate >= monthAgo;
          case 'custom':
            if (customDateFrom && customDateTo) {
              const fromDate = new Date(customDateFrom);
              const toDate = new Date(customDateTo);
              return userDate >= fromDate && userDate <= toDate;
            }
            return true;
          default:
            return true;
        }
      });
    }

    // Filtro per ultimo accesso
    if (lastAccessFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter(user => {
        const lastAccess = new Date(user.ultimoAccesso || '2024-01-01');
        switch (lastAccessFilter) {
          case 'today':
            return lastAccess.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return lastAccess >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return lastAccess >= monthAgo;
          case 'never':
            return !user.ultimoAccesso || user.ultimoAccesso === 'Mai';
          default:
            return true;
        }
      });
    }

    // Filtro per permessi
    if (permissionFilter !== 'all') {
      filtered = filtered.filter(user => {
        switch (permissionFilter) {
          case 'full_access':
            return user.ruolo === 'amministratore';
          case 'limited_access':
            return user.ruolo === 'operatore';
          case 'read_only':
            return user.ruolo === 'visualizzatore';
          default:
            return true;
        }
      });
    }

    return filtered;
  };

  useEffect(() => {
    const filtered = applyAdvancedFilters(users);
    setFilteredUsers(filtered);
    // Ricalcola le statistiche quando cambiano i filtri
    calculateUserStats(filtered);
  }, [users, searchTerm, roleFilter, statusFilter, dateFilter, lastAccessFilter, permissionFilter, customDateFrom, customDateTo]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setRoleFilter('all');
    setStatusFilter('all');
    setDateFilter('all');
    setLastAccessFilter('all');
    setPermissionFilter('all');
    setCustomDateFrom('');
    setCustomDateTo('');
    setShowAdvancedFilters(false);
  };

  // Funzioni per l'esportazione
  const convertToCSV = (data) => {
    const headers = ['Nome', 'Cognome', 'Username', 'Email', 'Telefono', 'Ruolo', 'Stato', 'Data Creazione', 'Ultimo Accesso'];
    const csvContent = [
      headers.join(','),
      ...data.map(user => [
        user.nome,
        user.cognome,
        user.username,
        user.email,
        user.telefono || '',
        user.ruolo,
        user.attivo ? 'Attivo' : 'Inattivo',
        user.dataCreazione || '',
        user.ultimoAccesso || 'Mai'
      ].join(','))
    ].join('\n');
    return csvContent;
  };

  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const exportToCSV = () => {
    const csvContent = convertToCSV(filteredUsers);
    const filename = `utenti_${new Date().toISOString().split('T')[0]}.csv`;
    downloadFile(csvContent, filename, 'text/csv;charset=utf-8;');
    setExportMenuAnchor(null);
    toast.success('Esportazione CSV completata!');
  };

  const exportToExcel = () => {
    // Simulazione esportazione Excel (in un'app reale useresti una libreria come xlsx)
    // Per ora esportiamo come CSV con estensione .xlsx
    const csvContent = convertToCSV(filteredUsers);
    const filename = `utenti_${new Date().toISOString().split('T')[0]}.xlsx`;
    downloadFile(csvContent, filename, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    setExportMenuAnchor(null);
    toast.success('Esportazione Excel completata!');
  };

  const handleImportUsers = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const lines = content.split('\n');
        const headers = lines[0].split(',');
        
        if (headers.length < 4) {
          toast.error('Formato file non valido. Assicurati che contenga almeno Nome, Cognome, Username, Email.');
          return;
        }

        const importedUsers = [];
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',');
          if (values.length >= 4 && values[0].trim()) {
            const newUser = {
              id: Date.now() + i,
              nome: values[0]?.trim() || '',
              cognome: values[1]?.trim() || '',
              username: values[2]?.trim() || '',
              email: values[3]?.trim() || '',
              telefono: values[4]?.trim() || '',
              ruolo: values[5]?.trim() || 'operatore',
              attivo: values[6]?.trim().toLowerCase() !== 'inattivo',
              dataCreazione: values[7]?.trim() || new Date().toISOString().split('T')[0],
              ultimoAccesso: values[8]?.trim() || 'Mai'
            };
            importedUsers.push(newUser);
          }
        }

        if (importedUsers.length > 0) {
          setUsers(prevUsers => [...prevUsers, ...importedUsers]);
          toast.success(`${importedUsers.length} utenti importati con successo!`);
        } else {
          toast.warning('Nessun utente valido trovato nel file.');
        }
      } catch (error) {
        toast.error('Errore durante l\'importazione del file.');
      }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  // Funzioni per il sistema di notifiche
  const handleSendMessage = () => {
    if (!messageRecipient || !messageContent.trim()) {
      toast.error('Seleziona un destinatario e inserisci un messaggio.');
      return;
    }

    // In un'app reale, il messaggio sarebbe inviato al server
    toast.success(`Messaggio inviato a ${messageRecipient.nome} ${messageRecipient.cognome}!`);
    
    setMessageDialog(false);
    setMessageContent('');
    setMessageSubject('');
    setMessageRecipient(null);
  };

  const handleMarkAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, read: true }
          : notif
      )
    );
  };

  const handleDeleteNotification = (notificationId) => {
    setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInHours = Math.floor((now - time) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Ora';
    if (diffInHours < 24) return `${diffInHours}h fa`;
    return `${Math.floor(diffInHours / 24)}g fa`;
  };

  // Funzioni per i log delle attività
  const handleViewActivityLogs = (user) => {
    setSelectedUserForLogs(user);
    setActivityLogs(mockActivityLogs[user.id] || []);
    setShowActivityLogs(true);
    handleMenuClose();
  };

  const handleCloseActivityLogs = () => {
    setShowActivityLogs(false);
    setSelectedUserForLogs(null);
    setActivityLogs([]);
    setLogTabValue(0);
  };

  // Funzioni per i profili utente
  const handleViewProfile = (user) => {
    setSelectedUserProfile(user);
    setShowUserProfile(true);
    handleMenuClose();
  };

  const handleCloseProfile = () => {
    setShowUserProfile(false);
    setSelectedUserProfile(null);
    setExpandedProfile(false);
  };

  const handleAvatarUpload = (user) => {
    setSelectedAvatarUser(user);
    setAvatarUploadDialog(true);
    handleMenuClose();
  };

  const handleCloseAvatarUpload = () => {
    setAvatarUploadDialog(false);
    setSelectedAvatarUser(null);
  };

  const handleSaveAvatar = (newAvatarUrl) => {
    if (selectedAvatarUser) {
      // Qui si aggiornerebbe l'avatar nel database
      toast.success(`Avatar aggiornato per ${selectedAvatarUser.nome} ${selectedAvatarUser.cognome}`);
      handleCloseAvatarUpload();
    }
  };

  // Funzioni helper per gestire competenze, progetti e certificazioni
  const handleAddSkill = (value, field) => {
    if (value.trim() && !selectedUser[field].includes(value.trim())) {
      setSelectedUser(prev => ({
        ...prev,
        [field]: [...prev[field], value.trim()]
      }));
    }
  };

  const handleRemoveSkill = (index, field) => {
    setSelectedUser(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  // Funzione per calcolare automaticamente il completamento del profilo
  const calculateProfileCompletion = (user, profile) => {
    const fields = [
      { key: 'nome', weight: 10 },
      { key: 'cognome', weight: 10 },
      { key: 'email', weight: 10 },
      { key: 'telefono', weight: 8, source: 'profile' },
      { key: 'indirizzo', weight: 8, source: 'profile' },
      { key: 'bio', weight: 10, source: 'profile' },
      { key: 'azienda', weight: 8, source: 'profile' },
      { key: 'posizione', weight: 8, source: 'profile' },
      { key: 'dipartimento', weight: 6, source: 'profile' },
      { key: 'tipoContratto', weight: 6, source: 'profile' },
      { key: 'competenze', weight: 8, source: 'profile', isArray: true },
      { key: 'progetti', weight: 6, source: 'profile', isArray: true },
      { key: 'certificazioni', weight: 6, source: 'profile', isArray: true },
      { key: 'avatar', weight: 6, source: 'profile' }
    ];

    let completedWeight = 0;
    let totalWeight = 0;

    fields.forEach(field => {
      totalWeight += field.weight;
      const source = field.source === 'profile' ? profile : user;
      
      if (source && source[field.key]) {
        if (field.isArray) {
          if (Array.isArray(source[field.key]) && source[field.key].length > 0) {
            completedWeight += field.weight;
          }
        } else {
          if (typeof source[field.key] === 'string' && source[field.key].trim() !== '') {
            completedWeight += field.weight;
          } else if (typeof source[field.key] !== 'string' && source[field.key]) {
            completedWeight += field.weight;
          }
        }
      }
    });

    return Math.round((completedWeight / totalWeight) * 100);
  };

  // Funzione per gestire i nuovi badge guadagnati
  const handleBadgeEarned = (badge) => {
    // Aggiungi notifica toast
    toast.success(`🎉 Nuovo badge guadagnato: ${badge.name}!`, {
      duration: 5000,
      position: 'top-center'
    });
    
    // Aggiungi alla lista delle notifiche badge
    setBadgeNotifications(prev => [...prev, {
      id: Date.now(),
      badge,
      timestamp: new Date().toISOString(),
      read: false
    }]);
    
    // Mostra notifica badge
    setCurrentBadgeNotification(badge);
    setShowBadgeNotification(true);
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'login':
        return <AccessTimeIcon color="success" />;
      case 'logout':
        return <AccessTimeIcon color="action" />;
      case 'transaction':
        return <TimelineIcon color="primary" />;
      case 'equipment':
        return <ActivityIcon color="info" />;
      case 'profile':
        return <EditIcon color="warning" />;
      case 'report':
        return <HistoryIcon color="secondary" />;
      default:
        return <HistoryIcon />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'login':
        return 'success.light';
      case 'logout':
        return 'grey.300';
      case 'transaction':
        return 'primary.light';
      case 'equipment':
        return 'info.light';
      case 'profile':
        return 'warning.light';
      case 'report':
        return 'secondary.light';
      default:
        return 'grey.200';
    }
  };

  const filterLogsByType = (logs, type) => {
    if (type === 'all') return logs;
    return logs.filter(log => log.type === type);
  };

  const getFilteredLogs = () => {
    const typeFilters = ['all', 'login', 'logout', 'transaction', 'equipment', 'profile', 'report'];
    const currentType = typeFilters[logTabValue] || 'all';
    return filterLogsByType(activityLogs, currentType);
  };

  const getRoleColor = (role) => {
    return role === 'amministratore' ? 'primary' : 'secondary';
  };

  const getRoleLabel = (role) => {
    return role === 'amministratore' ? 'Amministratore' : 'Operatore';
  };

  const getRoleIcon = (role) => {
    return role === 'amministratore' ? <AdminIcon /> : <WorkIcon />;
  };

  const handleMenuClick = (event, item) => {
    setAnchorEl(event.currentTarget);
    setSelectedItem(item);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedItem(null);
  };

  const handleView = (user) => {
    setSelectedUser(user);
    setDialogMode('view');
    setOpenDialog(true);
    handleMenuClose();
  };

  const handleEdit = (user) => {
    // Popola i dati del form con i dati del profilo esteso
    const userProfile = mockUserProfiles[user.id] || {};
    const userWithProfile = {
      ...user,
      azienda: userProfile.azienda || '',
      posizione: userProfile.posizione || '',
      dipartimento: userProfile.dipartimento || '',
      tipoContratto: userProfile.tipoContratto || 'Assunto',
      indirizzo: userProfile.indirizzo || '',
      bio: userProfile.bio || '',
      telefono: userProfile.telefono || user.telefono,
      competenze: userProfile.competenze || [],
      progetti: userProfile.progetti || [],
      certificazioni: userProfile.certificazioni || [],
      rating: userProfile.rating || 0,
      completamentoProfile: userProfile.completamentoProfile || 0
    };
    
    setSelectedUser(userWithProfile);
    setDialogMode('edit');
    setOpenDialog(true);
    handleMenuClose();
    // Chiudi il dialog del profilo se aperto
    if (showUserProfile) {
      handleCloseProfile();
    }
  };



  const handleDelete = (user) => {
    if (user.id === currentUser.id) {
      toast.error('Non puoi eliminare il tuo stesso account');
      return;
    }
    
    if (window.confirm(`Sei sicuro di voler eliminare l'utente ${user.nome} ${user.cognome}?`)) {
      setUsers(prev => prev.filter(u => u.id !== user.id));
      toast.success('Utente eliminato con successo');
    }
    handleMenuClose();
  };

  const validateForm = () => {
    const errors = {};
    
    if (!selectedUser?.nome?.trim()) errors.nome = 'Nome richiesto';
    if (!selectedUser?.cognome?.trim()) errors.cognome = 'Cognome richiesto';
    if (!selectedUser?.username?.trim()) {
      errors.username = 'Username richiesto';
    } else if (selectedUser.username.length < 3) {
      errors.username = 'Username deve essere di almeno 3 caratteri';
    } else if (dialogMode === 'add' && users.some(u => u.username === selectedUser.username)) {
      errors.username = 'Username già esistente';
    }
    if (!selectedUser?.email?.trim()) {
      errors.email = 'Email richiesta';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(selectedUser.email)) {
      errors.email = 'Email non valida';
    } else if (dialogMode === 'add' && users.some(u => u.email === selectedUser.email)) {
      errors.email = 'Email già esistente';
    }
    if (!selectedUser?.telefono?.trim()) errors.telefono = 'Telefono richiesto';
    
    if (dialogMode === 'add') {
      if (!selectedUser?.posizione?.trim()) errors.posizione = 'Posizione richiesta';
      if (!selectedUser?.dipartimento?.trim()) errors.dipartimento = 'Dipartimento richiesto';
      if (!selectedUser?.password) {
        errors.password = 'Password richiesta';
      } else if (selectedUser.password.length < 6) {
        errors.password = 'Password deve essere di almeno 6 caratteri';
      }
      if (selectedUser?.password !== selectedUser?.confirmPassword) {
        errors.confirmPassword = 'Le password non coincidono';
      }
    }
    
    // Validazioni per la modalità di modifica
    if (dialogMode === 'edit') {
      // Verifica che l'email non sia già utilizzata da un altro utente
      if (users.some(u => u.id !== selectedUser.id && u.email === selectedUser.email)) {
        errors.email = 'Email già utilizzata da un altro utente';
      }
      // Verifica che l'username non sia già utilizzato da un altro utente
      if (users.some(u => u.id !== selectedUser.id && u.username === selectedUser.username)) {
        errors.username = 'Username già utilizzato da un altro utente';
      }
      // Validazione telefono formato italiano
      if (selectedUser?.telefono && !/^[+]?[0-9\s\-\(\)]{8,15}$/.test(selectedUser.telefono)) {
        errors.telefono = 'Formato telefono non valido';
      }
      
      // Validazione competenze, progetti e certificazioni
      if (selectedUser?.competenze && selectedUser.competenze.length > 20) {
        errors.competenze = 'Massimo 20 competenze consentite';
      }
      if (selectedUser?.progetti && selectedUser.progetti.length > 15) {
        errors.progetti = 'Massimo 15 progetti consentiti';
      }
      if (selectedUser?.certificazioni && selectedUser.certificazioni.length > 10) {
        errors.certificazioni = 'Massimo 10 certificazioni consentite';
      }
      
      // Validazione lunghezza singoli elementi
      if (selectedUser?.competenze?.some(comp => comp.length > 50)) {
        errors.competenze = 'Ogni competenza deve essere massimo 50 caratteri';
      }
      if (selectedUser?.progetti?.some(prog => prog.length > 100)) {
        errors.progetti = 'Ogni progetto deve essere massimo 100 caratteri';
      }
      if (selectedUser?.certificazioni?.some(cert => cert.length > 80)) {
        errors.certificazioni = 'Ogni certificazione deve essere massimo 80 caratteri';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;
    
    // Conferma per le modifiche
    if (dialogMode === 'edit') {
      if (!window.confirm(`Sei sicuro di voler salvare le modifiche per ${selectedUser.nome} ${selectedUser.cognome}?`)) {
        return;
      }
    }
    
    if (dialogMode === 'add') {
      const newUser = {
        ...selectedUser,
        id: users.length + 1,
        dataCreazione: new Date().toISOString().split('T')[0],
        ultimoAccesso: 'Mai'
      };
      // Rimuovi password dal salvataggio (in un'app reale andrebbe hashata)
      delete newUser.password;
      delete newUser.confirmPassword;
      
      setUsers([...users, newUser]);
      toast.success('Utente registrato con successo!');
    } else if (dialogMode === 'edit') {
      try {
        // Aggiorna i dati base dell'utente
        setUsers(users.map(user => 
          user.id === selectedUser.id ? selectedUser : user
        ));
        
        // Aggiorna anche i dati del profilo esteso
        const updatedProfile = {
          ...mockUserProfiles[selectedUser.id],
          azienda: selectedUser.azienda,
          posizione: selectedUser.posizione,
          dipartimento: selectedUser.dipartimento,
          tipoContratto: selectedUser.tipoContratto,
          indirizzo: selectedUser.indirizzo,
          bio: selectedUser.bio,
          telefono: selectedUser.telefono,
          competenze: selectedUser.competenze || [],
          progetti: selectedUser.progetti || [],
          certificazioni: selectedUser.certificazioni || [],
          rating: selectedUser.rating || 0
        };
        
        // Calcola automaticamente il completamento del profilo
        updatedProfile.completamentoProfile = calculateProfileCompletion(selectedUser, updatedProfile);
        
        // In un'app reale, questo andrebbe salvato nel database
        setMockUserProfiles(prev => ({
          ...prev,
          [selectedUser.id]: updatedProfile
        }));
        
        toast.success('Utente modificato con successo!');
      } catch (error) {
        console.error('Errore durante il salvataggio:', error);
        toast.error('Errore durante il salvataggio delle modifiche. Riprova.');
        return;
      }
    }
    setOpenDialog(false);
  };

  const columns = [
    {
      field: 'avatar',
      headerName: '',
      width: 60,
      sortable: false,
      renderCell: (params) => {
        const userProfile = mockUserProfiles[params.row.id];
        return (
          <Tooltip title="Clicca per cambiare avatar">
            <Avatar 
              src={userProfile?.avatar}
              sx={{ 
                bgcolor: getRoleColor(params.row.ruolo) + '.main',
                cursor: 'pointer',
                '&:hover': { opacity: 0.8 }
              }}
              onClick={() => handleAvatarUpload(params.row)}
            >
              {!userProfile?.avatar && `${params.row.nome.charAt(0)}${params.row.cognome.charAt(0)}`}
            </Avatar>
          </Tooltip>
        );
      }
    },
    {
      field: 'nomeCompleto',
      headerName: 'Nome Completo',
      width: 200,
      renderCell: (params) => (
        <Box>
          <Typography variant="body2" fontWeight={600}>
            {params.row.nome} {params.row.cognome}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            @{params.row.username}
          </Typography>
        </Box>
      )
    },
    {
      field: 'email',
      headerName: 'Email',
      width: 250
    },
    {
      field: 'telefono',
      headerName: 'Telefono',
      width: 150
    },
    {
      field: 'ruolo',
      headerName: 'Ruolo',
      width: 150,
      renderCell: (params) => (
        <Chip
          icon={getRoleIcon(params.value)}
          label={getRoleLabel(params.value)}
          color={getRoleColor(params.value)}
          size="small"
        />
      )
    },
    {
      field: 'attivo',
      headerName: 'Stato',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value ? 'Attivo' : 'Inattivo'}
          color={params.value ? 'success' : 'error'}
          size="small"
        />
      )
    },
    {
      field: 'ultimoAccesso',
      headerName: 'Ultimo Accesso',
      width: 150,
      renderCell: (params) => (
        <Typography variant="body2">
          {new Date(params.value).toLocaleDateString('it-IT')}
        </Typography>
      )
    },
    {
      field: 'actions',
      headerName: 'Azioni',
      width: 80,
      sortable: false,
      renderCell: (params) => (
        <IconButton
          size="small"
          onClick={(e) => handleMenuClick(e, params.row)}
        >
          <MoreVertIcon />
        </IconButton>
      )
    }
  ];

  return (
    <ProtectedRoute requiredPermission="view_users">
      <Box 
        className="fade-in"
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
          backgroundAttachment: 'fixed',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.15) 0%, transparent 50%)',
            backdropFilter: 'blur(3px)',
            pointerEvents: 'none',
            zIndex: 0
          },
          '& > *': {
            position: 'relative',
            zIndex: 1
          }
        }}
      >
        {/* Header moderno */}
        <Box 
          sx={{
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.15) 100%)',
            backdropFilter: 'blur(20px)',
            borderRadius: 4,
            border: '1px solid rgba(255, 255, 255, 0.2)',
            p: 4,
            mb: 3,
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(45deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
              pointerEvents: 'none'
            }
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box 
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '50%',
                    p: 2,
                    mr: 3,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: 'pulse 2s infinite'
                  }}
                >
                  <GroupIcon sx={{ fontSize: 32, color: 'white' }} />
                </Box>
                <Box>
                  <Typography 
                    variant="h3" 
                    sx={{
                      fontWeight: 800,
                      background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      mb: 1
                    }}
                  >
                    Gestione Utenti
                  </Typography>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      color: 'rgba(0, 0, 0, 0.7)',
                      fontWeight: 500
                    }}
                  >
                    🚀 Amministrazione avanzata degli utenti del sistema
                  </Typography>
                </Box>
              </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {hasPermission('users', 'create') && (
               <Button
                 variant="contained"
                 startIcon={<AddIcon />}
                 onClick={() => {
                   setSelectedUser({
                     username: '',
                     nome: '',
                     cognome: '',
                     email: '',
                     telefono: '',
                     password: '',
                     confirmPassword: '',
                     ruolo: 'operatore',
                     attivo: true,
                     note: '',
                     azienda: 'Emittente TV Nazionale',
                     posizione: '',
                     dipartimento: ''
                   });
                   setDialogMode('add');
                   setOpenDialog(true);
                   setFormErrors({});
                 }}
               >
                 Nuovo Utente
               </Button>
             )}
            
            <Button
              variant="outlined"
              startIcon={<FileDownloadIcon />}
              onClick={(e) => setExportMenuAnchor(e.currentTarget)}
            >
              Esporta
            </Button>
            
            {hasPermission('users', 'read') && currentUser?.ruolo === 'Amministratore' && (
              <Button
                variant="outlined"
                startIcon={<ActivityIcon />}
                onClick={() => setShowAnalytics(true)}
                color="primary"
              >
                Analytics
              </Button>
            )}
            
            {currentUser?.ruolo === 'Amministratore' && (
              <Button
                variant="outlined"
                startIcon={<SecurityIcon />}
                onClick={() => setShowAccessControl(true)}
                color="secondary"
              >
                Controlli Accesso
              </Button>
            )}
            
            <input
              accept=".csv,.xlsx"
              style={{ display: 'none' }}
              id="import-file"
              type="file"
              onChange={handleImportUsers}
            />
            <label htmlFor="import-file">
              <Button
                variant="outlined"
                component="span"
                startIcon={<FileUploadIcon />}
              >
                Importa
              </Button>
            </label>
            
            <IconButton 
              onClick={() => setShowNotifications(true)}
              color="inherit"
            >
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Box>
        </Box>

        {/* Statistiche Utenti */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={2}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              height: '100%'
            }}>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <GroupIcon sx={{ fontSize: 40, mb: 1, opacity: 0.8 }} />
                <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                  {userStats.totalUsers}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Totale Utenti
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              height: '100%'
            }}>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <PersonIcon sx={{ fontSize: 40, mb: 1, opacity: 0.8 }} />
                <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                  {userStats.activeUsers}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Utenti Attivi
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
              color: '#333',
              height: '100%'
            }}>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <PersonOffIcon sx={{ fontSize: 40, mb: 1, opacity: 0.7 }} />
                <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                  {userStats.inactiveUsers}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Utenti Inattivi
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
              color: '#333',
              height: '100%'
            }}>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <SecurityIcon sx={{ fontSize: 40, mb: 1, opacity: 0.7 }} />
                <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                  {userStats.administrators}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Amministratori
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',
              color: '#333',
              height: '100%'
            }}>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <WorkIcon sx={{ fontSize: 40, mb: 1, opacity: 0.7 }} />
                <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                  {userStats.operators}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Operatori
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
              color: 'white',
              height: '100%'
            }}>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <TrendingUpIcon sx={{ fontSize: 40, mb: 1, opacity: 0.8 }} />
                <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                  {userStats.recentRegistrations}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Nuovi (30gg)
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filtri e ricerca */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Cerca per nome, username, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Ruolo</InputLabel>
                  <Select
                    value={roleFilter}
                    label="Ruolo"
                    onChange={(e) => setRoleFilter(e.target.value)}
                  >
                    <MenuItem value="all">Tutti i ruoli</MenuItem>
                    <MenuItem value="amministratore">Amministratore</MenuItem>
                    <MenuItem value="operatore">Operatore</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Stato</InputLabel>
                  <Select
                    value={statusFilter}
                    label="Stato"
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <MenuItem value="all">Tutti gli stati</MenuItem>
                    <MenuItem value="active">Attivi</MenuItem>
                    <MenuItem value="inactive">Inattivi</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <Button
                  variant="outlined"
                  startIcon={<FilterListIcon />}
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  fullWidth
                  endIcon={showAdvancedFilters ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                >
                  Filtri Avanzati
                </Button>
              </Grid>
              <Grid item xs={12} md={2}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => {
                    setSearchTerm('');
                    setRoleFilter('all');
                    setStatusFilter('all');
                    setDateFilter('all');
                    setLastAccessFilter('all');
                    setPermissionFilter('all');
                    setCustomDateFrom('');
                    setCustomDateTo('');
                    setShowAdvancedFilters(false);
                  }}
                >
                  Reset
                </Button>
              </Grid>
            </Grid>
            
            {/* Filtri Avanzati */}
            {showAdvancedFilters && (
              <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <FilterListIcon sx={{ mr: 1 }} />
                  Filtri Avanzati
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Data Creazione</InputLabel>
                      <Select
                        value={dateFilter}
                        label="Data Creazione"
                        onChange={(e) => setDateFilter(e.target.value)}
                      >
                        <MenuItem value="all">Tutte le date</MenuItem>
                        <MenuItem value="today">Oggi</MenuItem>
                        <MenuItem value="week">Ultima settimana</MenuItem>
                        <MenuItem value="month">Ultimo mese</MenuItem>
                        <MenuItem value="custom">Periodo personalizzato</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Ultimo Accesso</InputLabel>
                      <Select
                        value={lastAccessFilter}
                        label="Ultimo Accesso"
                        onChange={(e) => setLastAccessFilter(e.target.value)}
                      >
                        <MenuItem value="all">Tutti</MenuItem>
                        <MenuItem value="today">Oggi</MenuItem>
                        <MenuItem value="week">Ultima settimana</MenuItem>
                        <MenuItem value="month">Ultimo mese</MenuItem>
                        <MenuItem value="never">Mai connesso</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Permessi</InputLabel>
                      <Select
                        value={permissionFilter}
                        label="Permessi"
                        onChange={(e) => setPermissionFilter(e.target.value)}
                      >
                        <MenuItem value="all">Tutti i permessi</MenuItem>
                        <MenuItem value="full_access">Accesso completo</MenuItem>
                        <MenuItem value="limited_access">Accesso limitato</MenuItem>
                        <MenuItem value="read_only">Solo lettura</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} md={3}>
                    <Button
                      variant="outlined"
                      onClick={() => {
                        setSearchTerm('');
                        setRoleFilter('all');
                        setStatusFilter('all');
                        setDateFilter('all');
                        setLastAccessFilter('all');
                        setPermissionFilter('all');
                        setCustomDateFrom('');
                        setCustomDateTo('');
                        setShowAdvancedFilters(false);
                      }}
                      fullWidth
                      sx={{ height: '56px' }}
                    >
                      Reset Tutti i Filtri
                    </Button>
                  </Grid>
                  
                  {dateFilter === 'custom' && (
                    <>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Data Inizio"
                          type="date"
                          value={customDateFrom}
                          onChange={(e) => setCustomDateFrom(e.target.value)}
                          InputLabelProps={{ shrink: true }}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Data Fine"
                          type="date"
                          value={customDateTo}
                          onChange={(e) => setCustomDateTo(e.target.value)}
                          InputLabelProps={{ shrink: true }}
                        />
                      </Grid>
                    </>
                  )}
                </Grid>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Tabella utenti */}
        <Card>
          <CardContent sx={{ p: 0 }}>
            <Box height={600}>
              <DataGrid
                rows={filteredUsers}
                columns={columns}
                loading={loading}
                pageSize={10}
                rowsPerPageOptions={[10, 25, 50]}
                disableSelectionOnClick
                sx={{
                  border: 'none',
                  '& .MuiDataGrid-cell': {
                    borderBottom: '1px solid #f0f0f0'
                  },
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: '#fafafa',
                    borderBottom: '2px solid #e0e0e0'
                  }
                }}
              />
            </Box>
          </CardContent>
        </Card>

        {/* Menu azioni */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={() => handleView(selectedItem)}>
            <ListItemIcon>
              <VisibilityIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Visualizza</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => {
            setMessageRecipient(selectedItem);
            setMessageDialog(true);
            handleMenuClose();
          }}>
            <ListItemIcon>
              <MessageIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Invia Messaggio</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleViewActivityLogs(selectedItem)}>
            <ListItemIcon>
              <HistoryIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Visualizza Log</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleViewProfile(selectedItem)}>
            <ListItemIcon>
              <AccountCircleIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Visualizza Profilo</ListItemText>
          </MenuItem>
          {hasPermission('manage_users') && [
            <MenuItem key="edit" onClick={() => handleEdit(selectedItem)}>
              <ListItemIcon>
                <EditIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Modifica</ListItemText>
            </MenuItem>,
            <MenuItem 
              key="delete" 
              onClick={() => handleDelete(selectedItem)}
              disabled={selectedItem?.id === currentUser?.id}
            >
              <ListItemIcon>
                <DeleteIcon fontSize="small" color="error" />
              </ListItemIcon>
              <ListItemText>Elimina</ListItemText>
            </MenuItem>
          ]}
        </Menu>

        {/* Menu esportazione */}
        <Menu
          anchorEl={exportMenuAnchor}
          open={Boolean(exportMenuAnchor)}
          onClose={() => setExportMenuAnchor(null)}
        >
          <MenuItem onClick={exportToCSV}>
            <ListItemIcon>
              <GetAppIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Esporta CSV</ListItemText>
          </MenuItem>
          <MenuItem onClick={exportToExcel}>
            <ListItemIcon>
              <GetAppIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Esporta Excel</ListItemText>
          </MenuItem>
        </Menu>

        {/* Dialog messaggio */}
        <Dialog
          open={messageDialog}
          onClose={() => setMessageDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Invia Messaggio a {messageRecipient?.nome} {messageRecipient?.cognome}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Oggetto"
                  value={messageSubject}
                  onChange={(e) => setMessageSubject(e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Messaggio"
                  multiline
                  rows={4}
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  placeholder="Scrivi il tuo messaggio qui..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setMessageDialog(false)}>Annulla</Button>
            <Button 
              variant="contained" 
              onClick={handleSendMessage}
              startIcon={<SendIcon />}
              disabled={!messageContent.trim()}
            >
              Invia
            </Button>
          </DialogActions>
        </Dialog>

        {/* Drawer Notifiche */}
        <Drawer
          anchor="right"
          open={showNotifications}
          onClose={() => setShowNotifications(false)}
        >
          <Box sx={{ width: 400, p: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" fontWeight={600}>
                Notifiche
              </Typography>
              <IconButton onClick={() => setShowNotifications(false)}>
                <CloseIcon />
              </IconButton>
            </Box>
            
            <List>
              {notifications.length === 0 ? (
                <ListItem>
                  <ListItemText 
                    primary="Nessuna notifica"
                    secondary="Non ci sono notifiche al momento"
                  />
                </ListItem>
              ) : (
                notifications.map((notification) => (
                  <Box key={notification.id}>
                    <ListItem
                      sx={{
                        bgcolor: notification.read ? 'transparent' : 'action.hover',
                        borderRadius: 1,
                        mb: 1,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleMarkAsRead(notification.id)}
                    >
                      <ListItemIcon>
                        {notification.type === 'message' ? (
                          <MessageIcon color={notification.read ? 'action' : 'primary'} />
                        ) : (
                          <NotificationsActiveIcon color={notification.read ? 'action' : 'primary'} />
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography 
                              variant="body2" 
                              fontWeight={notification.read ? 400 : 600}
                              sx={{ flex: 1 }}
                            >
                              {notification.title}
                            </Typography>
                            <IconButton 
                              size="small" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteNotification(notification.id);
                              }}
                            >
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                              {notification.content}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatTimeAgo(notification.timestamp)}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    <Divider />
                  </Box>
                ))
              )}
            </List>
            
            {notifications.length > 0 && (
              <Box mt={2}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => {
                    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                    toast.success('Tutte le notifiche sono state contrassegnate come lette');
                  }}
                >
                  Segna tutte come lette
                </Button>
              </Box>
            )}
          </Box>
        </Drawer>

        {/* Dialog dettagli/modifica/aggiungi */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {dialogMode === 'view' && 'Dettagli Utente'}
            {dialogMode === 'edit' && 'Modifica Utente'}
            {dialogMode === 'add' && 'Nuovo Utente'}
          </DialogTitle>
          <DialogContent>
            {selectedUser && (
              <Grid container spacing={2} sx={{ mt: 1 }}>
                {dialogMode === 'view' ? (
                  // Modalità visualizzazione
                  <>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" color="text.secondary">Nome</Typography>
                      <Typography variant="body1" fontWeight={600} gutterBottom>
                        {selectedUser.nome}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" color="text.secondary">Cognome</Typography>
                      <Typography variant="body1" fontWeight={600} gutterBottom>
                        {selectedUser.cognome}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" color="text.secondary">Username</Typography>
                      <Typography variant="body1" gutterBottom>
                        {selectedUser.username}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" color="text.secondary">Email</Typography>
                      <Typography variant="body1" gutterBottom>
                        {selectedUser.email}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" color="text.secondary">Telefono</Typography>
                      <Typography variant="body1" gutterBottom>
                        {selectedUser.telefono}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" color="text.secondary">Ruolo</Typography>
                      <Chip
                        icon={getRoleIcon(selectedUser.ruolo)}
                        label={getRoleLabel(selectedUser.ruolo)}
                        color={getRoleColor(selectedUser.ruolo)}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" color="text.secondary">Stato</Typography>
                      <Chip
                        label={selectedUser.attivo ? 'Attivo' : 'Inattivo'}
                        color={selectedUser.attivo ? 'success' : 'error'}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" color="text.secondary">Data Creazione</Typography>
                      <Typography variant="body1" gutterBottom>
                        {new Date(selectedUser.dataCreazione).toLocaleDateString('it-IT')}
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color="text.secondary">Note</Typography>
                      <Typography variant="body1" gutterBottom>
                        {selectedUser.note || 'Nessuna nota'}
                      </Typography>
                    </Grid>
                  </>
                ) : (
                  // Modalità modifica/aggiungi
                  <>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Nome"
                        value={selectedUser.nome}
                        onChange={(e) => setSelectedUser({...selectedUser, nome: e.target.value})}
                        error={!!formErrors.nome}
                        helperText={formErrors.nome}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Cognome"
                        value={selectedUser.cognome}
                        onChange={(e) => setSelectedUser({...selectedUser, cognome: e.target.value})}
                        error={!!formErrors.cognome}
                        helperText={formErrors.cognome}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Username"
                        value={selectedUser.username}
                        onChange={(e) => setSelectedUser({...selectedUser, username: e.target.value})}
                        error={!!formErrors.username}
                        helperText={formErrors.username}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Email"
                        type="email"
                        value={selectedUser.email}
                        onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})}
                        error={!!formErrors.email}
                        helperText={formErrors.email}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Telefono"
                        value={selectedUser.telefono}
                        onChange={(e) => setSelectedUser({...selectedUser, telefono: e.target.value})}
                        error={!!formErrors.telefono}
                        helperText={formErrors.telefono}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth>
                        <InputLabel>Ruolo</InputLabel>
                        <Select
                          value={selectedUser.ruolo}
                          label="Ruolo"
                          onChange={(e) => setSelectedUser({...selectedUser, ruolo: e.target.value})}
                        >
                          <MenuItem value="operatore">Operatore</MenuItem>
                          <MenuItem value="amministratore">Amministratore</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    {/* Campi password solo per nuovi utenti */}
                    {dialogMode === 'add' && (
                      <>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Password"
                            type={showPassword ? 'text' : 'password'}
                            value={selectedUser.password || ''}
                            onChange={(e) => setSelectedUser({...selectedUser, password: e.target.value})}
                            error={!!formErrors.password}
                            helperText={formErrors.password}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    onClick={() => setShowPassword(!showPassword)}
                                    edge="end"
                                  >
                                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                  </IconButton>
                                </InputAdornment>
                              )
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Conferma Password"
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={selectedUser.confirmPassword || ''}
                            onChange={(e) => setSelectedUser({...selectedUser, confirmPassword: e.target.value})}
                            error={!!formErrors.confirmPassword}
                            helperText={formErrors.confirmPassword}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    edge="end"
                                  >
                                    {showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                  </IconButton>
                                </InputAdornment>
                              )
                            }}
                          />
                        </Grid>
                        
                        {/* Informazioni professionali per nuovi utenti */}
                        <Grid item xs={12}>
                          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>Informazioni Professionali</Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Azienda"
                            value={selectedUser.azienda || ''}
                            onChange={(e) => setSelectedUser({...selectedUser, azienda: e.target.value})}
                            disabled
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Posizione"
                            value={selectedUser.posizione || ''}
                            onChange={(e) => setSelectedUser({...selectedUser, posizione: e.target.value})}
                            error={!!formErrors.posizione}
                            helperText={formErrors.posizione}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Dipartimento"
                            value={selectedUser.dipartimento || ''}
                            onChange={(e) => setSelectedUser({...selectedUser, dipartimento: e.target.value})}
                            error={!!formErrors.dipartimento}
                            helperText={formErrors.dipartimento}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <FormControl fullWidth>
                            <InputLabel>Tipo Contratto</InputLabel>
                            <Select
                              value={selectedUser.tipoContratto || 'Assunto'}
                              label="Tipo Contratto"
                              onChange={(e) => setSelectedUser({...selectedUser, tipoContratto: e.target.value})}
                            >
                              <MenuItem value="Assunto">Assunto</MenuItem>
                              <MenuItem value="Freelance">Freelance</MenuItem>
                            </Select>
                          </FormControl>
                        </Grid>
                      </>
                    )}
                    
                    {/* Informazioni professionali per modifica utenti */}
                    {dialogMode === 'edit' && (
                      <>
                        <Grid item xs={12}>
                          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>Informazioni Professionali</Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Azienda"
                            value={selectedUser.azienda || ''}
                            onChange={(e) => setSelectedUser({...selectedUser, azienda: e.target.value})}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Posizione"
                            value={selectedUser.posizione || ''}
                            onChange={(e) => setSelectedUser({...selectedUser, posizione: e.target.value})}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Dipartimento"
                            value={selectedUser.dipartimento || ''}
                            onChange={(e) => setSelectedUser({...selectedUser, dipartimento: e.target.value})}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <FormControl fullWidth>
                            <InputLabel>Tipo Contratto</InputLabel>
                            <Select
                              value={selectedUser.tipoContratto || 'Assunto'}
                              label="Tipo Contratto"
                              onChange={(e) => setSelectedUser({...selectedUser, tipoContratto: e.target.value})}
                            >
                              <MenuItem value="Assunto">Assunto</MenuItem>
                              <MenuItem value="Freelance">Freelance</MenuItem>
                            </Select>
                          </FormControl>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Indirizzo"
                            value={selectedUser.indirizzo || ''}
                            onChange={(e) => setSelectedUser({...selectedUser, indirizzo: e.target.value})}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Bio"
                            multiline
                            rows={2}
                            value={selectedUser.bio || ''}
                            onChange={(e) => setSelectedUser({...selectedUser, bio: e.target.value})}
                          />
                        </Grid>
                      </>
                    )}
                    
                    {/* Sezione Competenze, Progetti e Certificazioni per modifica */}
                    {dialogMode === 'edit' && (
                      <>
                        <Grid item xs={12}>
                          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>Competenze e Progetti</Typography>
                        </Grid>
                        
                        {/* Competenze */}
                        <Grid item xs={12}>
                          <Typography variant="subtitle2" gutterBottom>
                            Competenze
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            {(selectedUser.competenze || []).map((competenza, index) => (
                              <Chip
                                key={index}
                                label={competenza}
                                onDelete={() => {
                                  const newCompetenze = selectedUser.competenze.filter((_, i) => i !== index);
                                  setSelectedUser({...selectedUser, competenze: newCompetenze});
                                }}
                                color="primary"
                                variant="outlined"
                                size="small"
                              />
                            ))}
                          </Box>
                          <TextField
                            fullWidth
                            label="Aggiungi Competenza"
                            placeholder="Scrivi una competenza e premi Invio"
                            error={!!formErrors.competenze}
                            helperText={formErrors.competenze}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && e.target.value.trim()) {
                                const newCompetenze = [...(selectedUser.competenze || []), e.target.value.trim()];
                                setSelectedUser({...selectedUser, competenze: newCompetenze});
                                e.target.value = '';
                              }
                            }}
                          />
                        </Grid>
                        
                        {/* Progetti */}
                        <Grid item xs={12}>
                          <Typography variant="subtitle2" gutterBottom>
                            Progetti
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            {(selectedUser.progetti || []).map((progetto, index) => (
                              <Chip
                                key={index}
                                label={progetto}
                                onDelete={() => {
                                  const newProgetti = selectedUser.progetti.filter((_, i) => i !== index);
                                  setSelectedUser({...selectedUser, progetti: newProgetti});
                                }}
                                color="secondary"
                                variant="outlined"
                                size="small"
                              />
                            ))}
                          </Box>
                          <TextField
                            fullWidth
                            label="Aggiungi Progetto"
                            placeholder="Scrivi un progetto e premi Invio"
                            error={!!formErrors.progetti}
                            helperText={formErrors.progetti}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && e.target.value.trim()) {
                                const newProgetti = [...(selectedUser.progetti || []), e.target.value.trim()];
                                setSelectedUser({...selectedUser, progetti: newProgetti});
                                e.target.value = '';
                              }
                            }}
                          />
                        </Grid>
                        
                        {/* Certificazioni */}
                        <Grid item xs={12}>
                          <Typography variant="subtitle2" gutterBottom>
                            Certificazioni
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            {(selectedUser.certificazioni || []).map((cert, index) => (
                              <Chip
                                key={index}
                                label={cert}
                                onDelete={() => {
                                  const newCertificazioni = selectedUser.certificazioni.filter((_, i) => i !== index);
                                  setSelectedUser({...selectedUser, certificazioni: newCertificazioni});
                                }}
                                color="success"
                                variant="outlined"
                                size="small"
                                icon={<StarIcon />}
                              />
                            ))}
                          </Box>
                          <TextField
                            fullWidth
                            label="Aggiungi Certificazione"
                            placeholder="Scrivi una certificazione e premi Invio"
                            error={!!formErrors.certificazioni}
                            helperText={formErrors.certificazioni}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && e.target.value.trim()) {
                                const newCertificazioni = [...(selectedUser.certificazioni || []), e.target.value.trim()];
                                setSelectedUser({...selectedUser, certificazioni: newCertificazioni});
                                e.target.value = '';
                              }
                            }}
                          />
                        </Grid>
                        
                        {/* Rating */}
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle2" gutterBottom>
                            Valutazione
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Rating
                              value={selectedUser.rating || 0}
                              onChange={(event, newValue) => {
                                setSelectedUser({...selectedUser, rating: newValue});
                              }}
                              precision={0.5}
                              size="large"
                            />
                            <Typography variant="body2" color="text.secondary">
                              {selectedUser.rating || 0}/5
                            </Typography>
                          </Box>
                        </Grid>
                        
                        {/* Completamento Profilo - Calcolato Automaticamente */}
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle2" gutterBottom>
                            Completamento Profilo (Calcolato Automaticamente)
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant="h6" color="primary">
                              {(() => {
                                const currentProfile = mockUserProfiles[selectedUser.id] || {};
                                return calculateProfileCompletion(selectedUser, currentProfile);
                              })()}%
                            </Typography>
                            <Box sx={{ flexGrow: 1 }}>
                              <LinearProgress 
                                variant="determinate" 
                                value={(() => {
                                  const currentProfile = mockUserProfiles[selectedUser.id] || {};
                                  return calculateProfileCompletion(selectedUser, currentProfile);
                                })()}
                                sx={{ height: 8, borderRadius: 4 }}
                              />
                            </Box>
                          </Box>
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                            Il completamento viene calcolato automaticamente in base ai campi compilati
                          </Typography>
                        </Grid>
                      </>
                    )}
                    
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={selectedUser.attivo}
                            onChange={(e) => setSelectedUser({...selectedUser, attivo: e.target.checked})}
                          />
                        }
                        label="Account attivo"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Note"
                        multiline
                        rows={3}
                        value={selectedUser.note}
                        onChange={(e) => setSelectedUser({...selectedUser, note: e.target.value})}
                      />
                    </Grid>
                  </>
                )}
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Annulla</Button>
            {dialogMode !== 'view' && (
              <Button variant="contained" onClick={handleSave}>
                {dialogMode === 'add' ? 'Aggiungi' : 'Salva'}
              </Button>
            )}
          </DialogActions>
        </Dialog>

        {/* Dialog Log Attività */}
        <Dialog
          open={showActivityLogs}
          onClose={handleCloseActivityLogs}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>
            <Box display="flex" alignItems="center" gap={1}>
              <HistoryIcon />
              Log Attività - {selectedUserForLogs?.nome} {selectedUserForLogs?.cognome}
            </Box>
          </DialogTitle>
          <DialogContent>
            <Box sx={{ width: '100%' }}>
              <Tabs
                value={logTabValue}
                onChange={(e, newValue) => setLogTabValue(newValue)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
              >
                <Tab label="Tutti" />
                <Tab label="Accessi" />
                <Tab label="Disconnessioni" />
                <Tab label="Transazioni" />
                <Tab label="Equipaggiamenti" />
                <Tab label="Profilo" />
                <Tab label="Report" />
              </Tabs>
              
              <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>Tipo</TableCell>
                      <TableCell>Azione</TableCell>
                      <TableCell>Data/Ora</TableCell>
                      <TableCell>IP</TableCell>
                      <TableCell>Dispositivo</TableCell>
                      <TableCell>Dettagli</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {getFilteredLogs().length > 0 ? (
                      getFilteredLogs().map((log) => (
                        <TableRow key={log.id} hover>
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={1}>
                              {getActivityIcon(log.type)}
                              <Chip
                                label={log.type.charAt(0).toUpperCase() + log.type.slice(1)}
                                size="small"
                                sx={{ bgcolor: getActivityColor(log.type) }}
                              />
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={500}>
                              {log.action}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {log.timestamp.toLocaleString('it-IT')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatTimeAgo(log.timestamp)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontFamily="monospace">
                              {log.ip}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {log.device}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary">
                              {log.details}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          <Typography variant="body2" color="text.secondary" py={2}>
                            Nessuna attività trovata per questo filtro
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseActivityLogs}>Chiudi</Button>
          </DialogActions>
        </Dialog>

        {/* Dialog Profilo Utente */}
        <Dialog
          open={showUserProfile}
          onClose={handleCloseProfile}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box display="flex" alignItems="center" gap={2}>
              <Avatar 
                src={mockUserProfiles[selectedUserProfile?.id]?.avatar}
                sx={{ width: 56, height: 56 }}
              >
                {selectedUserProfile && `${selectedUserProfile.nome.charAt(0)}${selectedUserProfile.cognome.charAt(0)}`}
              </Avatar>
              <Box>
                <Typography variant="h6">
                  {selectedUserProfile?.nome} {selectedUserProfile?.cognome}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  @{selectedUserProfile?.username}
                </Typography>
              </Box>
              <Box ml="auto">
                <IconButton onClick={handleCloseProfile}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedUserProfile && mockUserProfiles[selectedUserProfile.id] && (
              <Box>
                {/* Informazioni di Contatto */}
                <Card sx={{ p: 2, mb: 2 }}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonIcon color="primary" />
                    Informazioni di Contatto
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <EmailIcon color="action" fontSize="small" />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Email
                          </Typography>
                          <Typography variant="body1">
                            {selectedUserProfile.email}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <PhoneIcon color="action" fontSize="small" />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Telefono
                          </Typography>
                          <Typography variant="body1">
                            {mockUserProfiles[selectedUserProfile.id].telefono || 'Non disponibile'}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocationOnIcon color="action" fontSize="small" />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Indirizzo
                          </Typography>
                          <Typography variant="body1">
                            {mockUserProfiles[selectedUserProfile.id].indirizzo || 'Non disponibile'}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </Card>

                {/* Informazioni Professionali */}
                <Card sx={{ p: 2, mb: 2 }}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <BusinessIcon color="primary" />
                    Informazioni Professionali
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        Azienda
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 2 }}>
                        {mockUserProfiles[selectedUserProfile.id].azienda || 'Non disponibile'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        Posizione
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 2 }}>
                        {mockUserProfiles[selectedUserProfile.id].posizione || 'Non disponibile'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        Dipartimento
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 2 }}>
                        {mockUserProfiles[selectedUserProfile.id].dipartimento || 'Non disponibile'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        {mockUserProfiles[selectedUserProfile.id].tipoContratto === 'Assunto' ? 
                          <WorkIcon color="action" fontSize="small" /> : 
                          <AssignmentIcon color="action" fontSize="small" />
                        }
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Tipo Contratto
                          </Typography>
                          <Chip 
                            label={mockUserProfiles[selectedUserProfile.id].tipoContratto || 'Non specificato'}
                            size="small"
                            color={mockUserProfiles[selectedUserProfile.id].tipoContratto === 'Assunto' ? 'success' : 'info'}
                            variant="outlined"
                          />
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        {mockUserProfiles[selectedUserProfile.id].tipoContratto === 'Assunto' ? 'Data Assunzione' : 'Inizio Collaborazione'}
                      </Typography>
                      <Typography variant="body1">
                        {mockUserProfiles[selectedUserProfile.id].tipoContratto === 'Assunto' ? 
                          (mockUserProfiles[selectedUserProfile.id].dataAssunzione ? new Date(mockUserProfiles[selectedUserProfile.id].dataAssunzione).toLocaleDateString('it-IT') : 'Non disponibile') :
                          (mockUserProfiles[selectedUserProfile.id].dataInizioCollaborazione ? new Date(mockUserProfiles[selectedUserProfile.id].dataInizioCollaborazione).toLocaleDateString('it-IT') : 'Non disponibile')
                        }
                      </Typography>
                    </Grid>
                  </Grid>
                </Card>

                {/* Bio */}
                <Card sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Biografia
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {mockUserProfiles[selectedUserProfile.id].bio}
                    </Typography>
                  </CardContent>
                </Card>

                {/* Rating e Completamento Profilo */}
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={12} md={6}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Valutazione
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Rating 
                            value={mockUserProfiles[selectedUserProfile.id].rating} 
                            readOnly 
                            precision={0.1}
                          />
                          <Typography variant="body2">
                            {mockUserProfiles[selectedUserProfile.id].rating}/5
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Completamento Profilo
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                          <LinearProgress 
                            variant="determinate" 
                            value={mockUserProfiles[selectedUserProfile.id].completamentoProfile}
                            sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                          />
                          <Typography variant="body2">
                            {mockUserProfiles[selectedUserProfile.id].completamentoProfile}%
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>

                {/* Sezione Badge e Achievement */}
                <Card sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <EmojiEventsIcon color="primary" />
                      Badge e Achievement
                    </Typography>
                    <BadgeSystem 
                      user={selectedUserProfile}
                      userProfile={mockUserProfiles[selectedUserProfile.id]}
                      onBadgeEarned={handleBadgeEarned}
                    />
                  </CardContent>
                </Card>

                {/* Sezione Competenze e Progetti */}
                <Card sx={{ p: 2 }}>
                  <CardContent>
                    <Box sx={{ mb: 2 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <StarIcon color="primary" />
                      Competenze e Progetti
                      <IconButton 
                        size="small" 
                        onClick={() => setExpandedProfile(!expandedProfile)}
                      >
                        {expandedProfile ? <ExpandLessProfileIcon /> : <ExpandMoreProfileIcon />}
                      </IconButton>
                    </Typography>
                  </Box>
                    
                    <Collapse in={expandedProfile}>
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle2" gutterBottom>
                            Competenze
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            {mockUserProfiles[selectedUserProfile.id].competenze?.length > 0 ? (
                              mockUserProfiles[selectedUserProfile.id].competenze.map((competenza, index) => (
                                <Chip 
                                  key={index} 
                                  label={competenza} 
                                  size="small" 
                                  variant="outlined"
                                  color="primary"
                                />
                              ))
                            ) : (
                              <Typography variant="body2" color="text.secondary">Nessuna competenza registrata</Typography>
                            )}
                          </Box>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle2" gutterBottom>
                            Progetti
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            {mockUserProfiles[selectedUserProfile.id].progetti?.length > 0 ? (
                              mockUserProfiles[selectedUserProfile.id].progetti.map((progetto, index) => (
                                <Chip 
                                  key={index} 
                                  label={progetto} 
                                  size="small" 
                                  variant="outlined"
                                  color="secondary"
                                />
                              ))
                            ) : (
                              <Typography variant="body2" color="text.secondary">Nessun progetto registrato</Typography>
                            )}
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="subtitle2" gutterBottom>
                            Certificazioni
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {mockUserProfiles[selectedUserProfile.id].certificazioni?.length > 0 ? (
                              mockUserProfiles[selectedUserProfile.id].certificazioni.map((cert, index) => (
                                <Chip 
                                  key={index} 
                                  label={cert} 
                                  size="small" 
                                  color="success" 
                                  variant="outlined"
                                  icon={<StarIcon />}
                                />
                              ))
                            ) : (
                              <Typography variant="body2" color="text.secondary">Nessuna certificazione registrata</Typography>
                            )}
                          </Box>
                        </Grid>
                      </Grid>
                     </Collapse>
                   </CardContent>
                 </Card>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseProfile}>Chiudi</Button>
            {hasPermission('manage_users') && (
              <Button 
                variant="outlined" 
                onClick={() => handleEdit(selectedUserProfile)}
                startIcon={<EditIcon />}
                sx={{ mr: 1 }}
              >
                Modifica Profilo
              </Button>
            )}
            <Button 
              variant="contained" 
              onClick={() => handleAvatarUpload(selectedUserProfile)}
              startIcon={<PhotoCameraIcon />}
            >
              Cambia Avatar
            </Button>
          </DialogActions>
        </Dialog>

        {/* Dialog Upload Avatar */}
        <Dialog
          open={avatarUploadDialog}
          onClose={handleCloseAvatarUpload}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Cambia Avatar - {selectedAvatarUser?.nome} {selectedAvatarUser?.cognome}
          </DialogTitle>
          <DialogContent>
            <Box textAlign="center" py={2}>
              <Avatar 
                src={mockUserProfiles[selectedAvatarUser?.id]?.avatar}
                sx={{ width: 120, height: 120, mx: 'auto', mb: 2 }}
              >
                {selectedAvatarUser && `${selectedAvatarUser.nome.charAt(0)}${selectedAvatarUser.cognome.charAt(0)}`}
              </Avatar>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Seleziona una nuova immagine per l'avatar
              </Typography>
              <Button
                variant="outlined"
                component="label"
                startIcon={<PhotoCameraIcon />}
                sx={{ mt: 2 }}
              >
                Scegli File
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files[0]) {
                      // Qui si gestirebbe l'upload del file
                      const file = e.target.files[0];
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        handleSaveAvatar(event.target.result);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </Button>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAvatarUpload}>Annulla</Button>
          </DialogActions>
        </Dialog>

        {/* Dialog Notifica Badge */}
        <Dialog 
          open={showBadgeNotification} 
          onClose={() => setShowBadgeNotification(false)}
          maxWidth="sm"
          fullWidth
        >
          {currentBadgeNotification && (
            <>
              <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Typography variant="h4" sx={{ mb: 1 }}>🎉</Typography>
                  <Typography variant="h5">Congratulazioni!</Typography>
                  <Typography variant="subtitle1" color="text.secondary">
                    Hai guadagnato un nuovo badge!
                  </Typography>
                </Box>
              </DialogTitle>
              <DialogContent sx={{ textAlign: 'center' }}>
                <Avatar 
                  sx={{ 
                    bgcolor: currentBadgeNotification.color, 
                    width: 80, 
                    height: 80, 
                    mx: 'auto', 
                    mb: 2 
                  }}
                >
                  <currentBadgeNotification.icon fontSize="large" />
                </Avatar>
                <Typography variant="h6" gutterBottom>
                  {currentBadgeNotification.name}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {currentBadgeNotification.description}
                </Typography>
              </DialogContent>
              <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
                <Button 
                  variant="contained" 
                  onClick={() => setShowBadgeNotification(false)}
                  sx={{ px: 4 }}
                >
                  Fantastico!
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>

        {/* Dialog Analytics Dashboard */}
        <Dialog 
          open={showAnalytics} 
          onClose={() => setShowAnalytics(false)}
          maxWidth="xl"
          fullWidth
          PaperProps={{
            sx: { height: '90vh' }
          }}
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h5">Dashboard Analytics</Typography>
              <IconButton onClick={() => setShowAnalytics(false)}>
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ p: 0 }}>
            <AnalyticsDashboard 
              users={users} 
              userProfiles={mockUserProfiles}
              isAdmin={currentUser?.ruolo === 'Amministratore'}
            />
          </DialogContent>
        </Dialog>

         {/* Dialog Controlli di Accesso */}
         <Dialog 
           open={showAccessControl} 
           onClose={() => setShowAccessControl(false)}
           maxWidth="xl"
           fullWidth
           PaperProps={{
             sx: { height: '90vh' }
           }}
         >
           <DialogTitle>
             <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <Typography variant="h5">Controlli di Accesso Amministratore</Typography>
               <IconButton onClick={() => setShowAccessControl(false)}>
                 <CloseIcon />
               </IconButton>
             </Box>
           </DialogTitle>
           <DialogContent sx={{ p: 2 }}>
             <AdminAccessControl 
               currentUser={currentUser}
               users={users}
               onPermissionChange={(userId, module, action, granted) => {
                 console.log('Permission changed:', { userId, module, action, granted });
                 // Qui si potrebbe implementare la logica per salvare i permessi
               }}
             />
           </DialogContent>
         </Dialog>
      </Box>
    </ProtectedRoute>
  );
};

export default Users;