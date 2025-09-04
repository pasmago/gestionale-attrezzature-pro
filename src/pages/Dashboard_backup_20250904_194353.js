import React, { useState, useEffect, Suspense } from 'react';
import { useRealTimeMonitoring } from '../contexts/RealTimeMonitoringContext';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemAvatar,
  Chip,
  LinearProgress,
  Avatar,
  Divider,
  Tabs,
  Tab,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  VideoLibrary,
  Mic,
  Camera,
  TrendingUp,
  Warning,
  CheckCircle,
  Schedule,
  Assignment,
  Visibility,
  Edit,
  Add,
  KeyboardArrowDown,
  Notifications,
  NotificationsActive,
  Close,
  Search,
  Settings,
  Dashboard as DashboardIcon,
  Speed,
  Timeline,
  Analytics
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import AdminActions from '../components/AdminActions';
import OperatorActions from '../components/OperatorActions';
import InternalMessagingSystem from '../components/InternalMessagingSystem';
import NotificationDropdown from '../components/NotificationDropdown';

// Code splitting per il sistema di alert dinamici
const DynamicAlertsSystem = React.lazy(() => import('../components/DynamicAlertsSystem'));

const Dashboard = () => {
  const { user, isAdmin, isOperator, mockEquipment } = useAuth();
  const { alerts, recentActivities, markAlertAsRead, removeAlert, unreadAlertsCount, urgentAlertsCount } = useRealTimeMonitoring();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalEquipment: 0,
    availableEquipment: 0,
    inUseEquipment: 0,
    maintenanceEquipment: 0
  });
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  
  // Stati per i modal delle azioni rapide
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [settings, setSettings] = useState({
    theme: 'light',
    notifications: true,
    autoRefresh: true,
    language: 'it'
  });
  
  // Stati per il sistema real-time
  const [isRealTimeActive, setIsRealTimeActive] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [connectionStatus, setConnectionStatus] = useState('connected');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [newActivityNotifications, setNewActivityNotifications] = useState([]);
  const [lastActivityCount, setLastActivityCount] = useState(0);
  
  // Stati per il sistema di notifiche push
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Stato per il sistema di messaggistica interno
  const [messagingSystemOpen, setMessagingSystemOpen] = useState(false);
  
  // Stati per i modal delle notifiche
  const [maintenanceModalOpen, setMaintenanceModalOpen] = useState(false);
  const [renewalModalOpen, setRenewalModalOpen] = useState(false);
  const [maintenanceForm, setMaintenanceForm] = useState({
    equipment: 'Camera Sony FX3 #001',
    problemType: '',
    priority: 'alta',
    description: '',
    reportedBy: user?.name || '',
    estimatedTime: ''
  });
  const [renewalForm, setRenewalForm] = useState({
    equipment: 'Microfono Rode #005',
    currentEndDate: '2024-01-27',
    renewalPeriod: '30',
    newRate: '',
    notes: ''
  });
  const [realTimeData, setRealTimeData] = useState({
    equipmentByCategory: [
      { name: 'Videocamere', value: 45, color: '#8884d8' },
      { name: 'Fotocamere', value: 32, color: '#82ca9d' },
      { name: 'Audio', value: 28, color: '#ffc658' },
      { name: 'Illuminazione', value: 25, color: '#ff7300' },
      { name: 'Accessori', value: 18, color: '#00ff88' }
    ],
    usageData: [
      { month: 'Gen', utilizzo: 85 },
      { month: 'Feb', utilizzo: 92 },
      { month: 'Mar', utilizzo: 78 },
      { month: 'Apr', utilizzo: 95 },
      { month: 'Mag', utilizzo: 88 },
      { month: 'Giu', utilizzo: 91 }
    ],
    performanceMetrics: {
      avgUsageTime: '6.2h',
      availabilityRate: '94%'
    },
    recentActivity: [
      {
        id: 1,
        user: 'Giulia Bianchi',
        action: 'Prelievo',
        equipment: 'Sony FX6',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString()
      },
      {
        id: 2,
        user: 'Luca Verdi',
        action: 'Riconsegna',
        equipment: 'Canon EOS R5',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 3,
        user: 'Marco Bianchi',
        action: 'Prelievo',
        equipment: 'Rode PodMic',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 4,
        user: 'Anna Rossi',
        action: 'Riconsegna',
        equipment: 'Shure SM7B',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
      }
    ]
  });

  // Utilizzo dei dati delle attrezzature dal contesto
  const equipmentData = mockEquipment || [];

  // Funzione per recuperare dati reali dal localStorage
  const fetchRealTimeData = async () => {
    try {
      setConnectionStatus('connecting');
      
      // Simula una chiamata API con delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Carica dati reali dal localStorage
      const savedEquipment = localStorage.getItem('equipmentData');
      let equipmentData = [];
      
      if (savedEquipment) {
        equipmentData = JSON.parse(savedEquipment);
      }
      
      // Calcola statistiche reali per categorie
      const categoryStats = {};
      equipmentData.forEach(item => {
        const category = item.categoria || 'Altri';
        categoryStats[category] = (categoryStats[category] || 0) + 1;
      });
      
      const equipmentByCategory = Object.entries(categoryStats).map(([name, value], index) => ({
        name,
        value,
        color: ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff88', '#d084d0'][index % 6]
      }));
      
      // Calcola metriche di performance reali
      const totalEquipment = equipmentData.length;
      const availableEquipment = equipmentData.filter(item => item.stato === 'disponibile').length;
      const inUseEquipment = equipmentData.filter(item => item.stato === 'in_uso').length;
      const maintenanceEquipment = equipmentData.filter(item => item.stato === 'manutenzione').length;
      const availabilityRate = totalEquipment > 0 ? ((availableEquipment / totalEquipment) * 100).toFixed(0) : '0';
      
      // Genera dati di utilizzo mensile (simulati ma più realistici)
      const randomVariation = () => Math.floor(Math.random() * 10) - 5;
      const usageData = [
        { month: 'Gen', utilizzo: Math.max(70, 85 + randomVariation()) },
        { month: 'Feb', utilizzo: Math.max(80, 92 + randomVariation()) },
        { month: 'Mar', utilizzo: Math.max(70, 78 + randomVariation()) },
        { month: 'Apr', utilizzo: Math.max(85, 95 + randomVariation()) },
        { month: 'Mag', utilizzo: Math.max(80, 88 + randomVariation()) },
        { month: 'Giu', utilizzo: Math.max(85, 91 + randomVariation()) }
      ];
      
      // Genera attività recenti basate sui dati reali e sui log di attività
      const activityLog = JSON.parse(localStorage.getItem('activityLog') || '[]');
      
      // Se non ci sono log di attività, crea attività basate sullo stato corrente
      let recentActivity = [];
      
      if (activityLog.length > 0) {
        // Usa i log di attività reali
        recentActivity = activityLog
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
          .slice(0, 6)
          .map(log => ({
            id: log.id || Date.now() + Math.random(),
            user: log.user || 'Sistema',
            action: log.action,
            equipment: log.equipment,
            timestamp: log.timestamp
          }));
      } else {
        // Fallback: genera attività basate sullo stato corrente
        const now = Date.now();
        const nonAvailableEquipment = equipmentData.filter(item => item.stato !== 'disponibile');
        recentActivity = nonAvailableEquipment.slice(0, 4).map((item, index) => ({
          id: Date.now() + index,
          user: ['Mario Rossi', 'Anna Verdi', 'Luca Bianchi', 'Sara Neri'][Math.floor(Math.random() * 4)],
          action: item.stato === 'in_uso' ? 'Prelievo' : item.stato === 'manutenzione' ? 'Manutenzione' : 'Riconsegna',
          equipment: item.nome,
          timestamp: new Date(now - Math.random() * 2 * 60 * 60 * 1000).toISOString()
        }));
      }
      
      const newData = {
        equipmentByCategory,
        usageData,
        performanceMetrics: {
          avgUsageTime: `${(6.2 + (Math.random() * 2 - 1)).toFixed(1)}h`,
          availabilityRate: `${availabilityRate}%`
        },
        recentActivity
      };
      
      setRealTimeData(newData);
      setLastUpdate(new Date());
      setConnectionStatus('connected');
      
    } catch (error) {
      console.error('Errore nel fetch dei dati real-time:', error);
      setConnectionStatus('error');
    }
  };
  
  // Dati dinamici che si aggiornano automaticamente
  const equipmentByCategory = realTimeData.equipmentByCategory;
  const usageData = realTimeData.usageData;
  const recentActivity = realTimeData.recentActivity;
  const performanceMetrics = realTimeData.performanceMetrics;

  useEffect(() => {
    // Carica e calcola le statistiche dai dati reali
    const savedEquipment = localStorage.getItem('equipmentData');
    let realEquipmentData = [];
    
    if (savedEquipment) {
      try {
        realEquipmentData = JSON.parse(savedEquipment);
      } catch (error) {
        console.error('Errore nel parsing dei dati equipment:', error);
      }
    }
    
    const total = realEquipmentData.length;
    const available = realEquipmentData.filter(item => item.stato === 'disponibile').length;
    const inUse = realEquipmentData.filter(item => item.stato === 'in_uso').length;
    const maintenance = realEquipmentData.filter(item => item.stato === 'manutenzione').length;

    setStats({
      totalEquipment: total,
      availableEquipment: available,
      inUseEquipment: inUse,
      maintenanceEquipment: maintenance
    });
  }, [realTimeData]); // Aggiorna quando cambiano i dati real-time
  
  // Sistema di polling real-time
  useEffect(() => {
    // Carica i dati iniziali
    fetchRealTimeData();
    
    // Configura il polling automatico se abilitato
    let intervalId;
    if (isRealTimeActive && settings.autoRefresh) {
      intervalId = setInterval(() => {
        fetchRealTimeData();
      }, 30000); // Aggiorna ogni 30 secondi
    }
    
    // Cleanup dell'intervallo
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isRealTimeActive, settings.autoRefresh]);
  
  // Gestione della visibilità della pagina per ottimizzare le performance
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsRealTimeActive(false);
      } else {
        setIsRealTimeActive(true);
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Funzione per generare notifiche push
  const generateNotification = (type, title, message, equipment = null) => {
    const newNotification = {
      id: Date.now() + Math.random(),
      type, // 'warning', 'info', 'success', 'error'
      title,
      message,
      equipment,
      timestamp: new Date(),
      read: false
    };
    
    setNotifications(prev => [newNotification, ...prev.slice(0, 9)]); // Mantieni solo le ultime 10
    setNotificationCount(prev => prev + 1);
    
    // Auto-rimuovi notifiche non critiche dopo 10 secondi
    if (type !== 'error' && type !== 'warning') {
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== newNotification.id));
      }, 10000);
    }
  };
  
  // Funzione per registrare attività nel log
  const logActivity = (action, equipment, user = 'Sistema') => {
    const activityLog = JSON.parse(localStorage.getItem('activityLog') || '[]');
    const newActivity = {
      id: Date.now() + Math.random(),
      user,
      action,
      equipment,
      timestamp: new Date().toISOString()
    };
    
    // Aggiungi la nuova attività e mantieni solo le ultime 50
    const updatedLog = [newActivity, ...activityLog].slice(0, 50);
    localStorage.setItem('activityLog', JSON.stringify(updatedLog));
  };

  // Sistema di monitoraggio per eventi critici e tracking attività
  useEffect(() => {
    const savedEquipment = localStorage.getItem('equipmentData');
    const previousEquipment = JSON.parse(localStorage.getItem('previousEquipmentState') || '[]');
    
    if (savedEquipment) {
      try {
        const equipmentData = JSON.parse(savedEquipment);
        
        // Confronta con lo stato precedente per rilevare cambiamenti
        if (previousEquipment.length > 0) {
          equipmentData.forEach(currentItem => {
            const previousItem = previousEquipment.find(prev => prev.id === currentItem.id);
            
            if (previousItem && previousItem.stato !== currentItem.stato) {
              // Stato cambiato - registra l'attività
              let actionText = '';
              switch (currentItem.stato) {
                case 'manutenzione':
                  actionText = 'Manutenzione';
                  break;
                case 'in_uso':
                  actionText = 'Prelievo';
                  break;
                case 'disponibile':
                  actionText = 'Riconsegna';
                  break;
                default:
                  actionText = 'Modifica stato';
              }
              
              logActivity(actionText, currentItem.nome, 'Utente');
              
              // Genera notifica per il cambiamento
              generateNotification(
                'info',
                'Stato Attrezzatura Aggiornato',
                `${currentItem.nome}: ${actionText}`,
                currentItem
              );
            }
          });
        }
        
        // Salva lo stato attuale per il prossimo confronto
        localStorage.setItem('previousEquipmentState', JSON.stringify(equipmentData));
        
        // Controlla attrezzature in manutenzione
        const maintenanceItems = equipmentData.filter(item => item.stato === 'manutenzione');
        if (maintenanceItems.length > 0) {
          maintenanceItems.forEach(item => {
            generateNotification(
              'warning',
              'Attrezzatura in Manutenzione',
              `${item.nome} è attualmente in manutenzione`,
              item
            );
          });
        }
        
        // Controlla attrezzature con bassa disponibilità
        const lowAvailability = equipmentData.filter(item => 
          item.stato === 'in_uso' && item.dataUltimoUtilizzo
        );
        
        if (lowAvailability.length > equipmentData.length * 0.8) {
          generateNotification(
            'info',
            'Alta Domanda',
            `${lowAvailability.length} attrezzature sono attualmente in uso`
          );
        }
        
      } catch (error) {
        generateNotification(
          'error',
          'Errore Sistema',
          'Errore nel caricamento dei dati delle attrezzature'
        );
      }
    }
  }, [realTimeData]); // Monitora i cambiamenti dei dati real-time

  // Monitoraggio notifiche prenotazioni
  useEffect(() => {
    const checkBookingNotifications = () => {
      const bookingNotifications = JSON.parse(localStorage.getItem('bookingNotifications') || '[]');
      
      // Filtra solo le notifiche non lette
      const unreadBookingNotifications = bookingNotifications.filter(notification => !notification.read);
      
      // Integra le notifiche delle prenotazioni con il sistema esistente
      unreadBookingNotifications.forEach(bookingNotification => {
        // Verifica se la notifica non è già stata aggiunta
        const existingNotification = notifications.find(n => n.id === bookingNotification.id);
        
        if (!existingNotification) {
          // Aggiungi la notifica al sistema esistente
          const dashboardNotification = {
            id: bookingNotification.id,
            type: bookingNotification.type,
            title: bookingNotification.title,
            message: bookingNotification.message,
            equipment: bookingNotification.equipmentName,
            timestamp: new Date(bookingNotification.timestamp),
            read: false,
            category: 'booking',
            bookingId: bookingNotification.bookingId,
            userName: bookingNotification.userName
          };
          
          setNotifications(prev => [dashboardNotification, ...prev.slice(0, 9)]);
          setNotificationCount(prev => prev + 1);
          
          // Marca la notifica come letta nel localStorage delle prenotazioni
          const updatedBookingNotifications = bookingNotifications.map(n => 
            n.id === bookingNotification.id ? { ...n, read: true } : n
          );
          localStorage.setItem('bookingNotifications', JSON.stringify(updatedBookingNotifications));
        }
      });
    };
    
    // Controlla le notifiche delle prenotazioni all'avvio
    checkBookingNotifications();
    
    // Controlla periodicamente per nuove notifiche delle prenotazioni
    const interval = setInterval(checkBookingNotifications, 5000); // Ogni 5 secondi
    
    return () => clearInterval(interval);
  }, []); // Esegui solo al mount del componente
  
  // Funzioni per gestire le azioni rapide
  const handleAddEquipment = () => {
    navigate('/attrezzature', { state: { openAddDialog: true } });
  };

  const handleSearchEquipment = () => {
    navigate('/attrezzature', { state: { focusSearch: true } });
  };

  const handleGenerateReport = () => {
    navigate('/report');
  };

  const handleOpenSettings = () => {
    setSettingsDialogOpen(true);
  };

  const handleCloseSettings = () => {
    setSettingsDialogOpen(false);
  };

  const handleSaveSettings = () => {
    // Qui potresti salvare le impostazioni nel localStorage o inviarle al server
    localStorage.setItem('dashboardSettings', JSON.stringify(settings));
    setSettingsDialogOpen(false);
    // Mostra un messaggio di successo
    console.log('Impostazioni salvate:', settings);
  };
  
  const handleToggleRealTime = () => {
    setIsRealTimeActive(!isRealTimeActive);
    if (!isRealTimeActive) {
      // Forza un aggiornamento immediato quando si riattiva
      fetchRealTimeData();
    }
  };
  
  const handleManualRefresh = () => {
    fetchRealTimeData();
  };
  
  // Funzione di test per simulare notifica prenotazione
  const testBookingNotification = () => {
    const testNotification = {
      id: `booking-test-${Date.now()}`,
      type: 'success',
      title: 'Test Notifica Prenotazione',
      message: 'La tua prenotazione per "Escavatore CAT 320" dal 25/01/2025 è stata approvata!',
      timestamp: new Date(),
      priority: 'medium',
      category: 'booking',
      bookingId: 'test-123',
      userId: 'user-1',
      userName: 'Mario Rossi',
      equipmentName: 'Escavatore CAT 320',
      actionRequired: false,
      read: false
    };
    
    // Salva nel localStorage
    const existingNotifications = JSON.parse(localStorage.getItem('bookingNotifications') || '[]');
    const updatedNotifications = [testNotification, ...existingNotifications];
    localStorage.setItem('bookingNotifications', JSON.stringify(updatedNotifications));
    
    console.log('Notifica di test creata:', testNotification);
  };

  const StatCard = ({ title, value, icon, color, subtitle, progress, trend }) => {
    const [isHovered, setIsHovered] = useState(false);
    
    return (
      <Card 
        className="interactive-element scale-in"
        role="region"
        aria-label={`Statistica: ${title}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        sx={{ 
          height: '100%', 
          position: 'relative', 
          overflow: 'hidden',
          background: `linear-gradient(135deg, ${color}08 0%, ${color}15 100%)`,
          border: `2px solid ${color}20`,
          borderRadius: 3,
          cursor: 'pointer',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isHovered ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)',
          boxShadow: isHovered 
            ? `0 20px 40px ${color}30, 0 0 0 1px ${color}40` 
            : `0 8px 25px ${color}15`,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: `linear-gradient(90deg, ${color} 0%, ${color}80 100%)`,
            transform: isHovered ? 'scaleX(1)' : 'scaleX(0)',
            transformOrigin: 'left',
            transition: 'transform 0.3s ease'
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            background: `radial-gradient(circle at 80% 20%, ${color}10 0%, transparent 50%)`,
            opacity: isHovered ? 1 : 0,
            transition: 'opacity 0.3s ease'
          }
        }}
      >
        <CardContent sx={{ position: 'relative', zIndex: 1, p: 3 }}>
          <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={2}>
            <Box flex={1}>
              <Typography 
                color="textSecondary" 
                gutterBottom 
                variant="body2"
                sx={{ 
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  fontSize: '0.75rem'
                }}
              >
                {title}
              </Typography>
              <Box display="flex" alignItems="baseline" gap={1}>
                <Typography 
                  variant="h3" 
                  component="div" 
                  fontWeight={800}
                  sx={{
                    background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontSize: isHovered ? '2.5rem' : '2.25rem',
                    transition: 'font-size 0.3s ease'
                  }}
                >
                  {value}
                </Typography>
                {trend && (
                  <Chip
                    label={trend > 0 ? `+${trend}%` : `${trend}%`}
                    size="small"
                    sx={{
                      bgcolor: trend > 0 ? '#10b98120' : '#ef444420',
                      color: trend > 0 ? '#10b981' : '#ef4444',
                      fontWeight: 600,
                      fontSize: '0.7rem'
                    }}
                  />
                )}
              </Box>
              {subtitle && (
                <Typography 
                  variant="body2" 
                  color="textSecondary"
                  sx={{ 
                    mt: 0.5,
                    fontWeight: 500,
                    opacity: 0.8
                  }}
                >
                  {subtitle}
                </Typography>
              )}
            </Box>
            <Box
              sx={{
                position: 'relative',
                transform: isHovered ? 'scale(1.1) rotate(5deg)' : 'scale(1) rotate(0deg)',
                transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
            >
              <Avatar
                sx={{
                  background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
                  width: 64,
                  height: 64,
                  boxShadow: `0 8px 25px ${color}40`,
                  border: '3px solid white',
                  '& .MuiSvgIcon-root': {
                    fontSize: '1.8rem'
                  }
                }}
              >
                {icon}
              </Avatar>
              {isHovered && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: -5,
                    right: -5,
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: 'pulse 2s infinite'
                  }}
                >
                  <Speed sx={{ fontSize: 12, color: 'white' }} />
                </Box>
              )}
            </Box>
          </Box>
          {progress !== undefined && (
            <Box mt={2}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="caption" color="textSecondary" fontWeight={600}>
                  Utilizzo
                </Typography>
                <Typography variant="caption" color={color} fontWeight={700}>
                  {progress}%
                </Typography>
              </Box>
              <Box
                sx={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: `${color}15`,
                  overflow: 'hidden',
                  position: 'relative'
                }}
              >
                <Box
                  sx={{
                    height: '100%',
                    width: `${progress}%`,
                    background: `linear-gradient(90deg, ${color} 0%, ${color}cc 100%)`,
                    borderRadius: 4,
                    transition: 'width 1s ease-in-out',
                    position: 'relative',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
                      animation: isHovered ? 'shimmer 1.5s infinite' : 'none'
                    }
                  }}
                />
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <Box className="fade-in container-fluid" sx={{ maxWidth: 'lg', mx: 'auto', mt: 4, mb: 4 }}>
      {/* Modern Header */}
      <Box 
        mb={4} 
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: 3,
          p: 4,
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
            opacity: 0.3
          }
        }}
      >
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={8}>
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <Box display="flex" alignItems="center" mb={1}>
                <DashboardIcon sx={{ mr: 2, fontSize: 32 }} />
                <Typography 
                  variant="h3" 
                  component="h1" 
                  fontWeight={700}
                  sx={{ 
                    background: 'linear-gradient(45deg, #ffffff 30%, #f0f8ff 90%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}
                >
                  Dashboard
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ opacity: 0.9, mb: 1 }}>
                Benvenuto, {user?.nome}! 👋
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.8 }}>
                Ecco una panoramica completa del tuo sistema di gestione attrezzature
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={2}>
                <Box display="flex" alignItems="center" sx={{ opacity: 0.7 }}>
                  <Timeline sx={{ mr: 1, fontSize: 16 }} />
                  <Typography variant="caption">
                    Ultimo aggiornamento: {new Date().toLocaleString('it-IT')}
                  </Typography>
                </Box>
                
                {/* Pulsante Notifiche Push */}
                <Box sx={{ position: 'relative' }}>
                  <IconButton
                    onClick={() => setShowNotifications(!showNotifications)}
                    sx={{
                      color: 'white',
                      bgcolor: 'rgba(255,255,255,0.1)',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255,255,255,0.2)'
                    }}
                  >
                    {notificationCount > 0 ? (
                      <NotificationsActive sx={{ fontSize: 20 }} />
                    ) : (
                      <Notifications sx={{ fontSize: 20 }} />
                    )}
                  </IconButton>
                  {notificationCount > 0 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: -5,
                        right: -5,
                        minWidth: 18,
                        height: 18,
                        borderRadius: '50%',
                        bgcolor: '#ff4444',
                        color: 'white',
                        fontSize: '0.7rem',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        animation: 'pulse 2s infinite'
                      }}
                    >
                      {notificationCount > 9 ? '9+' : notificationCount}
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <Typography 
                variant="h6" 
                gutterBottom 
                sx={{ 
                  color: 'white',
                  fontWeight: 600,
                  textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                }}
              >
                📊 Metriche Performance
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box 
                  sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    bgcolor: 'rgba(255,255,255,0.15)',
                    borderRadius: 1,
                    p: 1.5,
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: 'white',
                      fontWeight: 500,
                      textShadow: '0 1px 2px rgba(0,0,0,0.5)'
                    }}
                  >
                    Tempo Medio Utilizzo
                  </Typography>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      color: '#10b981',
                      fontWeight: 700,
                      textShadow: '0 1px 2px rgba(0,0,0,0.5)'
                    }}
                  >
                    {performanceMetrics.avgUsageTime}
                  </Typography>
                </Box>
                <Box 
                  sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    bgcolor: 'rgba(255,255,255,0.15)',
                    borderRadius: 1,
                    p: 1.5,
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: 'white',
                      fontWeight: 500,
                      textShadow: '0 1px 2px rgba(0,0,0,0.5)'
                    }}
                  >
                    Tasso Disponibilità
                  </Typography>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      color: '#3b82f6',
                      fontWeight: 700,
                      textShadow: '0 1px 2px rgba(0,0,0,0.5)'
                    }}
                  >
                    {performanceMetrics.availabilityRate}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* Statistiche principali */}
      <Grid container spacing={3} mb={4} className="grid-responsive">
        <Grid item xs={12} sm={6} md={3} className="full-width-mobile">
          <StatCard
            title="Totale Attrezzature"
            value={stats.totalEquipment}
            icon={<VideoLibrary />}
            color="#2563eb"
            subtitle="Inventario completo"
            trend={+5}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Disponibili"
            value={stats.availableEquipment}
            icon={<CheckCircle />}
            color="#10b981"
            subtitle="Pronte all'uso"
            progress={Math.round((stats.availableEquipment / stats.totalEquipment) * 100) || 0}
            trend={+12}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="In Uso"
            value={stats.inUseEquipment}
            icon={<Schedule />}
            color="#f59e0b"
            subtitle="Attualmente assegnate"
            progress={Math.round((stats.inUseEquipment / stats.totalEquipment) * 100) || 0}
            trend={-3}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Manutenzione"
            value={stats.maintenanceEquipment}
            icon={<Warning />}
            color="#ef4444"
            subtitle="Fuori servizio"
            progress={Math.round((stats.maintenanceEquipment / stats.totalEquipment) * 100) || 0}
            trend={0}
          />
        </Grid>
      </Grid>

      {/* Overview Section con Metriche Real-time */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
              color: 'white',
              borderRadius: 3,
              overflow: 'hidden',
              position: 'relative',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'url("data:image/svg+xml,%3Csvg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Cpath d="M20 20c0-11.046-8.954-20-20-20v20h20z"/%3E%3C/g%3E%3C/svg%3E")',
                opacity: 0.3
              }
            }}
          >
            <CardContent sx={{ p: 4, position: 'relative', zIndex: 1 }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Box>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    📊 Performance Overview
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    Monitoraggio in tempo reale delle metriche chiave
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: 2,
                    px: 2,
                    py: 1,
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: connectionStatus === 'connected' ? '#10b981' : 
                               connectionStatus === 'connecting' ? '#f59e0b' : '#ef4444',
                      animation: connectionStatus === 'connected' ? 'pulse 2s infinite' : 
                                connectionStatus === 'connecting' ? 'pulse 1s infinite' : 'none'
                    }}
                  />
                  <Typography variant="caption" fontWeight={600}>
                    {connectionStatus === 'connected' ? 'LIVE' : 
                     connectionStatus === 'connecting' ? 'SYNC' : 'OFFLINE'}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.7, fontSize: '0.7rem' }}>
                    {lastUpdate.toLocaleTimeString()}
                  </Typography>
                </Box>
              </Box>
              
              <Grid container spacing={3}>
                {/* Efficienza Sistema */}
                <Grid item xs={12} sm={6} md={3}>
                  <Box
                    sx={{
                      textAlign: 'center',
                      p: 2,
                      borderRadius: 2,
                      bgcolor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                        transform: 'translateY(-2px)'
                      }
                    }}
                  >
                    <Typography variant="h3" fontWeight={800} color="#10b981">
                      {Math.round(((stats.availableEquipment + stats.inUseEquipment) / stats.totalEquipment) * 100) || 0}%
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      Efficienza Sistema
                    </Typography>
                    <Box
                      sx={
                        {
                          mt: 1,
                          height: 4,
                          borderRadius: 2,
                          bgcolor: 'rgba(255, 255, 255, 0.1)',
                          overflow: 'hidden'
                        }
                      }
                    >
                      <Box
                        sx={{
                          height: '100%',
                          width: `${Math.round(((stats.availableEquipment + stats.inUseEquipment) / stats.totalEquipment) * 100) || 0}%`,
                          bgcolor: '#10b981',
                          transition: 'width 1s ease-in-out'
                        }}
                      />
                    </Box>
                  </Box>
                </Grid>
                
                {/* Tasso di Utilizzo */}
                <Grid item xs={12} sm={6} md={3}>
                  <Box
                    sx={{
                      textAlign: 'center',
                      p: 2,
                      borderRadius: 2,
                      bgcolor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                        transform: 'translateY(-2px)'
                      }
                    }}
                  >
                    <Typography variant="h3" fontWeight={800} color="#f59e0b">
                      {Math.round((stats.inUseEquipment / stats.totalEquipment) * 100) || 0}%
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      Tasso di Utilizzo
                    </Typography>
                    <Box
                      sx={{
                        mt: 1,
                        height: 4,
                        borderRadius: 2,
                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                        overflow: 'hidden'
                      }}
                    >
                      <Box
                        sx={{
                          height: '100%',
                          width: `${Math.round((stats.inUseEquipment / stats.totalEquipment) * 100) || 0}%`,
                          bgcolor: '#f59e0b',
                          transition: 'width 1s ease-in-out'
                        }}
                      />
                    </Box>
                  </Box>
                </Grid>
                
                {/* Disponibilità */}
                <Grid item xs={12} sm={6} md={3}>
                  <Box
                    sx={{
                      textAlign: 'center',
                      p: 2,
                      borderRadius: 2,
                      bgcolor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                        transform: 'translateY(-2px)'
                      }
                    }}
                  >
                    <Typography variant="h3" fontWeight={800} color="#2563eb">
                      {Math.round((stats.availableEquipment / stats.totalEquipment) * 100) || 0}%
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      Disponibilità
                    </Typography>
                    <Box
                      sx={{
                        mt: 1,
                        height: 4,
                        borderRadius: 2,
                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                        overflow: 'hidden'
                      }}
                    >
                      <Box
                        sx={{
                          height: '100%',
                          width: `${Math.round((stats.availableEquipment / stats.totalEquipment) * 100) || 0}%`,
                          bgcolor: '#2563eb',
                          transition: 'width 1s ease-in-out'
                        }}
                      />
                    </Box>
                  </Box>
                </Grid>
                
                {/* Status Generale */}
                <Grid item xs={12} sm={6} md={3}>
                  <Box
                    sx={{
                      textAlign: 'center',
                      p: 2,
                      borderRadius: 2,
                      bgcolor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                        transform: 'translateY(-2px)'
                      }
                    }}
                  >
                    <Typography variant="h3" fontWeight={800} color={stats.maintenanceEquipment > 0 ? '#ef4444' : '#10b981'}>
                      {stats.maintenanceEquipment > 0 ? '⚠️' : '✅'}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      Status Generale
                    </Typography>
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: '#374151',
                        fontWeight: 500,
                        display: 'block', 
                        mt: 0.5,
                        textShadow: '0 1px 2px rgba(255,255,255,0.8)'
                      }}
                    >
                      {stats.maintenanceEquipment > 0 ? 'Attenzione richiesta' : 'Tutto operativo'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
              
              {/* Indicatori di Performance */}
              <Box mt={3}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  🎯 Indicatori di Performance
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          bgcolor: '#10b98120',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <TrendingUp sx={{ color: '#10b981' }} />
                      </Box>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          Crescita Utilizzo
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.7 }}>
                          +12% rispetto al mese scorso
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          bgcolor: '#2563eb20',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Speed sx={{ color: '#2563eb' }} />
                      </Box>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          Tempo Medio Utilizzo
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.7 }}>
                          4.2 giorni per attrezzatura
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          bgcolor: '#f59e0b20',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <CheckCircle sx={{ color: '#f59e0b' }} />
                      </Box>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          Tasso di Soddisfazione
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.7 }}>
                          98.5% feedback positivi
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Grafici Moderni e Interattivi */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12}>
          <Typography 
            variant="h4" 
            fontWeight={700} 
            gutterBottom
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 3
            }}
          >
            📊 Analytics Dashboard
          </Typography>
        </Grid>
        
        {/* Distribuzione per categoria - Design Moderno */}
        <Grid item xs={12} lg={4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              position: 'relative',
              overflow: 'hidden',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: '0 20px 40px rgba(102, 126, 234, 0.3)'
              },
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="4"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
                opacity: 0.3
              }
            }}
          >
            <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography 
                  variant="h6" 
                  fontWeight={700}
                  sx={{
                    color: 'white',
                    textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                  }}
                >
                  🎯 Distribuzione Categorie
                </Typography>
                <Box
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.25)',
                    borderRadius: 2,
                    px: 2,
                    py: 0.5,
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <Typography 
                    variant="caption" 
                    fontWeight={600}
                    sx={{
                      color: 'white',
                      textShadow: '0 1px 2px rgba(0,0,0,0.3)'
                    }}
                  >
                    LIVE
                  </Typography>
                </Box>
              </Box>
              <Box height={280} sx={{ mb: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={equipmentByCategory}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={40}
                      dataKey="value"
                      label={false}
                      labelLine={false}
                      stroke="rgba(255,255,255,0.3)"
                      strokeWidth={2}
                    >
                      {equipmentByCategory.map((entry, index) => {
                        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
                        return (
                          <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                        );
                      })}
                    </Pie>
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        border: 'none',
                        borderRadius: '12px',
                        color: 'white',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              <Box>
                {equipmentByCategory.map((item, index) => {
                  const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
                  return (
                    <Box key={index} display="flex" alignItems="center" justifyContent="space-between" mb={1.5}>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Box
                          sx={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            bgcolor: colors[index % colors.length],
                            boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                          }}
                        />
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            color: 'white',
                            fontWeight: 500,
                            textShadow: '0 1px 2px rgba(0,0,0,0.3)'
                          }}
                        >
                          {item.name}
                        </Typography>
                      </Box>
                      <Typography 
                        variant="body2" 
                        fontWeight={700}
                        sx={{
                          color: 'white',
                          textShadow: '0 1px 2px rgba(0,0,0,0.3)'
                        }}
                      >
                        {item.value}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Utilizzo mensile - Design Moderno */}
        <Grid item xs={12} lg={4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              position: 'relative',
              overflow: 'hidden',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: '0 20px 40px rgba(240, 147, 251, 0.3)'
              },
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'url("data:image/svg+xml,%3Csvg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M20 20c0-11.046-8.954-20-20-20v20h20z"/%3E%3C/g%3E%3C/svg%3E")',
                opacity: 0.3
              }
            }}
          >
            <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6" fontWeight={700}>
                  📈 Utilizzo Mensile
                </Typography>
                <Box
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    borderRadius: 2,
                    px: 2,
                    py: 0.5
                  }}
                >
                  <Typography variant="caption" fontWeight={600}>
                    2024
                  </Typography>
                </Box>
              </Box>
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={usageData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.2)" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'white', fontSize: 12 }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'white', fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white'
                      }}
                    />
                    <Bar 
                      dataKey="utilizzo" 
                      fill="rgba(255, 255, 255, 0.8)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
              <Box mt={2}>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Media mensile: <strong>88%</strong>
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  +15% rispetto all'anno scorso
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Trend settimanale - Design Moderno */}
        <Grid item xs={12} lg={4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white',
              position: 'relative',
              overflow: 'hidden',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: '0 20px 40px rgba(79, 172, 254, 0.3)'
              },
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'url("data:image/svg+xml,%3Csvg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M0 0h20v20H0z"/%3E%3C/g%3E%3C/svg%3E")',
                opacity: 0.3
              }
            }}
          >
            <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6" fontWeight={700}>
                  📉 Trend Performance
                </Typography>
                <Box
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    borderRadius: 2,
                    px: 2,
                    py: 0.5
                  }}
                >
                  <Typography variant="caption" fontWeight={600}>
                    7D
                  </Typography>
                </Box>
              </Box>
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={usageData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.2)" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'white', fontSize: 12 }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'white', fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="utilizzo" 
                      stroke="rgba(255, 255, 255, 0.9)" 
                      strokeWidth={3}
                      dot={{ fill: 'white', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, fill: 'white' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
              <Box mt={2}>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Trend: <strong>↗️ Crescita</strong>
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  Performance ottimale questa settimana
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

       {/* Sezione Notifiche e Alerts */}
       <Grid container spacing={3} mb={4}>
         <Grid item xs={12} md={8}>
           <Card
             sx={{
               borderRadius: 3,
               background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
               border: '1px solid #e2e8f0',
               boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
               overflow: 'hidden'
             }}
           >
             <CardContent sx={{ p: 3 }}>
               <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                 <Typography variant="h6" fontWeight={700} color="#1e293b">
                   🔔 Notifiche e Alerts
                 </Typography>
                 <Box display="flex" gap={1}>
                   <Box
                     sx={{
                       bgcolor: '#ef444420',
                       color: '#ef4444',
                       px: 2,
                       py: 0.5,
                       borderRadius: 2,
                       fontSize: '0.75rem',
                       fontWeight: 600
                     }}
                   >
                     {urgentAlertsCount} Urgenti
                   </Box>
                   <Box
                     sx={{
                       bgcolor: '#f59e0b20',
                       color: '#f59e0b',
                       px: 2,
                       py: 0.5,
                       borderRadius: 2,
                       fontSize: '0.75rem',
                       fontWeight: 600
                     }}
                   >
                     {alerts.filter(alert => alert.priority === 'medium' && !alert.isRead).length} Medie
                   </Box>
                 </Box>
               </Box>
               
               <Box>
                 {/* Alert Urgente */}
                 <Box
                   sx={{
                     display: 'flex',
                     alignItems: 'center',
                     gap: 2,
                     p: 2,
                     mb: 2,
                     borderRadius: 2,
                     bgcolor: '#fef2f2',
                     border: '1px solid #fecaca',
                     transition: 'all 0.3s ease',
                     '&:hover': {
                       transform: 'translateX(4px)',
                       boxShadow: '0 4px 12px rgba(239, 68, 68, 0.15)'
                     }
                   }}
                 >
                   <Box
                     sx={{
                       width: 40,
                       height: 40,
                       borderRadius: '50%',
                       bgcolor: '#ef4444',
                       display: 'flex',
                       alignItems: 'center',
                       justifyContent: 'center',
                       animation: 'pulse 2s infinite'
                     }}
                   >
                     <Warning sx={{ color: 'white', fontSize: 20 }} />
                   </Box>
                   <Box flex={1}>
                     <Typography variant="body1" fontWeight={600} color="#dc2626">
                       Manutenzione Urgente Richiesta
                     </Typography>
                     <Typography variant="body2" sx={{ color: '#7f1d1d', fontWeight: 500 }}>
                       Camera Sony FX3 #001 - Problema al sensore rilevato
                     </Typography>
                     <Typography variant="caption" color="#991b1b">
                       2 minuti fa
                     </Typography>
                   </Box>
                   <Button
                     size="small"
                     variant="contained"
                     onClick={() => {
                       toast.info('Apertura modulo gestione manutenzione...');
                       // Qui si potrebbe aprire un modal o navigare alla pagina Equipment
                     }}
                     sx={{
                       bgcolor: '#ef4444',
                       '&:hover': { bgcolor: '#dc2626' },
                       borderRadius: 2,
                       py: 0.5,
                       px: 1.5,
                       fontSize: '0.75rem'
                     }}
                   >
                     Gestisci
                   </Button>
                 </Box>
                 
                 {/* Alert Medio */}
                 <Box
                   sx={{
                     display: 'flex',
                     alignItems: 'center',
                     gap: 2,
                     p: 2,
                     mb: 2,
                     borderRadius: 2,
                     bgcolor: '#fffbeb',
                     border: '1px solid #fed7aa',
                     transition: 'all 0.3s ease',
                     '&:hover': {
                       transform: 'translateX(4px)',
                       boxShadow: '0 4px 12px rgba(245, 158, 11, 0.15)'
                     }
                   }}
                 >
                   <Box
                     sx={{
                       width: 40,
                       height: 40,
                       borderRadius: '50%',
                       bgcolor: '#f59e0b',
                       display: 'flex',
                       alignItems: 'center',
                       justifyContent: 'center'
                     }}
                   >
                     <Schedule sx={{ color: 'white', fontSize: 20 }} />
                   </Box>
                   <Box flex={1}>
                     <Typography variant="body1" fontWeight={600} color="#d97706">
                       Scadenza Contratto Noleggio
                     </Typography>
                     <Typography variant="body2" sx={{ color: '#92400e', fontWeight: 500 }}>
                       Microfono Rode #005 - Scadenza tra 3 giorni
                     </Typography>
                     <Typography variant="caption" color="#a16207">
                       15 minuti fa
                     </Typography>
                   </Box>
                   <Button
                     size="small"
                     variant="outlined"
                     onClick={() => {
                       toast.info('Apertura procedura rinnovo contratto...');
                       // Qui si potrebbe aprire un modal per il rinnovo
                     }}
                     sx={{
                       borderColor: '#f59e0b',
                       color: '#f59e0b',
                       '&:hover': { bgcolor: '#f59e0b10' },
                       borderRadius: 2,
                       py: 0.5,
                       px: 1.5,
                       fontSize: '0.75rem'
                     }}
                   >
                     Rinnova
                   </Button>
                 </Box>
                 
                 {/* Alert Informativo */}
                 <Box
                   sx={{
                     display: 'flex',
                     alignItems: 'center',
                     gap: 2,
                     p: 2,
                     borderRadius: 2,
                     bgcolor: '#f0f9ff',
                     border: '1px solid #bae6fd',
                     transition: 'all 0.3s ease',
                     '&:hover': {
                       transform: 'translateX(4px)',
                       boxShadow: '0 4px 12px rgba(59, 130, 246, 0.15)'
                     }
                   }}
                 >
                   <Box
                     sx={{
                       width: 40,
                       height: 40,
                       borderRadius: '50%',
                       bgcolor: '#3b82f6',
                       display: 'flex',
                       alignItems: 'center',
                       justifyContent: 'center'
                     }}
                   >
                     <CheckCircle sx={{ color: 'white', fontSize: 20 }} />
                   </Box>
                   <Box flex={1}>
                     <Typography variant="body1" fontWeight={600} color="#1d4ed8">
                       Nuova Attrezzatura Disponibile
                     </Typography>
                     <Typography variant="body2" sx={{ color: '#1e40af', fontWeight: 500 }}>
                       Drone DJI Mini 3 Pro aggiunto all'inventario
                     </Typography>
                     <Typography variant="caption" color="#1e3a8a">
                       1 ora fa
                     </Typography>
                   </Box>
                   <Button
                     size="small"
                     variant="text"
                     onClick={() => {
                       toast.success('Navigazione alla sezione Equipment...');
                       // Qui si potrebbe navigare alla pagina Equipment
                     }}
                     sx={{
                       color: '#3b82f6',
                       '&:hover': { bgcolor: '#3b82f610' },
                       borderRadius: 2,
                       py: 0.5,
                       px: 1.5,
                       fontSize: '0.75rem'
                     }}
                   >
                     Visualizza
                   </Button>
                 </Box>
               </Box>
             </CardContent>
           </Card>
         </Grid>
         
         {/* Quick Actions Panel */}
         <Grid item xs={12} md={4}>
           <Card
             sx={{
               borderRadius: 3,
               background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
               color: 'white',
               height: 'fit-content'
             }}
           >
             <CardContent sx={{ p: 3 }}>
               <Typography variant="h6" fontWeight={700} gutterBottom>
                 ⚡ Azioni Rapide
               </Typography>
               
               <Box display="flex" flexDirection="column" gap={2}>
                 <Button
                   fullWidth
                   variant="contained"
                   startIcon={<Add />}
                   onClick={handleAddEquipment}
                   sx={{
                     bgcolor: '#10b981',
                     '&:hover': { bgcolor: '#059669' },
                     borderRadius: 2,
                     py: 0.8,
                     px: 2,
                     fontSize: '0.875rem',
                     justifyContent: 'flex-start'
                   }}
                 >
                   Aggiungi Attrezzatura
                 </Button>
                 
                 <Button
                   fullWidth
                   variant="outlined"
                   startIcon={<Search />}
                   onClick={handleSearchEquipment}
                   sx={{
                     borderColor: 'rgba(255, 255, 255, 0.3)',
                     color: 'white',
                     '&:hover': { 
                       borderColor: 'white',
                       bgcolor: 'rgba(255, 255, 255, 0.1)'
                     },
                     borderRadius: 2,
                     py: 0.8,
                     px: 2,
                     fontSize: '0.875rem',
                     justifyContent: 'flex-start'
                   }}
                 >
                   Cerca Attrezzatura
                 </Button>
                 
                 <Button
                   fullWidth
                   variant="outlined"
                   startIcon={<Analytics />}
                   onClick={handleGenerateReport}
                   sx={{
                     borderColor: 'rgba(255, 255, 255, 0.3)',
                     color: 'white',
                     '&:hover': { 
                       borderColor: 'white',
                       bgcolor: 'rgba(255, 255, 255, 0.1)'
                     },
                     borderRadius: 2,
                     py: 0.8,
                     px: 2,
                     fontSize: '0.875rem',
                     justifyContent: 'flex-start'
                   }}
                 >
                   Genera Report
                 </Button>
                 
                 <Button
                   fullWidth
                   variant="outlined"
                   startIcon={<Settings />}
                   onClick={handleOpenSettings}
                   sx={{
                     borderColor: 'rgba(255, 255, 255, 0.3)',
                     color: 'white',
                     '&:hover': { 
                       borderColor: 'white',
                       bgcolor: 'rgba(255, 255, 255, 0.1)'
                     },
                     borderRadius: 2,
                     py: 0.8,
                     px: 2,
                     fontSize: '0.875rem',
                     justifyContent: 'flex-start'
                   }}
                 >
                   Impostazioni
                 </Button>
                 
                 <Button
                   fullWidth
                   variant="contained"
                   startIcon={<Notifications />}
                   onClick={() => setMessagingSystemOpen(true)}
                   sx={{
                     bgcolor: '#3b82f6',
                     '&:hover': { bgcolor: '#2563eb' },
                     borderRadius: 2,
                     py: 0.8,
                     px: 2,
                     fontSize: '0.875rem',
                     justifyContent: 'flex-start'
                   }}
                 >
                   Sistema Messaggi
                 </Button>
                 
                 <Button
                   fullWidth
                   variant="outlined"
                   startIcon={<Notifications />}
                   onClick={testBookingNotification}
                   sx={{
                     borderColor: 'rgba(255, 255, 255, 0.3)',
                     color: 'white',
                     '&:hover': { 
                       borderColor: 'white',
                       bgcolor: 'rgba(255, 255, 255, 0.1)'
                     },
                     borderRadius: 2,
                     py: 0.8,
                     px: 2,
                     fontSize: '0.875rem',
                     justifyContent: 'flex-start'
                   }}
                 >
                   Test Notifica
                 </Button>
                 
                 <Box display="flex" gap={1}>
                   <Button
                     fullWidth
                     variant={isRealTimeActive ? "contained" : "outlined"}
                     startIcon={isRealTimeActive ? <Speed /> : <Speed />}
                     onClick={handleToggleRealTime}
                     sx={{
                       bgcolor: isRealTimeActive ? '#10b981' : 'transparent',
                       borderColor: isRealTimeActive ? '#10b981' : 'rgba(255, 255, 255, 0.3)',
                       color: 'white',
                       '&:hover': { 
                         bgcolor: isRealTimeActive ? '#059669' : 'rgba(255, 255, 255, 0.1)',
                         borderColor: 'white'
                       },
                       borderRadius: 2,
                       py: 0.8,
                       px: 2,
                       fontSize: '0.75rem',
                       justifyContent: 'center',
                       flex: 1
                     }}
                   >
                     {isRealTimeActive ? 'Real-Time ON' : 'Real-Time OFF'}
                   </Button>
                   
                   <IconButton
                     onClick={handleManualRefresh}
                     disabled={connectionStatus === 'connecting'}
                     sx={{
                       bgcolor: 'rgba(255, 255, 255, 0.1)',
                       color: 'white',
                       '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.2)' },
                       '&:disabled': { opacity: 0.5 }
                     }}
                   >
                     <Notifications sx={{ fontSize: 18 }} />
                   </IconButton>
                 </Box>
               </Box>
               
               <Box mt={3} p={2} borderRadius={2} bgcolor="rgba(255, 255, 255, 0.1)">
                 <Typography variant="body2" fontWeight={600} gutterBottom>
                   💡 Suggerimento del giorno
                 </Typography>
                 <Typography variant="caption" sx={{ opacity: 0.8 }}>
                   Utilizza i filtri avanzati nei report per analisi più dettagliate delle performance.
                 </Typography>
               </Box>
             </CardContent>
           </Card>
         </Grid>
       </Grid>

       <Grid container spacing={3} className="slide-in-left grid-responsive stack-mobile">

        {/* Timeline Attività Recenti */}
        <Grid item xs={12} md={4} className="full-width-mobile">
          <Card 
            className="interactive-element"
            sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              borderRadius: '20px',
              boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              position: 'relative',
              overflow: 'hidden',
              '&:hover': {
                transform: 'translateY(-5px)',
                boxShadow: '0 20px 40px rgba(102, 126, 234, 0.4)',
              },
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(45deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
                pointerEvents: 'none',
              }
            }}
          >
            <CardContent sx={{ position: 'relative', zIndex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Timeline sx={{ color: '#fff', mr: 2, fontSize: 28 }} />
                <Typography 
                  variant="h5" 
                  sx={{ 
                    color: '#fff',
                    fontWeight: 700,
                    background: 'linear-gradient(45deg, #fff 30%, #f0f8ff 90%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}
                >
                  Timeline Attività
                </Typography>
                <Chip 
                  label={connectionStatus === 'connected' ? 'LIVE' : 
                         connectionStatus === 'connecting' ? 'SYNC' : 'OFFLINE'} 
                  size="small" 
                  sx={{ 
                    ml: 'auto',
                    backgroundColor: connectionStatus === 'connected' ? '#4ade80' : 
                                   connectionStatus === 'connecting' ? '#f59e0b' : '#ef4444',
                    color: '#fff',
                    fontWeight: 600,
                    animation: connectionStatus === 'connected' ? 'pulse 2s infinite' : 
                              connectionStatus === 'connecting' ? 'pulse 1s infinite' : 'none'
                  }} 
                />
              </Box>
              
              <Box 
                sx={{ 
                  position: 'relative',
                  maxHeight: '400px', // Altezza fissa per contenere circa 5 elementi
                  overflowY: 'auto',
                  overflowX: 'hidden',
                  pr: 1, // Padding per la scrollbar
                  '&::-webkit-scrollbar': {
                    width: '6px'
                  },
                  '&::-webkit-scrollbar-track': {
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '3px'
                  },
                  '&::-webkit-scrollbar-thumb': {
                    background: 'rgba(255, 255, 255, 0.3)',
                    borderRadius: '3px',
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.5)'
                    }
                  }
                }}
              >
                {/* Timeline Line */}
                <Box 
                  sx={{
                    position: 'absolute',
                    left: '20px',
                    top: '10px',
                    bottom: '10px',
                    width: '2px',
                    background: 'linear-gradient(to bottom, #4ade80, #06b6d4, #8b5cf6)',
                    borderRadius: '1px',
                    zIndex: 1
                  }}
                />
                
                {recentActivity.map((activity, index) => {
                  const isPrelievo = activity.action === 'Prelievo';
                  const timeAgo = Math.floor((Date.now() - new Date(activity.timestamp).getTime()) / (1000 * 60));
                  
                  return (
                    <Box 
                      key={activity.id}
                      sx={{
                        position: 'relative',
                        pl: 6,
                        pb: index < recentActivity.length - 1 ? 3 : 0,
                        '&:hover': {
                          '& .timeline-content': {
                            transform: 'translateX(5px)',
                            backgroundColor: 'rgba(255, 255, 255, 0.15)'
                          }
                        }
                      }}
                    >
                      {/* Timeline Dot */}
                      <Box 
                        sx={{
                          position: 'absolute',
                          left: '11px',
                          top: '8px',
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          backgroundColor: isPrelievo ? '#f59e0b' : '#10b981',
                          border: '3px solid #fff',
                          boxShadow: '0 0 0 3px rgba(255, 255, 255, 0.3)',
                          zIndex: 2
                        }}
                      />
                      
                      {/* Content */}
                      <Box 
                        className="timeline-content"
                        sx={{
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          borderRadius: '12px',
                          p: 2,
                          backdropFilter: 'blur(10px)',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          {isPrelievo ? 
                            <TrendingUp sx={{ color: '#fbbf24', mr: 1, fontSize: 20 }} /> : 
                            <CheckCircle sx={{ color: '#34d399', mr: 1, fontSize: 20 }} />
                          }
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: '#fff',
                              fontWeight: 600,
                              flex: 1
                            }}
                          >
                            {activity.action}: {activity.equipment}
                          </Typography>
                          <Chip 
                            label={`${timeAgo}m fa`}
                            size="small"
                            sx={{
                              backgroundColor: 'rgba(255, 255, 255, 0.2)',
                              color: '#fff',
                              fontSize: '0.7rem',
                              height: '20px'
                            }}
                          />
                        </Box>
                        
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            color: 'rgba(255, 255, 255, 0.8)',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                        >
                          <Avatar 
                            sx={{ 
                              width: 16, 
                              height: 16, 
                              mr: 1, 
                              fontSize: '0.7rem',
                              backgroundColor: 'rgba(255, 255, 255, 0.3)'
                            }}
                          >
                            {activity.user.charAt(0)}
                          </Avatar>
                          {activity.user} • {new Date(activity.timestamp).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
              
              {/* Indicatore scroll se ci sono più di 5 attività */}
              {recentActivity.length > 5 && (
                <Box 
                  sx={{ 
                    mt: 2, 
                    display: 'flex', 
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.75rem',
                    animation: 'pulse 2s infinite'
                  }}
                >
                  <KeyboardArrowDown sx={{ fontSize: 16, mr: 0.5 }} />
                  Scorri per vedere altre {recentActivity.length - 5} attività
                  <KeyboardArrowDown sx={{ fontSize: 16, ml: 0.5 }} />
                </Box>
              )}
              
              {/* Footer */}
              <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid rgba(255, 255, 255, 0.2)' }}>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    color: 'rgba(255, 255, 255, 0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Schedule sx={{ mr: 1, fontSize: 16 }} />
                  Aggiornamento automatico ogni 30 secondi
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Sezione Azioni Specifiche per Ruolo */}
        {selectedEquipment && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Azioni per {selectedEquipment.nome}
                </Typography>
                
                <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
                  {isOperator() && <Tab label="Azioni Operatore" />}
                  {isAdmin() && <Tab label="Pannello Amministratore" />}
                </Tabs>

                {/* Tab Operatore */}
                {activeTab === 0 && isOperator() && (
                  <Box sx={{ mt: 2 }}>
                    <OperatorActions equipment={selectedEquipment} />
                  </Box>
                )}

                {/* Tab Amministratore */}
                {((activeTab === 0 && isAdmin() && !isOperator()) || (activeTab === 1 && isAdmin())) && (
                  <Box sx={{ mt: 2 }}>
                    <AdminActions equipment={selectedEquipment} />
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
      
      {/* Sistema di Messaggistica Interno */}
      <InternalMessagingSystem 
        open={messagingSystemOpen} 
        onClose={() => setMessagingSystemOpen(false)} 
      />
      
      {/* Sistema di Notifiche */}
      {showNotifications && (
        <NotificationDropdown 
          notifications={notifications}
          onClose={() => setShowNotifications(false)}
          onDismissNotification={(id) => {
            setNotifications(prev => prev.filter(n => n.id !== id));
            setNotificationCount(prev => Math.max(0, prev - 1));
          }}
        />
      )}
    </Box>
  );
};

export default Dashboard;