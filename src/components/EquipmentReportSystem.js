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
  LinearProgress,
  Tabs,
  Tab,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Switch,
  FormControlLabel,
  InputAdornment,
  CircularProgress,
  Checkbox,
  FormGroup,
  RadioGroup,
  Radio,
  Slider,
  Stepper,
  Step,
  StepLabel,
  StepContent
} from '@mui/material';
import {
  Assessment as ReportIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  Timeline as TimelineIcon,
  Download as DownloadIcon,
  Email as EmailIcon,
  Schedule as ScheduleIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
  Close as CloseIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Share as ShareIcon,
  Print as PrintIcon,
  Save as SaveIcon,
  FilterList as FilterIcon,
  DateRange as DateRangeIcon,
  Category as CategoryIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  Euro as EuroIcon,
  AccessTime as TimeIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  CalendarToday as CalendarIcon,
  Notifications as NotificationsIcon,
  ExpandMore as ExpandMoreIcon,
  Search as SearchIcon,
  Sort as SortIcon,
  CloudDownload as CloudDownloadIcon,
  CloudUpload as CloudUploadIcon,
  Dashboard as DashboardIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';
import { format, addDays, subDays, startOfMonth, endOfMonth, startOfYear, endOfYear, differenceInDays } from 'date-fns';
import { it } from 'date-fns/locale';

const EquipmentReportSystem = ({ equipment = [], open, onClose, currentUser }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [reports, setReports] = useState([]);
  const [reportTemplates, setReportTemplates] = useState([]);
  const [scheduledReports, setScheduledReports] = useState([]);
  const [reportSettings, setReportSettings] = useState({});
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  
  const [newReport, setNewReport] = useState({
    name: '',
    type: 'usage',
    description: '',
    dateRange: 'last_month',
    customStartDate: '',
    customEndDate: '',
    equipmentFilter: 'all',
    selectedEquipment: [],
    categoryFilter: 'all',
    selectedCategories: [],
    includeCharts: true,
    includeDetails: true,
    includeSummary: true,
    format: 'pdf',
    emailRecipients: [],
    autoGenerate: false
  });
  
  const [scheduleConfig, setScheduleConfig] = useState({
    reportId: '',
    frequency: 'monthly',
    dayOfWeek: 1,
    dayOfMonth: 1,
    time: '09:00',
    recipients: [],
    active: true,
    lastRun: null,
    nextRun: null
  });

  // Tipi di report disponibili
  const reportTypes = [
    {
      id: 'usage',
      name: 'Report Utilizzo',
      description: 'Statistiche di utilizzo delle attrezzature',
      icon: <TimelineIcon />,
      color: 'primary'
    },
    {
      id: 'performance',
      name: 'Report Performance',
      description: 'Analisi delle performance e efficienza',
      icon: <TrendingUpIcon />,
      color: 'success'
    },
    {
      id: 'maintenance',
      name: 'Report Manutenzione',
      description: 'Stato manutenzioni e interventi',
      icon: <SettingsIcon />,
      color: 'warning'
    },
    {
      id: 'financial',
      name: 'Report Finanziario',
      description: 'Costi, ricavi e analisi economiche',
      icon: <EuroIcon />,
      color: 'info'
    },
    {
      id: 'inventory',
      name: 'Report Inventario',
      description: 'Stato scorte e movimenti',
      icon: <BusinessIcon />,
      color: 'secondary'
    },
    {
      id: 'custom',
      name: 'Report Personalizzato',
      description: 'Report con parametri personalizzati',
      icon: <DashboardIcon />,
      color: 'default'
    }
  ];

  // Carica dati dal localStorage
  useEffect(() => {
    const loadData = () => {
      // Carica report salvati
      const savedReports = localStorage.getItem('equipmentReports');
      if (savedReports) {
        try {
          const parsed = JSON.parse(savedReports);
          setReports(parsed.map(report => ({
            ...report,
            createdAt: new Date(report.createdAt),
            generatedAt: report.generatedAt ? new Date(report.generatedAt) : null
          })));
        } catch (error) {
          console.error('Errore nel caricamento report:', error);
        }
      }
      
      // Carica template
      const savedTemplates = localStorage.getItem('reportTemplates');
      if (savedTemplates) {
        try {
          setReportTemplates(JSON.parse(savedTemplates));
        } catch (error) {
          console.error('Errore nel caricamento template:', error);
        }
      }
      
      // Carica report programmati
      const savedScheduled = localStorage.getItem('scheduledReports');
      if (savedScheduled) {
        try {
          const parsed = JSON.parse(savedScheduled);
          setScheduledReports(parsed.map(schedule => ({
            ...schedule,
            lastRun: schedule.lastRun ? new Date(schedule.lastRun) : null,
            nextRun: schedule.nextRun ? new Date(schedule.nextRun) : null,
            createdAt: new Date(schedule.createdAt)
          })));
        } catch (error) {
          console.error('Errore nel caricamento report programmati:', error);
        }
      }
      
      // Carica impostazioni
      const savedSettings = localStorage.getItem('reportSettings');
      if (savedSettings) {
        try {
          setReportSettings(JSON.parse(savedSettings));
        } catch (error) {
          console.error('Errore nel caricamento impostazioni:', error);
        }
      }
    };
    
    loadData();
  }, []);

  // Genera dati di esempio
  const generateSampleData = () => {
    // Report di esempio
    const sampleReports = [
      {
        id: 'report1',
        name: 'Report Utilizzo Mensile - Dicembre 2024',
        type: 'usage',
        description: 'Analisi utilizzo attrezzature per il mese di dicembre',
        status: 'completed',
        progress: 100,
        createdAt: subDays(new Date(), 2),
        generatedAt: subDays(new Date(), 2),
        createdBy: currentUser?.name || 'Utente Corrente',
        fileSize: '2.4 MB',
        format: 'pdf',
        downloadUrl: '#',
        summary: {
          totalEquipment: equipment.length,
          activeEquipment: Math.floor(equipment.length * 0.8),
          totalUsageHours: 1250,
          averageUsage: 85,
          topPerformer: equipment[0]?.nome || 'N/A'
        }
      },
      {
        id: 'report2',
        name: 'Report Performance Q4 2024',
        type: 'performance',
        description: 'Analisi performance trimestrale',
        status: 'completed',
        progress: 100,
        createdAt: subDays(new Date(), 7),
        generatedAt: subDays(new Date(), 7),
        createdBy: currentUser?.name || 'Utente Corrente',
        fileSize: '3.1 MB',
        format: 'pdf',
        downloadUrl: '#',
        summary: {
          efficiency: 92,
          downtime: 8,
          maintenanceCompliance: 95,
          costSavings: 15000
        }
      },
      {
        id: 'report3',
        name: 'Report Manutenzione Gennaio 2025',
        type: 'maintenance',
        description: 'Stato manutenzioni programmate',
        status: 'generating',
        progress: 65,
        createdAt: new Date(),
        generatedAt: null,
        createdBy: currentUser?.name || 'Utente Corrente',
        fileSize: null,
        format: 'excel',
        downloadUrl: null
      }
    ];
    
    // Template di esempio
    const sampleTemplates = [
      {
        id: 'template1',
        name: 'Template Utilizzo Standard',
        type: 'usage',
        description: 'Template standard per report di utilizzo mensile',
        config: {
          dateRange: 'last_month',
          includeCharts: true,
          includeDetails: true,
          format: 'pdf'
        },
        createdAt: new Date(),
        createdBy: currentUser?.name || 'Utente Corrente',
        usageCount: 5
      },
      {
        id: 'template2',
        name: 'Template Performance Trimestrale',
        type: 'performance',
        description: 'Template per analisi performance trimestrale',
        config: {
          dateRange: 'last_quarter',
          includeCharts: true,
          includeDetails: false,
          format: 'pdf'
        },
        createdAt: new Date(),
        createdBy: currentUser?.name || 'Utente Corrente',
        usageCount: 2
      }
    ];
    
    // Report programmati di esempio
    const sampleScheduled = [
      {
        id: 'schedule1',
        name: 'Report Utilizzo Mensile Automatico',
        reportType: 'usage',
        frequency: 'monthly',
        dayOfMonth: 1,
        time: '09:00',
        recipients: ['manager@company.com', 'admin@company.com'],
        active: true,
        lastRun: subDays(new Date(), 30),
        nextRun: addDays(new Date(), 1),
        createdAt: subDays(new Date(), 90),
        createdBy: currentUser?.name || 'Utente Corrente',
        runCount: 3
      },
      {
        id: 'schedule2',
        name: 'Report Performance Settimanale',
        reportType: 'performance',
        frequency: 'weekly',
        dayOfWeek: 1,
        time: '08:00',
        recipients: ['operations@company.com'],
        active: true,
        lastRun: subDays(new Date(), 7),
        nextRun: addDays(new Date(), 0),
        createdAt: subDays(new Date(), 60),
        createdBy: currentUser?.name || 'Utente Corrente',
        runCount: 8
      }
    ];
    
    // Impostazioni di esempio
    const sampleSettings = {
      defaultFormat: 'pdf',
      autoEmailEnabled: true,
      defaultRecipients: ['reports@company.com'],
      retentionDays: 90,
      maxFileSize: 50, // MB
      enableScheduling: true,
      timezone: 'Europe/Rome',
      dateFormat: 'dd/MM/yyyy',
      currency: 'EUR',
      companyLogo: true,
      watermark: false
    };
    
    setReports(sampleReports);
    setReportTemplates(sampleTemplates);
    setScheduledReports(sampleScheduled);
    setReportSettings(sampleSettings);
    
    // Salva nel localStorage
    localStorage.setItem('equipmentReports', JSON.stringify(sampleReports));
    localStorage.setItem('reportTemplates', JSON.stringify(sampleTemplates));
    localStorage.setItem('scheduledReports', JSON.stringify(sampleScheduled));
    localStorage.setItem('reportSettings', JSON.stringify(sampleSettings));
    
    setSnackbar({
      open: true,
      message: 'Dati di esempio generati con successo',
      severity: 'success'
    });
  };

  // Genera report
  const generateReport = async () => {
    if (!newReport.name.trim()) {
      setSnackbar({ open: true, message: 'Nome report obbligatorio', severity: 'error' });
      return;
    }
    
    setIsGenerating(true);
    
    // Simula generazione report
    const report = {
      id: `report-${Date.now()}`,
      name: newReport.name,
      type: newReport.type,
      description: newReport.description,
      status: 'generating',
      progress: 0,
      createdAt: new Date(),
      generatedAt: null,
      createdBy: currentUser?.name || 'Utente Corrente',
      fileSize: null,
      format: newReport.format,
      downloadUrl: null,
      config: { ...newReport }
    };
    
    const updatedReports = [report, ...reports];
    setReports(updatedReports);
    localStorage.setItem('equipmentReports', JSON.stringify(updatedReports));
    
    // Simula progresso generazione
    let progress = 0;
    const progressInterval = setInterval(() => {
      progress += Math.random() * 20;
      if (progress >= 100) {
        progress = 100;
        clearInterval(progressInterval);
        
        // Completa il report
        const completedReport = {
          ...report,
          status: 'completed',
          progress: 100,
          generatedAt: new Date(),
          fileSize: `${(Math.random() * 5 + 1).toFixed(1)} MB`,
          downloadUrl: '#'
        };
        
        const finalReports = updatedReports.map(r => 
          r.id === report.id ? completedReport : r
        );
        
        setReports(finalReports);
        localStorage.setItem('equipmentReports', JSON.stringify(finalReports));
        setIsGenerating(false);
        
        setSnackbar({
          open: true,
          message: `Report "${newReport.name}" generato con successo`,
          severity: 'success'
        });
      } else {
        const progressReports = updatedReports.map(r => 
          r.id === report.id ? { ...r, progress } : r
        );
        setReports(progressReports);
      }
    }, 500);
    
    setShowCreateDialog(false);
    setNewReport({
      name: '',
      type: 'usage',
      description: '',
      dateRange: 'last_month',
      customStartDate: '',
      customEndDate: '',
      equipmentFilter: 'all',
      selectedEquipment: [],
      categoryFilter: 'all',
      selectedCategories: [],
      includeCharts: true,
      includeDetails: true,
      includeSummary: true,
      format: 'pdf',
      emailRecipients: [],
      autoGenerate: false
    });
  };

  // Programma report
  const scheduleReport = () => {
    if (!scheduleConfig.reportId) {
      setSnackbar({ open: true, message: 'Seleziona un tipo di report', severity: 'error' });
      return;
    }
    
    const schedule = {
      id: `schedule-${Date.now()}`,
      name: `${reportTypes.find(t => t.id === scheduleConfig.reportId)?.name} Automatico`,
      reportType: scheduleConfig.reportId,
      frequency: scheduleConfig.frequency,
      dayOfWeek: scheduleConfig.dayOfWeek,
      dayOfMonth: scheduleConfig.dayOfMonth,
      time: scheduleConfig.time,
      recipients: scheduleConfig.recipients,
      active: scheduleConfig.active,
      lastRun: null,
      nextRun: calculateNextRun(scheduleConfig),
      createdAt: new Date(),
      createdBy: currentUser?.name || 'Utente Corrente',
      runCount: 0
    };
    
    const updatedScheduled = [...scheduledReports, schedule];
    setScheduledReports(updatedScheduled);
    localStorage.setItem('scheduledReports', JSON.stringify(updatedScheduled));
    
    setShowScheduleDialog(false);
    setScheduleConfig({
      reportId: '',
      frequency: 'monthly',
      dayOfWeek: 1,
      dayOfMonth: 1,
      time: '09:00',
      recipients: [],
      active: true,
      lastRun: null,
      nextRun: null
    });
    
    setSnackbar({
      open: true,
      message: 'Report programmato con successo',
      severity: 'success'
    });
  };

  // Calcola prossima esecuzione
  const calculateNextRun = (config) => {
    const now = new Date();
    let nextRun = new Date(now);
    
    switch (config.frequency) {
      case 'daily':
        nextRun = addDays(now, 1);
        break;
      case 'weekly':
        const daysUntilNext = (config.dayOfWeek - now.getDay() + 7) % 7;
        nextRun = addDays(now, daysUntilNext || 7);
        break;
      case 'monthly':
        nextRun.setDate(config.dayOfMonth);
        if (nextRun <= now) {
          nextRun.setMonth(nextRun.getMonth() + 1);
        }
        break;
    }
    
    const [hours, minutes] = config.time.split(':');
    nextRun.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    return nextRun;
  };

  // Filtra report
  const getFilteredReports = () => {
    let filtered = [...reports];
    
    if (searchTerm) {
      filtered = filtered.filter(report =>
        report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterType !== 'all') {
      filtered = filtered.filter(report => report.type === filterType);
    }
    
    switch (sortBy) {
      case 'date':
        filtered.sort((a, b) => b.createdAt - a.createdAt);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'type':
        filtered.sort((a, b) => a.type.localeCompare(b.type));
        break;
      case 'status':
        filtered.sort((a, b) => a.status.localeCompare(b.status));
        break;
    }
    
    return filtered;
  };

  // Statistiche report
  const getReportStats = () => {
    const totalReports = reports.length;
    const completedReports = reports.filter(r => r.status === 'completed').length;
    const generatingReports = reports.filter(r => r.status === 'generating').length;
    const scheduledCount = scheduledReports.filter(s => s.active).length;
    const totalSize = reports
      .filter(r => r.fileSize)
      .reduce((sum, r) => sum + parseFloat(r.fileSize), 0);
    
    return {
      totalReports,
      completedReports,
      generatingReports,
      scheduledCount,
      totalSize: totalSize.toFixed(1)
    };
  };

  const stats = getReportStats();
  const filteredReports = getFilteredReports();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ReportIcon color="primary" />
            <Typography variant="h6">Sistema Report Automatici</Typography>
            <Badge badgeContent={stats.generatingReports} color="warning" />
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              onClick={generateSampleData}
              startIcon={<AddIcon />}
            >
              Genera Dati
            </Button>
            <IconButton onClick={() => setShowSettingsDialog(true)}>
              <SettingsIcon />
            </IconButton>
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Dashboard" icon={<DashboardIcon />} />
            <Tab label="Report" icon={<ReportIcon />} />
            <Tab label="Template" icon={<SaveIcon />} />
            <Tab label="Programmati" icon={<ScheduleIcon />} />
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Tab Dashboard */}
          {activeTab === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Panoramica Report
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={2.4}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="primary">
                          {stats.totalReports}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Report Totali
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={2.4}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="success.main">
                          {stats.completedReports}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Completati
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={2.4}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="warning.main">
                          {stats.generatingReports}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          In Generazione
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={2.4}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="info.main">
                          {stats.scheduledCount}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Programmati
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={2.4}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="secondary.main">
                          {stats.totalSize} MB
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Spazio Utilizzato
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Tipi di Report Disponibili
                    </Typography>
                    <Grid container spacing={2}>
                      {reportTypes.map((type) => (
                        <Grid item xs={12} sm={6} key={type.id}>
                          <Paper 
                            sx={{ 
                              p: 2, 
                              cursor: 'pointer',
                              '&:hover': { bgcolor: 'action.hover' }
                            }}
                            onClick={() => {
                              setNewReport({ ...newReport, type: type.id });
                              setShowCreateDialog(true);
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                              {type.icon}
                              <Typography variant="subtitle2">
                                {type.name}
                              </Typography>
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                              {type.description}
                            </Typography>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Report Recenti
                    </Typography>
                    {reports.length === 0 ? (
                      <Alert severity="info">
                        Nessun report generato. Crea il primo report.
                      </Alert>
                    ) : (
                      <List>
                        {reports.slice(0, 5).map((report) => (
                          <ListItem key={report.id}>
                            <ListItemIcon>
                              {reportTypes.find(t => t.id === report.type)?.icon}
                            </ListItemIcon>
                            <ListItemText
                              primary={report.name}
                              secondary={
                                <Box>
                                  <Typography variant="caption" display="block">
                                    {format(report.createdAt, 'dd/MM/yyyy HH:mm', { locale: it })}
                                  </Typography>
                                  {report.status === 'generating' && (
                                    <LinearProgress 
                                      variant="determinate" 
                                      value={report.progress} 
                                      sx={{ mt: 1 }}
                                    />
                                  )}
                                </Box>
                              }
                            />
                            <ListItemSecondaryAction>
                              <Chip 
                                label={report.status}
                                color={
                                  report.status === 'completed' ? 'success' :
                                  report.status === 'generating' ? 'warning' : 'default'
                                }
                                size="small"
                              />
                            </ListItemSecondaryAction>
                          </ListItem>
                        ))}
                      </List>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Tab Report */}
          {activeTab === 1 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Report Generati ({filteredReports.length})
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField
                    size="small"
                    placeholder="Cerca report..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: <SearchIcon />
                    }}
                  />
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Tipo</InputLabel>
                    <Select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                    >
                      <MenuItem value="all">Tutti</MenuItem>
                      {reportTypes.map(type => (
                        <MenuItem key={type.id} value={type.id}>
                          {type.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setShowCreateDialog(true)}
                  >
                    Nuovo Report
                  </Button>
                </Box>
              </Box>
              
              {filteredReports.length === 0 ? (
                <Alert severity="info">
                  Nessun report trovato. Crea il primo report.
                </Alert>
              ) : (
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Nome Report</TableCell>
                        <TableCell>Tipo</TableCell>
                        <TableCell align="center">Stato</TableCell>
                        <TableCell align="center">Data Creazione</TableCell>
                        <TableCell align="center">Dimensione</TableCell>
                        <TableCell align="center">Creato da</TableCell>
                        <TableCell align="center">Azioni</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredReports.map((report) => (
                        <TableRow key={report.id}>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight="bold">
                                {report.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {report.description}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={reportTypes.find(t => t.id === report.type)?.name}
                              size="small"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Box>
                              <Chip 
                                label={report.status}
                                color={
                                  report.status === 'completed' ? 'success' :
                                  report.status === 'generating' ? 'warning' : 'default'
                                }
                                size="small"
                              />
                              {report.status === 'generating' && (
                                <LinearProgress 
                                  variant="determinate" 
                                  value={report.progress} 
                                  sx={{ mt: 1, width: 80 }}
                                />
                              )}
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            {format(report.createdAt, 'dd/MM/yyyy HH:mm', { locale: it })}
                          </TableCell>
                          <TableCell align="center">
                            {report.fileSize || 'N/A'}
                          </TableCell>
                          <TableCell align="center">
                            {report.createdBy}
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              {report.status === 'completed' && (
                                <>
                                  <IconButton size="small" title="Visualizza">
                                    <ViewIcon />
                                  </IconButton>
                                  <IconButton size="small" title="Download">
                                    <DownloadIcon />
                                  </IconButton>
                                  <IconButton size="small" title="Condividi">
                                    <ShareIcon />
                                  </IconButton>
                                </>
                              )}
                              <IconButton size="small" title="Elimina">
                                <DeleteIcon />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}

          {/* Tab Template */}
          {activeTab === 2 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Template Report ({reportTemplates.length})
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setShowCreateDialog(true)}
                >
                  Nuovo Template
                </Button>
              </Box>
              
              {reportTemplates.length === 0 ? (
                <Alert severity="info">
                  Nessun template salvato. Crea il primo template.
                </Alert>
              ) : (
                <Grid container spacing={2}>
                  {reportTemplates.map((template) => (
                    <Grid item xs={12} md={6} lg={4} key={template.id}>
                      <Card>
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <Box>
                              <Typography variant="h6" gutterBottom>
                                {template.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {template.description}
                              </Typography>
                            </Box>
                            <IconButton size="small">
                              <EditIcon />
                            </IconButton>
                          </Box>
                          
                          <Box sx={{ mb: 2 }}>
                            <Chip 
                              label={reportTypes.find(t => t.id === template.type)?.name}
                              size="small"
                              variant="outlined"
                              sx={{ mr: 1 }}
                            />
                            <Chip 
                              label={`Usato ${template.usageCount} volte`}
                              size="small"
                              color="primary"
                            />
                          </Box>
                          
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" color="text.secondary">
                              {format(template.createdAt, 'dd/MM/yyyy', { locale: it })}
                            </Typography>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => {
                                setNewReport({ ...newReport, ...template.config });
                                setShowCreateDialog(true);
                              }}
                            >
                              Usa Template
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

          {/* Tab Programmati */}
          {activeTab === 3 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Report Programmati ({scheduledReports.length})
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<ScheduleIcon />}
                  onClick={() => setShowScheduleDialog(true)}
                >
                  Programma Report
                </Button>
              </Box>
              
              {scheduledReports.length === 0 ? (
                <Alert severity="info">
                  Nessun report programmato. Programma il primo report automatico.
                </Alert>
              ) : (
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Nome</TableCell>
                        <TableCell>Tipo Report</TableCell>
                        <TableCell align="center">Frequenza</TableCell>
                        <TableCell align="center">Prossima Esecuzione</TableCell>
                        <TableCell align="center">Ultima Esecuzione</TableCell>
                        <TableCell align="center">Stato</TableCell>
                        <TableCell align="center">Azioni</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {scheduledReports.map((schedule) => (
                        <TableRow key={schedule.id}>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight="bold">
                                {schedule.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {schedule.recipients.join(', ')}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            {reportTypes.find(t => t.id === schedule.reportType)?.name}
                          </TableCell>
                          <TableCell align="center">
                            <Chip 
                              label={schedule.frequency}
                              size="small"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell align="center">
                            {schedule.nextRun ? 
                              format(schedule.nextRun, 'dd/MM/yyyy HH:mm', { locale: it }) : 
                              'N/A'
                            }
                          </TableCell>
                          <TableCell align="center">
                            {schedule.lastRun ? 
                              format(schedule.lastRun, 'dd/MM/yyyy HH:mm', { locale: it }) : 
                              'Mai'
                            }
                          </TableCell>
                          <TableCell align="center">
                            <Chip 
                              label={schedule.active ? 'Attivo' : 'Inattivo'}
                              color={schedule.active ? 'success' : 'default'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <IconButton size="small" title="Modifica">
                                <EditIcon />
                              </IconButton>
                              <IconButton size="small" title="Elimina">
                                <DeleteIcon />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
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

      {/* Dialog Creazione Report */}
      <Dialog open={showCreateDialog} onClose={() => setShowCreateDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Crea Nuovo Report
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nome Report"
                value={newReport.name}
                onChange={(e) => setNewReport({ ...newReport, name: e.target.value })}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Tipo Report</InputLabel>
                <Select
                  value={newReport.type}
                  onChange={(e) => setNewReport({ ...newReport, type: e.target.value })}
                >
                  {reportTypes.map((type) => (
                    <MenuItem key={type.id} value={type.id}>
                      {type.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Descrizione"
                value={newReport.description}
                onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                placeholder="Descrizione del report..."
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Periodo</InputLabel>
                <Select
                  value={newReport.dateRange}
                  onChange={(e) => setNewReport({ ...newReport, dateRange: e.target.value })}
                >
                  <MenuItem value="last_week">Ultima Settimana</MenuItem>
                  <MenuItem value="last_month">Ultimo Mese</MenuItem>
                  <MenuItem value="last_quarter">Ultimo Trimestre</MenuItem>
                  <MenuItem value="last_year">Ultimo Anno</MenuItem>
                  <MenuItem value="custom">Periodo Personalizzato</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Formato</InputLabel>
                <Select
                  value={newReport.format}
                  onChange={(e) => setNewReport({ ...newReport, format: e.target.value })}
                >
                  <MenuItem value="pdf">PDF</MenuItem>
                  <MenuItem value="excel">Excel</MenuItem>
                  <MenuItem value="csv">CSV</MenuItem>
                  <MenuItem value="html">HTML</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Opzioni Report
              </Typography>
              <FormGroup row>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={newReport.includeCharts}
                      onChange={(e) => setNewReport({ ...newReport, includeCharts: e.target.checked })}
                    />
                  }
                  label="Includi Grafici"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={newReport.includeDetails}
                      onChange={(e) => setNewReport({ ...newReport, includeDetails: e.target.checked })}
                    />
                  }
                  label="Includi Dettagli"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={newReport.includeSummary}
                      onChange={(e) => setNewReport({ ...newReport, includeSummary: e.target.checked })}
                    />
                  }
                  label="Includi Riepilogo"
                />
              </FormGroup>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCreateDialog(false)}>
            Annulla
          </Button>
          <Button 
            onClick={generateReport} 
            variant="contained"
            disabled={isGenerating}
          >
            {isGenerating ? <CircularProgress size={20} /> : 'Genera Report'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Programmazione Report */}
      <Dialog open={showScheduleDialog} onClose={() => setShowScheduleDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Programma Report Automatico
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Tipo Report</InputLabel>
                <Select
                  value={scheduleConfig.reportId}
                  onChange={(e) => setScheduleConfig({ ...scheduleConfig, reportId: e.target.value })}
                >
                  {reportTypes.map((type) => (
                    <MenuItem key={type.id} value={type.id}>
                      {type.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Frequenza</InputLabel>
                <Select
                  value={scheduleConfig.frequency}
                  onChange={(e) => setScheduleConfig({ ...scheduleConfig, frequency: e.target.value })}
                >
                  <MenuItem value="daily">Giornaliera</MenuItem>
                  <MenuItem value="weekly">Settimanale</MenuItem>
                  <MenuItem value="monthly">Mensile</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Ora"
                type="time"
                value={scheduleConfig.time}
                onChange={(e) => setScheduleConfig({ ...scheduleConfig, time: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            {scheduleConfig.frequency === 'weekly' && (
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Giorno della Settimana</InputLabel>
                  <Select
                    value={scheduleConfig.dayOfWeek}
                    onChange={(e) => setScheduleConfig({ ...scheduleConfig, dayOfWeek: e.target.value })}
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
              </Grid>
            )}
            
            {scheduleConfig.frequency === 'monthly' && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Giorno del Mese"
                  type="number"
                  value={scheduleConfig.dayOfMonth}
                  onChange={(e) => setScheduleConfig({ ...scheduleConfig, dayOfMonth: parseInt(e.target.value) })}
                  inputProps={{ min: 1, max: 31 }}
                />
              </Grid>
            )}
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Destinatari Email (separati da virgola)"
                value={scheduleConfig.recipients.join(', ')}
                onChange={(e) => setScheduleConfig({ 
                  ...scheduleConfig, 
                  recipients: e.target.value.split(',').map(email => email.trim()).filter(email => email)
                })}
                placeholder="email1@example.com, email2@example.com"
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={scheduleConfig.active}
                    onChange={(e) => setScheduleConfig({ ...scheduleConfig, active: e.target.checked })}
                  />
                }
                label="Attiva Programmazione"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowScheduleDialog(false)}>
            Annulla
          </Button>
          <Button onClick={scheduleReport} variant="contained">
            Programma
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

export default EquipmentReportSystem;