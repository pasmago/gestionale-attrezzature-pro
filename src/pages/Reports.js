import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Download as DownloadIcon,
  Print as PrintIcon,
  TrendingUp as TrendingUpIcon,
  Assessment as AssessmentIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  VideoLibrary as VideoLibraryIcon,
  Person as PersonIcon,
  DateRange as DateRangeIcon
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import 'dayjs/locale/it';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const Reports = () => {
  const { hasPermission } = useAuth();
  const [reportType, setReportType] = useState('utilizzo');
  const [dateRange, setDateRange] = useState('month');
  const [startDate, setStartDate] = useState(dayjs().subtract(30, 'day'));
  const [endDate, setEndDate] = useState(dayjs());
  const [loading, setLoading] = useState(false);
  const [transactionsData, setTransactionsData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedOperator, setSelectedOperator] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [isRealTimeActive, setIsRealTimeActive] = useState(true);

  // Carica i dati delle transazioni e attrezzature dal localStorage con aggiornamento real-time
  useEffect(() => {
    const loadData = () => {
      try {
        const savedTransactions = localStorage.getItem('transactionsData');
        if (savedTransactions) {
          const transactions = JSON.parse(savedTransactions);
          setTransactionsData(transactions);
          setLastUpdate(new Date());
        }
      } catch (error) {
        console.error('Errore nel caricamento delle transazioni:', error);
      }
    };

    loadData();
    
    // Ascolta i cambiamenti nel localStorage
    const handleStorageChange = () => {
      loadData();
    };
    
    window.addEventListener('storage', handleStorageChange);
    document.addEventListener('visibilitychange', loadData);
    window.addEventListener('focus', loadData);
    
    // Polling per aggiornamenti real-time ogni 30 secondi
    const pollInterval = setInterval(() => {
      loadData();
    }, 30000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      document.removeEventListener('visibilitychange', loadData);
      window.removeEventListener('focus', loadData);
      clearInterval(pollInterval);
    };
  }, []);

  // Aggiornamento automatico quando cambiano i filtri
  useEffect(() => {
    // Forza il re-render dei grafici quando cambiano i filtri
    const timeoutId = setTimeout(() => {
      setLoading(true);
      setTimeout(() => setLoading(false), 300);
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [reportType, dateRange, selectedCategory, selectedOperator, selectedStatus, startDate, endDate]);

  // Carica dati delle attrezzature
  const getEquipmentData = () => {
    try {
      const savedEquipment = localStorage.getItem('equipmentData');
      return savedEquipment ? JSON.parse(savedEquipment) : [];
    } catch (error) {
      console.error('Errore nel caricamento delle attrezzature:', error);
      return [];
    }
  };

  const equipmentData = getEquipmentData();

  // Funzioni per ottenere opzioni dei filtri
  const getFilterOptions = () => {
    const categories = [...new Set(equipmentData.map(eq => eq.categoria).filter(Boolean))];
    const operators = [...new Set(transactionsData.map(t => t.operatore).filter(Boolean))];
    const statuses = [...new Set(equipmentData.map(eq => eq.stato).filter(Boolean))];
    
    return {
      categories: ['all', ...categories],
      operators: ['all', ...operators],
      statuses: ['all', ...statuses]
    };
  };

  const filterOptions = getFilterOptions();

  // Filtra i dati in base ai filtri selezionati
  const getFilteredData = () => {
    let filteredTransactions = [...transactionsData];
    let filteredEquipment = [...equipmentData];

    // Filtra per periodo
    const now = dayjs();
    let startFilterDate, endFilterDate;
    
    switch (dateRange) {
      case 'week':
        startFilterDate = now.subtract(7, 'day');
        endFilterDate = now;
        break;
      case 'month':
        startFilterDate = now.subtract(30, 'day');
        endFilterDate = now;
        break;
      case 'quarter':
        startFilterDate = now.subtract(90, 'day');
        endFilterDate = now;
        break;
      case 'year':
        startFilterDate = now.subtract(365, 'day');
        endFilterDate = now;
        break;
      case 'custom':
        startFilterDate = startDate;
        endFilterDate = endDate;
        break;
      default:
        startFilterDate = now.subtract(30, 'day');
        endFilterDate = now;
    }

    filteredTransactions = filteredTransactions.filter(t => {
      const transactionDate = dayjs(t.dataOra);
      return transactionDate.isAfter(startFilterDate) && transactionDate.isBefore(endFilterDate.add(1, 'day'));
    });

    // Filtra per operatore
    if (selectedOperator !== 'all') {
      filteredTransactions = filteredTransactions.filter(t => t.operatore === selectedOperator);
    }

    // Filtra attrezzature per categoria
    if (selectedCategory !== 'all') {
      filteredEquipment = filteredEquipment.filter(eq => eq.categoria === selectedCategory);
    }

    // Filtra attrezzature per stato
    if (selectedStatus !== 'all') {
      filteredEquipment = filteredEquipment.filter(eq => eq.stato === selectedStatus);
    }

    return {
      transactions: filteredTransactions,
      equipment: filteredEquipment
    };
  };

  const filteredData = getFilteredData();

  // Calcola statistiche avanzate dalle transazioni filtrate
  const getAdvancedStats = () => {
    const { transactions: filteredTransactions, equipment: filteredEquipment } = filteredData;
    const today = dayjs();
    
    const thisMonth = filteredTransactions.filter(t => 
      dayjs(t.dataOra).isSame(today, 'month')
    );
    const lastMonth = transactionsData.filter(t => 
      dayjs(t.dataOra).isSame(today.subtract(1, 'month'), 'month')
    );
    const thisWeek = filteredTransactions.filter(t => 
      dayjs(t.dataOra).isSame(today, 'week')
    );
    
    // Calcola trend mensile
    const monthlyTrend = thisMonth.length > 0 && lastMonth.length > 0 
      ? ((thisMonth.length - lastMonth.length) / lastMonth.length * 100).toFixed(1)
      : 0;
    
    // Calcola utilizzo medio delle attrezzature filtrate
    const totalEquipment = filteredEquipment.length;
    const activeEquipment = filteredEquipment.filter(eq => eq.stato === 'disponibile' || eq.stato === 'in uso').length;
    const utilizzoPercentuale = totalEquipment > 0 ? ((activeEquipment / totalEquipment) * 100).toFixed(1) : 0;
    
    // Calcola attrezzature in manutenzione filtrate
    const inMaintenance = filteredEquipment.filter(eq => eq.stato === 'manutenzione').length;
    const maintenancePercentage = totalEquipment > 0 ? ((inMaintenance / totalEquipment) * 100).toFixed(1) : 0;
    
    // Calcola efficienza operativa (rapporto riconsegne/prelievi) sui dati filtrati
    const checkouts = filteredTransactions.filter(t => t.tipo === 'Prelievo').length;
    const checkins = filteredTransactions.filter(t => t.tipo === 'Riconsegna').length;
    const efficiency = checkouts > 0 ? ((checkins / checkouts) * 100).toFixed(1) : 0;
    
    return {
      totalTransactions: filteredTransactions.length,
      monthlyTransactions: thisMonth.length,
      weeklyTransactions: thisWeek.length,
      monthlyTrend: parseFloat(monthlyTrend),
      checkouts,
      checkins,
      efficiency: parseFloat(efficiency),
      totalEquipment,
      activeEquipment,
      utilizzoPercentuale: parseFloat(utilizzoPercentuale),
      inMaintenance,
      maintenancePercentage: parseFloat(maintenancePercentage),
      inProgress: filteredTransactions.filter(t => t.stato === 'In corso').length,
      completed: filteredTransactions.filter(t => t.stato === 'Completato').length
    };
  };

  const advancedStats = getAdvancedStats();

  // Funzioni per generare dati dei grafici delle transazioni (utilizzando dati filtrati)
  const getTransactionTrendData = () => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day');
      const dayTransactions = filteredData.transactions.filter(t => 
        dayjs(t.dataOra).isSame(date, 'day')
      );
      
      last7Days.push({
        giorno: date.format('DD/MM'),
        prelievi: dayTransactions.filter(t => t.tipo === 'Prelievo').length,
        riconsegne: dayTransactions.filter(t => t.tipo === 'Riconsegna').length,
        totale: dayTransactions.length
      });
    }
    return last7Days;
  };

  const getEquipmentUsageData = () => {
    const equipmentCount = {};
    filteredData.transactions.forEach(t => {
      if (t.attrezzatura) {
        equipmentCount[t.attrezzatura] = (equipmentCount[t.attrezzatura] || 0) + 1;
      }
    });
    
    return Object.entries(equipmentCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({ name, utilizzi: count }));
  };

  const getOperatorActivityData = () => {
    const operatorCount = {};
    filteredData.transactions.forEach(t => {
      if (t.operatore) {
        operatorCount[t.operatore] = (operatorCount[t.operatore] || 0) + 1;
      }
    });
    
    return Object.entries(operatorCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({ operatore: name, transazioni: count }));
  };

  // Dati dinamici per i report basati sui dati filtrati
  const getUtilizzoMensile = () => {
    const monthlyData = {};
    const categories = ['telecamere', 'microfoni', 'luci', 'audio'];
    
    filteredData.transactions.forEach(transaction => {
      if (transaction.dataOra) {
        const month = dayjs(transaction.dataOra).format('MMM');
        if (!monthlyData[month]) {
          monthlyData[month] = { mese: month, telecamere: 0, microfoni: 0, luci: 0, audio: 0 };
        }
        
        // Categorizza in base al nome dell'attrezzatura
        const equipmentName = (transaction.attrezzatura || '').toLowerCase();
        if (equipmentName.includes('telecamera') || equipmentName.includes('camera') || equipmentName.includes('sony') || equipmentName.includes('canon')) {
          monthlyData[month].telecamere++;
        } else if (equipmentName.includes('microfono') || equipmentName.includes('shure') || equipmentName.includes('mic')) {
          monthlyData[month].microfoni++;
        } else if (equipmentName.includes('luce') || equipmentName.includes('led') || equipmentName.includes('aputure')) {
          monthlyData[month].luci++;
        } else if (equipmentName.includes('audio') || equipmentName.includes('mixer') || equipmentName.includes('yamaha')) {
          monthlyData[month].audio++;
        }
      }
    });
    
    return Object.values(monthlyData).slice(-6); // Ultimi 6 mesi
  };

  const getDistribuzioneCategorie = () => {
    const categoryCount = { telecamere: 0, microfoni: 0, luci: 0, audio: 0, accessori: 0 };
    const colors = ['#1976d2', '#dc004e', '#ff9800', '#4caf50', '#9c27b0'];
    
    filteredData.equipment.forEach(equipment => {
      const name = (equipment.nome || '').toLowerCase();
      const category = (equipment.categoria || '').toLowerCase();
      
      if (name.includes('telecamera') || name.includes('camera') || category.includes('telecamera')) {
        categoryCount.telecamere++;
      } else if (name.includes('microfono') || name.includes('mic') || category.includes('microfono')) {
        categoryCount.microfoni++;
      } else if (name.includes('luce') || name.includes('led') || category.includes('luci')) {
        categoryCount.luci++;
      } else if (name.includes('audio') || name.includes('mixer') || category.includes('audio')) {
        categoryCount.audio++;
      } else {
        categoryCount.accessori++;
      }
    });
    
    return Object.entries(categoryCount).map(([name, value], index) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      color: colors[index]
    })).filter(item => item.value > 0);
  };

  const getTopUtilizzatori = () => {
    const userCount = {};
    const userCategories = {};
    
    filteredData.transactions.forEach(transaction => {
      const user = transaction.operatore || 'Sconosciuto';
      const equipment = transaction.attrezzatura || '';
      
      userCount[user] = (userCount[user] || 0) + 1;
      
      // Determina categoria principale dell'utente
      if (equipment.toLowerCase().includes('telecamera') || equipment.toLowerCase().includes('camera')) {
        userCategories[user] = 'Telecamere';
      } else if (equipment.toLowerCase().includes('audio') || equipment.toLowerCase().includes('mixer')) {
        userCategories[user] = 'Audio';
      } else if (equipment.toLowerCase().includes('luce') || equipment.toLowerCase().includes('led')) {
        userCategories[user] = 'Luci';
      } else if (equipment.toLowerCase().includes('microfono')) {
        userCategories[user] = 'Microfoni';
      } else {
        userCategories[user] = userCategories[user] || 'Accessori';
      }
    });
    
    return Object.entries(userCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([nome, assegnazioni]) => ({ 
        nome, 
        assegnazioni, 
        categoria: userCategories[nome] || 'Generale',
        ultimaAssegnazione: dayjs().subtract(Math.floor(Math.random() * 10), 'day').format('YYYY-MM-DD')
      }));
  };

  const getAttrezzaturePiuUtilizzate = () => {
    const equipmentCount = {};
    
    filteredData.transactions.forEach(transaction => {
      if (transaction.tipo === 'Prelievo') {
        const equipment = transaction.attrezzatura || 'Sconosciuto';
        equipmentCount[equipment] = (equipmentCount[equipment] || 0) + 1;
      }
    });
    
    return Object.entries(equipmentCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([nome, utilizzi]) => {
        const equipment = filteredData.equipment.find(eq => eq.nome === nome);
        return { 
          nome, 
          categoria: equipment?.categoria || 'Generale',
          utilizzi, 
          oreUtilizzo: utilizzi * 8 // Stima 8 ore per utilizzo
        };
      });
  };

  const getManutenzioniRecenti = () => {
    return filteredData.equipment
      .filter(eq => eq.stato === 'manutenzione' || eq.ultimaManutenzione)
      .slice(0, 4)
      .map(equipment => ({
        attrezzatura: equipment.nome,
        tipo: Math.random() > 0.5 ? 'Manutenzione ordinaria' : 'Riparazione',
        data: equipment.ultimaManutenzione || dayjs().subtract(Math.floor(Math.random() * 30), 'day').format('YYYY-MM-DD'),
        costo: Math.floor(Math.random() * 200) + 50,
        stato: equipment.stato === 'manutenzione' ? 'in_corso' : 'completata'
      }));
  };

  const getTrendSettimanale = () => {
    const weeklyData = {};
    const daysOfWeek = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
    
    // Inizializza i giorni
    daysOfWeek.forEach(day => {
      weeklyData[day] = { giorno: day, assegnazioni: 0, restituzioni: 0 };
    });
    
    filteredData.transactions.forEach(transaction => {
      if (transaction.dataOra) {
        const dayOfWeek = dayjs(transaction.dataOra).day();
        const dayName = daysOfWeek[dayOfWeek];
        
        if (transaction.tipo === 'Prelievo') {
          weeklyData[dayName].assegnazioni++;
        } else if (transaction.tipo === 'Riconsegna') {
          weeklyData[dayName].restituzioni++;
        }
      }
    });
    
    return Object.values(weeklyData);
  };

  // Genera i dati dinamici
  const utilizzoMensile = getUtilizzoMensile();
  const distribuzioneCategorie = getDistribuzioneCategorie();
  const topUtilizzatori = getTopUtilizzatori();
  const attrezzaturePiuUtilizzate = getAttrezzaturePiuUtilizzate();
  const manutenzioniRecenti = getManutenzioniRecenti();
  const trendSettimanale = getTrendSettimanale();

  const handleExport = (format) => {
    setLoading(true);
    
    try {
      if (format === 'excel') {
        exportToExcel();
      } else if (format === 'pdf') {
        exportToPDF();
      }
      
      setTimeout(() => {
        setLoading(false);
        toast.success(`Report esportato in formato ${format.toUpperCase()}`);
      }, 1000);
    } catch (error) {
      setLoading(false);
      toast.error('Errore durante l\'esportazione');
      console.error('Export error:', error);
    }
  };

  const exportToExcel = () => {
    let dataToExport = [];
    let filename = '';
    
    if (reportType === 'transazioni') {
      // Esporta dati delle transazioni
      dataToExport = transactionsData.map(transaction => ({
        'Data/Ora': new Date(transaction.dataOra).toLocaleString('it-IT'),
        'Tipo': transaction.tipo,
        'Attrezzatura': transaction.attrezzatura,
        'Operatore': transaction.operatore,
        'Stato': transaction.stato,
        'Note': transaction.note || '',
        'Ore Utilizzo': transaction.oreUtilizzo || 0
      }));
      filename = `transazioni_${dayjs().format('YYYY-MM-DD')}.csv`;
    } else {
      // Esporta dati generali
      dataToExport = [
        { 'Categoria': 'Telecamere', 'Utilizzo': '87%', 'Disponibili': '45' },
        { 'Categoria': 'Microfoni', 'Utilizzo': '78%', 'Disponibili': '32' },
        { 'Categoria': 'Luci', 'Utilizzo': '92%', 'Disponibili': '28' },
        { 'Categoria': 'Audio', 'Utilizzo': '65%', 'Disponibili': '25' }
      ];
      filename = `report_${reportType}_${dayjs().format('YYYY-MM-DD')}.csv`;
    }
    
    // Converti in CSV
    const csvContent = convertToCSV(dataToExport);
    downloadFile(csvContent, filename, 'text/csv');
  };

  const exportToPDF = () => {
    // Crea contenuto HTML per il PDF
    const htmlContent = generatePDFContent();
    
    // Crea un nuovo documento per la stampa
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Report ${reportType}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
            .header { text-align: center; margin-bottom: 30px; }
            .stats { display: flex; justify-content: space-around; margin: 20px 0; }
            .stat-card { text-align: center; padding: 10px; border: 1px solid #ddd; }
          </style>
        </head>
        <body>
          ${htmlContent}
        </body>
      </html>
    `);
    
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };

  const convertToCSV = (data) => {
    if (!data.length) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [];
    
    // Aggiungi intestazioni
    csvRows.push(headers.join(','));
    
    // Aggiungi righe di dati
    data.forEach(row => {
      const values = headers.map(header => {
        const value = row[header];
        // Gestisci valori con virgole o virgolette
        return typeof value === 'string' && (value.includes(',') || value.includes('"')) 
          ? `"${value.replace(/"/g, '""')}"` 
          : value;
      });
      csvRows.push(values.join(','));
    });
    
    return csvRows.join('\n');
  };

  const downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const generatePDFContent = () => {
    const stats = advancedStats;
    const currentDate = dayjs().format('DD/MM/YYYY HH:mm');
    
    if (reportType === 'transazioni') {
      return `
        <div class="header">
          <h1>Report Transazioni</h1>
          <p>Generato il: ${currentDate}</p>
        </div>
        
        <div class="stats">
          <div class="stat-card">
            <h3>${stats.totalTransactions}</h3>
            <p>Transazioni Totali</p>
          </div>
          <div class="stat-card">
            <h3>${stats.checkouts}</h3>
            <p>Prelievi</p>
          </div>
          <div class="stat-card">
            <h3>${stats.checkins}</h3>
            <p>Riconsegne</p>
          </div>
          <div class="stat-card">
            <h3>${stats.inProgress}</h3>
            <p>In Corso</p>
          </div>
        </div>
        
        <table>
          <thead>
            <tr>
              <th>Data/Ora</th>
              <th>Tipo</th>
              <th>Attrezzatura</th>
              <th>Operatore</th>
              <th>Stato</th>
            </tr>
          </thead>
          <tbody>
            ${transactionsData.slice(0, 20).map(t => `
              <tr>
                <td>${new Date(t.dataOra).toLocaleString('it-IT')}</td>
                <td>${t.tipo}</td>
                <td>${t.attrezzatura}</td>
                <td>${t.operatore}</td>
                <td>${t.stato}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else {
      return `
        <div class="header">
          <h1>Report ${reportType}</h1>
          <p>Generato il: ${currentDate}</p>
        </div>
        
        <div class="stats">
          <div class="stat-card">
            <h3>87%</h3>
            <p>Utilizzo Medio</p>
          </div>
          <div class="stat-card">
            <h3>156</h3>
            <p>Assegnazioni</p>
          </div>
          <div class="stat-card">
            <h3>8</h3>
            <p>Manutenzioni</p>
          </div>
          <div class="stat-card">
            <h3>92%</h3>
            <p>Disponibilità</p>
          </div>
        </div>
        
        <p>Report dettagliato per ${reportType} generato automaticamente dal sistema.</p>
      `;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const StatCard = ({ title, value, icon, color, subtitle, trend }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div" fontWeight={700}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="textSecondary">
                {subtitle}
              </Typography>
            )}
            {trend && (
              <Box display="flex" alignItems="center" mt={1}>
                <TrendingUpIcon 
                  sx={{ 
                    fontSize: 16, 
                    color: trend > 0 ? 'success.main' : 'error.main',
                    mr: 0.5 
                  }} 
                />
                <Typography 
                  variant="caption" 
                  color={trend > 0 ? 'success.main' : 'error.main'}
                  fontWeight={600}
                >
                  {trend > 0 ? '+' : ''}{trend}% vs mese scorso
                </Typography>
              </Box>
            )}
          </Box>
          <Avatar
            sx={{
              backgroundColor: color,
              width: 56,
              height: 56
            }}
          >
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="it">
      <Box className="fade-in">
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Report e Statistiche
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Analisi dettagliate sull'utilizzo delle attrezzature
            </Typography>
            <Box display="flex" alignItems="center" mt={1} gap={1}>
              <Chip 
                icon={<CheckCircleIcon />}
                label={`Aggiornamento Real-time ${isRealTimeActive ? 'Attivo' : 'Disattivo'}`}
                color={isRealTimeActive ? 'success' : 'default'}
                variant="outlined"
                size="small"
              />
              <Typography variant="caption" color="text.secondary">
                Ultimo aggiornamento: {lastUpdate.toLocaleTimeString('it-IT')}
              </Typography>
            </Box>
          </Box>
          <Box display="flex" gap={1}>
            <Tooltip title="Stampa Report">
              <IconButton onClick={handlePrint} color="primary">
                <PrintIcon />
              </IconButton>
            </Tooltip>
            {hasPermission('export_data') && (
              <>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => handleExport('pdf')}
                  disabled={loading}
                >
                  PDF
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => handleExport('excel')}
                  disabled={loading}
                >
                  Excel
                </Button>
              </>
            )}
          </Box>
        </Box>

        {/* Filtri Avanzati */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight={600} sx={{ mb: 2 }}>
              🔍 Filtri Avanzati
            </Typography>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={2.4}>
                <FormControl fullWidth>
                  <InputLabel>Tipo Report</InputLabel>
                  <Select
                    value={reportType}
                    label="Tipo Report"
                    onChange={(e) => setReportType(e.target.value)}
                  >
                    <MenuItem value="utilizzo">Utilizzo Attrezzature</MenuItem>
                    <MenuItem value="transazioni">Transazioni</MenuItem>
                    <MenuItem value="manutenzione">Manutenzioni</MenuItem>
                    <MenuItem value="utenti">Attività Utenti</MenuItem>
                    <MenuItem value="inventario">Inventario</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2.4}>
                <FormControl fullWidth>
                  <InputLabel>Periodo</InputLabel>
                  <Select
                    value={dateRange}
                    label="Periodo"
                    onChange={(e) => setDateRange(e.target.value)}
                  >
                    <MenuItem value="week">Ultima Settimana</MenuItem>
                    <MenuItem value="month">Ultimo Mese</MenuItem>
                    <MenuItem value="quarter">Ultimo Trimestre</MenuItem>
                    <MenuItem value="year">Ultimo Anno</MenuItem>
                    <MenuItem value="custom">Personalizzato</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2.4}>
                <FormControl fullWidth>
                  <InputLabel>Categoria</InputLabel>
                  <Select
                    value={selectedCategory}
                    label="Categoria"
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <MenuItem value="all">Tutte le Categorie</MenuItem>
                    {filterOptions.categories.filter(cat => cat !== 'all').map((category) => (
                      <MenuItem key={category} value={category}>
                        {category}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2.4}>
                <FormControl fullWidth>
                  <InputLabel>Operatore</InputLabel>
                  <Select
                    value={selectedOperator}
                    label="Operatore"
                    onChange={(e) => setSelectedOperator(e.target.value)}
                  >
                    <MenuItem value="all">Tutti gli Operatori</MenuItem>
                    {filterOptions.operators.filter(op => op !== 'all').map((operator) => (
                      <MenuItem key={operator} value={operator}>
                        {operator}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2.4}>
                <FormControl fullWidth>
                  <InputLabel>Stato</InputLabel>
                  <Select
                    value={selectedStatus}
                    label="Stato"
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  >
                    <MenuItem value="all">Tutti gli Stati</MenuItem>
                    {filterOptions.statuses.filter(status => status !== 'all').map((status) => (
                      <MenuItem key={status} value={status}>
                        {status}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              {dateRange === 'custom' && (
                <>
                  <Grid item xs={12} md={6}>
                    <DatePicker
                      label="Data Inizio"
                      value={startDate}
                      onChange={setStartDate}
                      slotProps={{ textField: { fullWidth: true } }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <DatePicker
                      label="Data Fine"
                      value={endDate}
                      onChange={setEndDate}
                      slotProps={{ textField: { fullWidth: true } }}
                    />
                  </Grid>
                </>
              )}
            </Grid>
            
            {/* Indicatori filtri attivi */}
            <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {selectedCategory !== 'all' && (
                <Chip 
                  label={`Categoria: ${selectedCategory}`} 
                  onDelete={() => setSelectedCategory('all')} 
                  color="primary" 
                  variant="outlined" 
                  size="small"
                />
              )}
              {selectedOperator !== 'all' && (
                <Chip 
                  label={`Operatore: ${selectedOperator}`} 
                  onDelete={() => setSelectedOperator('all')} 
                  color="secondary" 
                  variant="outlined" 
                  size="small"
                />
              )}
              {selectedStatus !== 'all' && (
                <Chip 
                  label={`Stato: ${selectedStatus}`} 
                  onDelete={() => setSelectedStatus('all')} 
                  color="success" 
                  variant="outlined" 
                  size="small"
                />
              )}
              {(selectedCategory !== 'all' || selectedOperator !== 'all' || selectedStatus !== 'all') && (
                <Button 
                  size="small" 
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedOperator('all');
                    setSelectedStatus('all');
                  }}
                  sx={{ ml: 1 }}
                >
                  Cancella Filtri
                </Button>
              )}
            </Box>
          </CardContent>
        </Card>

        {/* Dashboard Overview - KPI Principali */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12}>
            <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', mb: 2 }}>
              <CardContent>
                <Typography variant="h5" fontWeight={700} gutterBottom>
                  📊 Dashboard Overview
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  Panoramica generale delle performance e utilizzo del sistema
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* KPI Cards */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Utilizzo Attrezzature"
              value={`${advancedStats.utilizzoPercentuale}%`}
              icon={<VideoLibraryIcon />}
              color="#1976d2"
              subtitle={`${advancedStats.activeEquipment}/${advancedStats.totalEquipment} attive`}
              trend={advancedStats.utilizzoPercentuale > 80 ? 5 : -2}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Efficienza Operativa"
              value={`${advancedStats.efficiency}%`}
              icon={<TrendingUpIcon />}
              color="#4caf50"
              subtitle="Rapporto riconsegne/prelievi"
              trend={advancedStats.efficiency > 90 ? 8 : -3}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Transazioni Mensili"
              value={advancedStats.monthlyTransactions.toString()}
              icon={<AssessmentIcon />}
              color="#ff9800"
              subtitle="Questo mese"
              trend={advancedStats.monthlyTrend}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="In Manutenzione"
              value={`${advancedStats.maintenancePercentage}%`}
              icon={<WarningIcon />}
              color={advancedStats.maintenancePercentage > 15 ? "#f44336" : "#ff9800"}
              subtitle={`${advancedStats.inMaintenance} attrezzature`}
              trend={advancedStats.maintenancePercentage > 15 ? 12 : -5}
            />
          </Grid>
        </Grid>

        {/* Statistiche dettagliate per tipo report */}
        <Grid container spacing={3} mb={4}>
          {reportType === 'transazioni' ? (
            // Statistiche Transazioni Dettagliate
            <>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Transazioni Totali"
                  value={advancedStats.totalTransactions.toString()}
                  icon={<AssessmentIcon />}
                  color="#1976d2"
                  subtitle="Tutte le transazioni"
                  trend={0}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Prelievi"
                  value={advancedStats.checkouts.toString()}
                  icon={<ScheduleIcon />}
                  color="#4caf50"
                  subtitle="Attrezzature prelevate"
                  trend={0}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Riconsegne"
                  value={advancedStats.checkins.toString()}
                  icon={<CheckCircleIcon />}
                  color="#2196f3"
                  subtitle="Attrezzature riconsegnate"
                  trend={0}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="In Corso"
                  value={advancedStats.inProgress.toString()}
                  icon={<WarningIcon />}
                  color="#ff9800"
                  subtitle="Transazioni attive"
                  trend={0}
                />
              </Grid>
            </>
          ) : (
            // Statistiche Generali
            <>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Utilizzo Medio"
                  value="87%"
                  icon={<AssessmentIcon />}
                  color="#1976d2"
                  subtitle="Ultimo mese"
                  trend={5.2}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Assegnazioni"
                  value="156"
                  icon={<ScheduleIcon />}
                  color="#4caf50"
                  subtitle="Questo mese"
                  trend={12.5}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Manutenzioni"
                  value="8"
                  icon={<WarningIcon />}
                  color="#ff9800"
                  subtitle="In programma"
                  trend={-15.3}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Disponibilità"
                  value="92%"
                  icon={<CheckCircleIcon />}
                  color="#4caf50"
                  subtitle="Attrezzature operative"
                  trend={2.1}
                />
              </Grid>
            </>
          )}
        </Grid>

        {/* Grafici principali */}
        <Grid container spacing={3} mb={4}>
          {reportType === 'transazioni' ? (
            // Grafici Transazioni
            <>
              {/* Trend transazioni ultimi 7 giorni */}
              <Grid item xs={12} lg={8}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom fontWeight={600}>
                      Trend Transazioni - Ultimi 7 Giorni
                    </Typography>
                    <Box height={350}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={getTransactionTrendData()}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="giorno" />
                          <YAxis />
                          <RechartsTooltip />
                          <Line 
                            type="monotone" 
                            dataKey="prelievi" 
                            stroke="#4caf50" 
                            strokeWidth={3}
                            name="Prelievi" 
                          />
                          <Line 
                            type="monotone" 
                            dataKey="riconsegne" 
                            stroke="#2196f3" 
                            strokeWidth={3}
                            name="Riconsegne" 
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Attrezzature più utilizzate */}
              <Grid item xs={12} lg={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom fontWeight={600}>
                      Attrezzature Più Utilizzate
                    </Typography>
                    <Box height={350}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={getEquipmentUsageData()} layout="horizontal">
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" />
                          <YAxis dataKey="name" type="category" width={80} />
                          <RechartsTooltip />
                          <Bar dataKey="utilizzi" fill="#1976d2" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </>
          ) : (
            // Grafici Generali
            <>
              {/* Utilizzo mensile */}
              <Grid item xs={12} lg={8}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom fontWeight={600}>
                      Utilizzo Mensile per Categoria
                    </Typography>
                    <Box height={350}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={utilizzoMensile}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="mese" />
                          <YAxis />
                          <RechartsTooltip />
                          <Bar dataKey="telecamere" fill="#1976d2" name="Telecamere" />
                          <Bar dataKey="microfoni" fill="#dc004e" name="Microfoni" />
                          <Bar dataKey="luci" fill="#ff9800" name="Luci" />
                          <Bar dataKey="audio" fill="#4caf50" name="Audio" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Distribuzione categorie */}
              <Grid item xs={12} lg={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom fontWeight={600}>
                      Distribuzione Inventario
                    </Typography>
                    <Box height={350}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={distribuzioneCategorie}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            dataKey="value"
                            label={({ name, value }) => `${name}: ${value}`}
                          >
                            {distribuzioneCategorie.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <RechartsTooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </>
          )}
        </Grid>

        {/* Grafici aggiuntivi per transazioni */}
        {reportType === 'transazioni' && (
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom fontWeight={600}>
                    Attività Operatori
                  </Typography>
                  <Box height={300}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getOperatorActivityData()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="operatore" />
                        <YAxis />
                        <RechartsTooltip />
                        <Bar dataKey="transazioni" fill="#ff9800" name="Transazioni" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Trend settimanale */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Trend Assegnazioni e Restituzioni
                </Typography>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendSettimanale}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="giorno" />
                      <YAxis />
                      <RechartsTooltip />
                      <Area
                        type="monotone"
                        dataKey="assegnazioni"
                        stackId="1"
                        stroke="#1976d2"
                        fill="#1976d2"
                        fillOpacity={0.6}
                        name="Assegnazioni"
                      />
                      <Area
                        type="monotone"
                        dataKey="restituzioni"
                        stackId="2"
                        stroke="#4caf50"
                        fill="#4caf50"
                        fillOpacity={0.6}
                        name="Restituzioni"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabelle dettagliate */}
        <Grid container spacing={3}>
          {/* Top utilizzatori */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Top Utilizzatori
                </Typography>
                <List>
                  {topUtilizzatori.map((user, index) => (
                    <ListItem key={index} divider={index < topUtilizzatori.length - 1}>
                      <ListItemIcon>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                          {user.nome.split(' ').map(n => n[0]).join('')}
                        </Avatar>
                      </ListItemIcon>
                      <ListItemText
                        primary={user.nome}
                        secondary={
                          <Box>
                            <Typography variant="caption" display="block">
                              {user.assegnazioni} assegnazioni • {user.categoria}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Ultima: {new Date(user.ultimaAssegnazione).toLocaleDateString('it-IT')}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Attrezzature più utilizzate */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Attrezzature Più Utilizzate
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Attrezzatura</TableCell>
                        <TableCell align="center">Utilizzi</TableCell>
                        <TableCell align="center">Ore</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {attrezzaturePiuUtilizzate.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight={600}>
                                {item.nome}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {item.categoria}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Chip label={item.utilizzi} size="small" color="primary" />
                          </TableCell>
                          <TableCell align="center">
                            <Typography variant="body2">{item.oreUtilizzo}h</Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Manutenzioni recenti */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Manutenzioni Recenti
                </Typography>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Attrezzatura</TableCell>
                        <TableCell>Tipo Intervento</TableCell>
                        <TableCell>Data</TableCell>
                        <TableCell align="right">Costo</TableCell>
                        <TableCell>Stato</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {manutenzioniRecenti.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>
                              {item.attrezzatura}
                            </Typography>
                          </TableCell>
                          <TableCell>{item.tipo}</TableCell>
                          <TableCell>
                            {new Date(item.data).toLocaleDateString('it-IT')}
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" fontWeight={600}>
                              €{item.costo}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={item.stato === 'completata' ? 'Completata' : 'In Corso'}
                              color={item.stato === 'completata' ? 'success' : 'warning'}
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
    </LocalizationProvider>
  );
};

export default Reports;