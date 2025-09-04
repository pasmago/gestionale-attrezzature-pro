import React, { useState, useEffect } from 'react';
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
  Tooltip,
  Alert,
  Fab,
  InputAdornment,
  Avatar,
  Menu,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Assignment as AssignIcon,
  CheckCircle as AvailableIcon,
  Schedule as InUseIcon,
  Warning as MaintenanceIcon,
  MoreVert as MoreIcon,
  VideoLibrary,
  Mic,
  Camera,
  Lightbulb,
  Headphones,
  Cable,
  CloudUpload as UploadIcon,
  AttachFile as AttachIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  Analytics as AnalyticsIcon,
  QrCode as QrCodeIcon,
  Event as EventIcon,
  GpsFixed as GpsFixedIcon,
  Notifications as NotificationsIcon,
  Star as StarIcon,
  Inventory as InventoryIcon,
  Assessment as ReportIcon
} from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import EquipmentAnalyticsDashboard from '../components/EquipmentAnalyticsDashboard';
import QRCodeGenerator from '../components/QRCodeGenerator';
import EquipmentBookingSystem from '../components/EquipmentBookingSystem';
import EquipmentGPSTracking from '../components/EquipmentGPSTracking';
import EquipmentNotificationSystem from '../components/EquipmentNotificationSystem';
import EquipmentRatingSystem from '../components/EquipmentRatingSystem';
import EquipmentInventoryManagement from '../components/EquipmentInventoryManagement';
import EquipmentReportSystem from '../components/EquipmentReportSystem';

const Equipment = () => {
  const { hasPermission, user: currentUser } = useAuth();
  const [equipment, setEquipment] = useState([]);
  const [filteredEquipment, setFilteredEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploadType, setUploadType] = useState(''); // 'image' or 'manual'
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newEquipment, setNewEquipment] = useState({
    nome: '',
    codice: '',
    codiceBarre: '',
    categoria: '',
    descrizione: '',
    tipologia: '',
    marca: '',
    modello: '',
    numeroSerie: '',
    stato: 'disponibile',
    statoConservazione: 'Ottimo',
    ubicazione: '',
    dataAcquisto: '',
    costoAcquisto: '',
    note: '',
    immagine: '',
    manualePdf: ''
  });
  
  // Funzione per diagnosticare lo stato del localStorage
  const diagnoseLocalStorage = () => {
    try {
      const testKey = 'localStorage_test';
      const testValue = 'test';
      
      // Test di scrittura
      localStorage.setItem(testKey, testValue);
      const retrieved = localStorage.getItem(testKey);
      localStorage.removeItem(testKey);
      
      if (retrieved !== testValue) {
        return { available: false, reason: 'Lettura/scrittura fallita' };
      }
      
      // Calcola spazio utilizzato
      let totalSize = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          totalSize += localStorage[key].length + key.length;
        }
      }
      
      const sizeInMB = totalSize / (1024 * 1024);
      const estimatedLimit = 10; // Limite tipico di localStorage in MB
      const usagePercentage = (sizeInMB / estimatedLimit) * 100;
      
      return {
        available: true,
        totalSize: totalSize,
        sizeInMB: sizeInMB,
        usagePercentage: usagePercentage,
        estimatedLimit: estimatedLimit
      };
    } catch (error) {
      return { available: false, reason: error.message };
    }
  };
  
  // Funzione di debug per mostrare lo stato della cache PDF
  const showPdfCacheDebug = async () => {
    const diagnosis = diagnoseLocalStorage();
    const cacheInfo = {
      memoryCache: {
        size: pdfCache.size,
        keys: Array.from(pdfCache.keys())
      },
      localStorage: diagnosis,
      savedCache: null,
      indexedDB: {
        ready: indexedDBReady,
        supported: 'indexedDB' in window,
        size: 0,
        keys: []
      }
    };
    
    // Controlla localStorage
    try {
      const savedPdfCache = localStorage.getItem('equipmentPdfCache');
      if (savedPdfCache) {
        const parsedCache = JSON.parse(savedPdfCache);
        cacheInfo.savedCache = {
          size: Object.keys(parsedCache).length,
          keys: Object.keys(parsedCache)
        };
      }
    } catch (error) {
      cacheInfo.savedCache = { error: error.message };
    }
    
    // Controlla IndexedDB
    if (indexedDBReady) {
      try {
        const allPdfs = await loadAllPdfsFromIndexedDB();
        cacheInfo.indexedDB.size = allPdfs.length;
        cacheInfo.indexedDB.keys = allPdfs.map(pdf => pdf.id);
      } catch (error) {
        cacheInfo.indexedDB.error = error.message;
      }
    }
    
    console.log('=== DEBUG CACHE PDF COMPLETO ===', cacheInfo);
    
    const debugMessage = `DEBUG CACHE PDF COMPLETO:

` +
      `MEMORIA (temporanea):
` +
      `• Elementi: ${cacheInfo.memoryCache.size}
` +
      `• Keys: ${cacheInfo.memoryCache.keys.join(', ') || 'Nessuna'}

` +
      `INDEXEDDB (persistente):
` +
      `• Supportato: ${cacheInfo.indexedDB.supported ? 'Sì' : 'No'}
` +
      `• Pronto: ${cacheInfo.indexedDB.ready ? 'Sì' : 'No'}
` +
      `• Elementi: ${cacheInfo.indexedDB.size}
` +
      `• Keys: ${cacheInfo.indexedDB.keys.join(', ') || 'Nessuna'}
` +
      `${cacheInfo.indexedDB.error ? `• Errore: ${cacheInfo.indexedDB.error}
` : ''}
` +
      `LOCALSTORAGE (fallback):
` +
      `• Disponibile: ${diagnosis.available ? 'Sì' : 'No'}
` +
      `• Spazio: ${diagnosis.available ? `${diagnosis.sizeInMB.toFixed(2)}MB (${diagnosis.usagePercentage.toFixed(1)}%)` : diagnosis.reason}
` +
      `• Cache salvata: ${cacheInfo.savedCache ? (cacheInfo.savedCache.error || `${cacheInfo.savedCache.size} elementi`) : 'Nessuna'}`;
    
    alert(debugMessage);
  };
  
  // Funzione avanzata per pulire la cache PDF quando si supera la quota
  const cleanOldPdfCache = (currentCache, keepMinimum = 5) => {
    const entries = Array.from(currentCache.entries());
    
    // Se abbiamo pochi elementi, non pulire
    if (entries.length <= keepMinimum) {
      return currentCache;
    }
    
    // Ordina per timestamp (più vecchi prima)
    const sortedEntries = entries.sort((a, b) => {
      const timestampA = parseInt(a[0].split('_').pop()) || 0;
      const timestampB = parseInt(b[0].split('_').pop()) || 0;
      return timestampA - timestampB;
    });
    
    // Strategia di pulizia progressiva:
    // 1. Rimuovi il 60% dei più vecchi, ma mantieni almeno keepMinimum elementi
    const targetSize = Math.max(keepMinimum, Math.floor(entries.length * 0.4));
    const cleanedEntries = sortedEntries.slice(-targetSize);
    
    console.log(`Cache PDF pulita: ${entries.length} -> ${cleanedEntries.length} elementi`);
    return new Map(cleanedEntries);
  };

  // Cache per PDF con persistenza in IndexedDB
  const [pdfCache, setPdfCache] = useState(new Map());
  const [indexedDBReady, setIndexedDBReady] = useState(false);

  // Funzioni per gestire IndexedDB
  const initIndexedDB = () => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('EquipmentPDFDB', 1);
      
      request.onerror = () => {
        console.error('Errore nell\'apertura di IndexedDB:', request.error);
        reject(request.error);
      };
      
      request.onsuccess = () => {
        console.log('IndexedDB aperto con successo');
        resolve(request.result);
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('pdfs')) {
          const store = db.createObjectStore('pdfs', { keyPath: 'id' });
          console.log('Object store "pdfs" creato');
        }
      };
    });
  };

  const savePdfToIndexedDB = async (pdfId, pdfData) => {
    try {
      const db = await initIndexedDB();
      const transaction = db.transaction(['pdfs'], 'readwrite');
      const store = transaction.objectStore('pdfs');
      
      await new Promise((resolve, reject) => {
        const request = store.put({ id: pdfId, data: pdfData, timestamp: Date.now() });
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
      
      console.log('PDF salvato in IndexedDB:', pdfId);
      return true;
    } catch (error) {
      console.error('Errore nel salvataggio PDF in IndexedDB:', error);
      return false;
    }
  };

  const loadPdfFromIndexedDB = async (pdfId) => {
    try {
      const db = await initIndexedDB();
      const transaction = db.transaction(['pdfs'], 'readonly');
      const store = transaction.objectStore('pdfs');
      
      return new Promise((resolve, reject) => {
        const request = store.get(pdfId);
        request.onsuccess = () => {
          if (request.result) {
            console.log('PDF caricato da IndexedDB:', pdfId);
            resolve(request.result.data);
          } else {
            resolve(null);
          }
        };
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Errore nel caricamento PDF da IndexedDB:', error);
      return null;
    }
  };

  const loadAllPdfsFromIndexedDB = async () => {
    try {
      const db = await initIndexedDB();
      const transaction = db.transaction(['pdfs'], 'readonly');
      const store = transaction.objectStore('pdfs');
      
      return new Promise((resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => {
          const pdfs = request.result;
          const cacheMap = new Map();
          pdfs.forEach(pdf => {
            cacheMap.set(pdf.id, pdf.data);
          });
          console.log('Cache PDF ripristinata da IndexedDB:', {
            cacheSize: cacheMap.size,
            keys: Array.from(cacheMap.keys())
          });
          resolve(cacheMap);
        };
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Errore nel caricamento cache da IndexedDB:', error);
      return new Map();
    }
  };

  // Inizializza IndexedDB e carica la cache all'avvio
  useEffect(() => {
    const initDB = async () => {
      try {
        await initIndexedDB();
        const loadedCache = await loadAllPdfsFromIndexedDB();
        setPdfCache(loadedCache);
        setIndexedDBReady(true);
        console.log('IndexedDB inizializzato e cache caricata');
      } catch (error) {
        console.error('Errore nell\'inizializzazione IndexedDB:', error);
        // Fallback al localStorage se IndexedDB non è disponibile
        try {
          const savedPdfCache = localStorage.getItem('equipmentPdfCache');
          if (savedPdfCache) {
            const parsedCache = JSON.parse(savedPdfCache);
            const restoredCache = new Map(Object.entries(parsedCache));
            setPdfCache(restoredCache);
            console.log('Fallback: cache PDF ripristinata dal localStorage');
          }
        } catch (localStorageError) {
          console.warn('Errore anche nel fallback localStorage:', localStorageError);
        }
        setIndexedDBReady(false);
      }
    };
    
    initDB();
  }, []);
  
  // Stato per la dashboard analytics
  const [showAnalytics, setShowAnalytics] = useState(false);
  
  // Stato per il generatore QR code
  const [showQRGenerator, setShowQRGenerator] = useState(false);
  
  // Stato per il sistema di prenotazioni
  const [showBookingSystem, setShowBookingSystem] = useState(false);
  
  // Stato per il tracking GPS
  const [showGPSTracking, setShowGPSTracking] = useState(false);
  
  // Stato per il sistema di notifiche
  const [showNotificationSystem, setShowNotificationSystem] = useState(false);
  
  // Stato per il sistema di valutazioni
  const [showRatingSystem, setShowRatingSystem] = useState(false);
  const [showInventoryManagement, setShowInventoryManagement] = useState(false);
  const [showReportSystem, setShowReportSystem] = useState(false);
  
  // Funzione per controllare le dimensioni del localStorage
  const checkLocalStorageSize = (data) => {
    try {
      const testKey = 'test_storage_size';
      const jsonString = JSON.stringify(data);
      const sizeInBytes = new Blob([jsonString]).size;
      const sizeInMB = sizeInBytes / (1024 * 1024);
      
      // Limite di sicurezza: 4MB (localStorage ha tipicamente 5-10MB)
      if (sizeInMB > 4) {
        return { canStore: false, size: sizeInMB };
      }
      
      // Test effettivo di scrittura
      localStorage.setItem(testKey, jsonString);
      localStorage.removeItem(testKey);
      
      return { canStore: true, size: sizeInMB };
    } catch (error) {
      return { canStore: false, size: 0, error: error.name };
    }
  };
  const [categories, setCategories] = useState([
    'Telecamere',
    'Microfoni', 
    'Illuminazione',
    'Audio',
    'Accessori',
    'Supporti',
    'Apparecchiatura video',
    'Mixer Video'
  ]);
  const [newCategoryDialogOpen, setNewCategoryDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editEquipment, setEditEquipment] = useState({});
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedAssignEquipment, setSelectedAssignEquipment] = useState(null);
  const [assignmentData, setAssignmentData] = useState({
    assegnatario: '',
    dataAssegnazione: new Date().toISOString().split('T')[0],
    scopo: '',
    note: ''
  });
  const [availableUsers] = useState([
    'Mario Rossi',
    'Giulia Bianchi', 
    'Luca Verdi',
    'Anna Neri',
    'Paolo Blu',
    'Sara Gialli'
  ]);

  // Dati simulati per le attrezzature con campi completi
  const mockEquipment = [
    {
      id: 1,
      codice: 'CAM001',
      codiceBarre: '1234567890123',
      nome: 'Sony FX6',
      descrizione: 'Telecamera professionale 4K con sensore full-frame per produzioni cinematografiche',
      categoria: 'Telecamere',
      tipologia: 'Telecamera Professionale',
      marca: 'Sony',
      modello: 'FX6',
      numeroSerie: 'SN123456789',
      stato: 'disponibile',
      statoConservazione: 'Ottimo',
      ubicazione: 'Studio A',
      dataAcquisto: '2023-01-15',
      costoAcquisto: 8500,
      valore: 8500,
      valoreAmmortamento: 7650, // 10% ammortamento annuo
      oreUtilizzoTotali: 245,
      programmaManutenzione: {
        prossimaManutenzione: '2024-06-15',
        tipoManutenzione: 'Pulizia sensore e calibrazione'
      },
      costiManutenzione: [
        { data: '2023-06-15', tipo: 'Pulizia generale', costo: 150, tecnico: 'Service Sony Roma' },
        { data: '2023-12-10', tipo: 'Calibrazione', costo: 200, tecnico: 'Lab Tecnico Milano' }
      ],
      immagine: 'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=400',
      manualePDF: 'https://www.sony.com/electronics/support/res/manuals/4735/47357741M.pdf',
      note: 'Telecamera principale per riprese in studio. Maneggiare con cura.',
      ultimaRevisione: '2024-01-10',
      assegnatario: null,
      dataAssegnazione: null
    },
    {
      id: 2,
      codice: 'MIC001',
      codiceBarre: '2345678901234',
      nome: 'Shure SM7B',
      descrizione: 'Microfono dinamico cardioide per broadcast e registrazioni vocali professionali',
      categoria: 'Microfoni',
      tipologia: 'Microfono Dinamico',
      marca: 'Shure',
      modello: 'SM7B',
      numeroSerie: 'SH987654321',
      stato: 'in_uso',
      statoConservazione: 'Buono',
      ubicazione: 'Studio B',
      dataAcquisto: '2022-11-20',
      costoAcquisto: 450,
      valore: 450,
      valoreAmmortamento: 360, // 20% ammortamento
      oreUtilizzoTotali: 520,
      programmaManutenzione: {
        prossimaManutenzione: '2024-05-20',
        tipoManutenzione: 'Controllo capsula e pulizia'
      },
      costiManutenzione: [
        { data: '2023-05-20', tipo: 'Pulizia capsula', costo: 80, tecnico: 'Audio Service Roma' }
      ],
      immagine: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=400',
      manualePDF: 'https://pubs.shure.com/guide/SM7B/en-US',
      note: 'Microfono per podcast e voice-over. Richiede phantom power.',
      ultimaRevisione: '2023-12-15',
      assegnatario: 'Marco Bianchi',
      dataAssegnazione: '2024-01-20'
    },
    {
      id: 3,
      codice: 'LUC001',
      codiceBarre: '3456789012345',
      nome: 'Kit LED Aputure',
      descrizione: 'Set di 3 luci LED portatili con controllo wireless per illuminazione video',
      categoria: 'Luci',
      tipologia: 'Kit Illuminazione LED',
      marca: 'Aputure',
      modello: 'AL-M9',
      numeroSerie: 'AP456789123',
      stato: 'disponibile',
      statoConservazione: 'Ottimo',
      ubicazione: 'Magazzino',
      dataAcquisto: '2023-03-10',
      costoAcquisto: 1200,
      valore: 1200,
      valoreAmmortamento: 1080, // 10% ammortamento
      oreUtilizzoTotali: 180,
      programmaManutenzione: {
        prossimaManutenzione: '2024-09-10',
        tipoManutenzione: 'Controllo LED e batterie'
      },
      costiManutenzione: [],
      immagine: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400',
      manualePDF: 'https://www.aputure.com/wp-content/uploads/2019/03/AL-M9-User-Manual.pdf',
      note: 'Set completo con treppiedi e diffusori. Batterie ricaricabili incluse.',
      ultimaRevisione: '2024-01-05',
      assegnatario: null,
      dataAssegnazione: null
    },
    {
      id: 4,
      codice: 'AUD001',
      codiceBarre: '4567890123456',
      nome: 'Mixer Yamaha MG12XU',
      descrizione: 'Mixer audio analogico 12 canali con effetti digitali integrati e interfaccia USB',
      categoria: 'Audio',
      tipologia: 'Mixer Audio',
      marca: 'Yamaha',
      modello: 'MG12XU',
      numeroSerie: 'YM789123456',
      stato: 'manutenzione',
      statoConservazione: 'Usato',
      ubicazione: 'Laboratorio',
      dataAcquisto: '2022-08-15',
      costoAcquisto: 350,
      valore: 350,
      valoreAmmortamento: 245, // 30% ammortamento
      oreUtilizzoTotali: 890,
      programmaManutenzione: {
        prossimaManutenzione: '2024-03-15',
        tipoManutenzione: 'Riparazione fader canale 8'
      },
      costiManutenzione: [
        { data: '2023-11-30', tipo: 'Pulizia potenziometri', costo: 120, tecnico: 'Audio Lab Milano' },
        { data: '2024-02-10', tipo: 'Sostituzione fader', costo: 180, tecnico: 'Yamaha Service Center' }
      ],
      immagine: '/images/equipment/yamaha-mg12xu.jpg',
      manualePDF: '/manuals/yamaha-mg12xu-manual.pdf',
      note: 'In riparazione per problema al fader del canale 8. Prevista riparazione entro marzo.',
      ultimaRevisione: '2023-11-30',
      assegnatario: null,
      dataAssegnazione: null
    },
    {
      id: 5,
      codice: 'CAM002',
      codiceBarre: '5678901234567',
      nome: 'Canon EOS R5',
      descrizione: 'Fotocamera mirrorless full-frame con registrazione video 8K RAW',
      categoria: 'Telecamere',
      tipologia: 'Fotocamera Mirrorless',
      marca: 'Canon',
      modello: 'EOS R5',
      numeroSerie: 'CN654321987',
      stato: 'in_uso',
      statoConservazione: 'Buono',
      ubicazione: 'Esterno',
      dataAcquisto: '2023-06-20',
      costoAcquisto: 4200,
      valore: 4200,
      valoreAmmortamento: 3780, // 10% ammortamento
      oreUtilizzoTotali: 320,
      programmaManutenzione: {
        prossimaManutenzione: '2024-12-20',
        tipoManutenzione: 'Pulizia sensore e calibrazione'
      },
      costiManutenzione: [
        { data: '2023-12-20', tipo: 'Pulizia sensore', costo: 100, tecnico: 'Canon Service Roma' }
      ],
      immagine: '/images/equipment/canon-eos-r5.jpg',
      manualePDF: '/manuals/canon-eos-r5-manual.pdf',
      note: 'Fotocamera per riprese esterne e eventi. Include obiettivo 24-70mm f/2.8.',
      ultimaRevisione: '2024-01-08',
      assegnatario: 'Giulia Rossi',
      dataAssegnazione: '2024-01-18'
    },
    {
      id: 6,
      codice: 'MIX001',
      codiceBarre: '6789012345678',
      nome: 'Blackmagic ATEM Mini',
      descrizione: 'Mixer video HDMI 4 ingressi con streaming integrato e controllo software',
      categoria: 'Mixer Video',
      tipologia: 'Mixer Video HDMI',
      marca: 'Blackmagic Design',
      modello: 'ATEM Mini',
      numeroSerie: 'BM004ATM',
      stato: 'disponibile',
      statoConservazione: 'Eccellente',
      ubicazione: 'Magazzino A - Scaffale 3',
      dataAcquisto: '2023-04-05',
      costoAcquisto: 295,
      valore: 295,
      valoreAmmortamento: 265, // 10% ammortamento
      oreUtilizzoTotali: 150,
      programmaManutenzione: {
        prossimaManutenzione: '2024-10-05',
        tipoManutenzione: 'Controllo connessioni e aggiornamento firmware'
      },
      costiManutenzione: [],
      immagine: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400',
      manualePDF: '/manuals/blackmagic-atem-mini-manual.pdf',
      note: 'Mixer video compatto per streaming live e registrazione. Include software di controllo.',
      ultimaRevisione: '2024-01-12',
      assegnatario: null,
      dataAssegnazione: null
    }
  ];

  useEffect(() => {
    // Caricamento dati con persistenza localStorage
    const loadEquipment = () => {
      setTimeout(() => {
        // Forza aggiornamento una tantum per le immagini di default
        const forceUpdate = !localStorage.getItem('imagesUpdated');
        
        // Carica dati salvati dal localStorage
        const savedEquipment = localStorage.getItem('equipmentData');
        let equipmentData = mockEquipment;
        
        if (savedEquipment) {
          try {
            const parsedData = JSON.parse(savedEquipment);
            // Combina dati mock con quelli salvati, preservando le modifiche dell'utente
            const mockIds = mockEquipment.map(item => item.id);
            
            // Gestisce i dati mock esistenti preservando le modifiche dell'utente
            const updatedMockEquipment = mockEquipment.map(mockItem => {
              const savedItem = parsedData.find(item => item.id === mockItem.id);
              if (savedItem) {
                // Preserva le modifiche dell'utente, applica default solo se necessario
                const cleanCategory = (savedItem.categoria || '').trim();
                const isDefaultImage = !savedItem.immagine || savedItem.immagine.trim() === '' || savedItem.immagine.includes('/images/equipment/');
                const finalImage = (!savedItem.immagine || savedItem.immagine.trim() === '') ? getDefaultImageByCategory(cleanCategory) : savedItem.immagine;
                return {
                  ...savedItem,
                  categoria: cleanCategory,
                  immagine: finalImage
                };
              }
              return mockItem;
            });
            
            // Gestisce gli elementi aggiuntivi (non mock)
            const additionalEquipment = parsedData
              .filter(item => !mockIds.includes(item.id))
              .map(item => {
                const cleanCategory = (item.categoria || '').trim();
                // Applica immagine di default solo se l'immagine è vuota o è già un'immagine di default
                const isDefaultImage = !item.immagine || item.immagine.trim() === '' || item.immagine.includes('/images/equipment/');
                const finalImage = (forceUpdate && isDefaultImage) || (!item.immagine || item.immagine.trim() === '') ? getDefaultImageByCategory(cleanCategory) : item.immagine;
                 return {
                   ...item,
                   categoria: cleanCategory, // Pulisce le categorie esistenti
                   immagine: finalImage // Forza aggiornamento immagine
                 };
              });
            equipmentData = [...updatedMockEquipment, ...additionalEquipment];
          } catch (error) {
            console.error('Errore nel caricamento dei dati salvati:', error);
            // In caso di errore, usa solo i dati mock
            equipmentData = mockEquipment;
          }
        }
        
        setEquipment(equipmentData);
        setFilteredEquipment(equipmentData);
        
        // Salva i dati aggiornati nel localStorage per persistere le immagini di default
        const storageCheck = checkLocalStorageSize(equipmentData);
        
        if (storageCheck.canStore) {
          try {
            localStorage.setItem('equipmentData', JSON.stringify(equipmentData));
          } catch (storageError) {
            console.warn('Errore nel salvataggio localStorage:', storageError);
            toast.warning('Impossibile salvare tutti i dati. Alcuni file potrebbero non essere persistenti.');
          }
        } else {
          console.warn('Dati troppo grandi per localStorage:', storageCheck);
          toast.warning('Dati troppo grandi per il salvataggio automatico.');
        }
        
        // Imposta il flag per indicare che l'aggiornamento delle immagini è stato completato
        if (forceUpdate) {
          localStorage.setItem('imagesUpdated', 'true');
        }
        
        setLoading(false);
      }, 1000);
    };

    loadEquipment();
  }, []);

  // Carica le categorie dal localStorage all'avvio
  useEffect(() => {
    const loadCategories = () => {
      const savedCategories = localStorage.getItem('categoriesData');
      if (savedCategories) {
        try {
          const parsedCategories = JSON.parse(savedCategories);
          setCategories(parsedCategories);
        } catch (error) {
          console.error('Errore nel caricamento delle categorie:', error);
        }
      }
    };

    loadCategories();
  }, []);

  // Verifica e pulisce la cache PDF all'avvio per prevenire problemi di quota
  useEffect(() => {
    const checkAndCleanPdfCache = () => {
      try {
        const savedPdfCache = localStorage.getItem('equipmentPdfCache');
        if (savedPdfCache) {
          const parsedCache = JSON.parse(savedPdfCache);
          const cacheMap = new Map(Object.entries(parsedCache));
          
          // Se la cache è troppo grande (più di 50 elementi), puliscila
          if (cacheMap.size > 50) {
            console.log('Cache PDF troppo grande, pulizia automatica...');
            const cleanedCache = cleanOldPdfCache(cacheMap);
            
            try {
              const cacheObject = Object.fromEntries(cleanedCache);
              localStorage.setItem('equipmentPdfCache', JSON.stringify(cacheObject));
              setPdfCache(cleanedCache);
              toast.info(`Cache PDF pulita automaticamente. Rimossi ${cacheMap.size - cleanedCache.size} elementi.`);
            } catch (saveError) {
              console.warn('Errore nel salvataggio della cache pulita:', saveError);
              // Se non riusciamo a salvare neanche la cache pulita, rimuoviamo tutto
              localStorage.removeItem('equipmentPdfCache');
              setPdfCache(new Map());
              toast.warning('Cache PDF resettata per problemi di spazio.');
            }
          }
        }
      } catch (error) {
        console.warn('Errore nella verifica della cache PDF:', error);
        // In caso di errore, rimuovi la cache corrotta
        localStorage.removeItem('equipmentPdfCache');
        setPdfCache(new Map());
      }
    };

    checkAndCleanPdfCache();
  }, []);

  // Salva automaticamente le categorie nel localStorage quando cambiano
  useEffect(() => {
    localStorage.setItem('categoriesData', JSON.stringify(categories));
  }, [categories]);

  // Salva automaticamente i dati nel localStorage quando equipment cambia
  useEffect(() => {
    if (equipment.length > 0) {
      // Salva solo le attrezzature aggiunte dall'utente (non quelle mock)
      const mockIds = mockEquipment.map(item => item.id);
      const userEquipment = equipment.filter(item => !mockIds.includes(item.id));
      const allEquipment = [...mockEquipment, ...userEquipment];
      localStorage.setItem('equipmentData', JSON.stringify(allEquipment));
    }
  }, [equipment]);

  useEffect(() => {
    // Filtro e ricerca
    let filtered = equipment;

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.codice.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.codiceBarre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.descrizione.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.marca.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.modello.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tipologia.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.numeroSerie.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(item => item.stato === statusFilter);
    }

    if (categoryFilter !== 'all') {
      // Filtro categoria più robusto che gestisce spazi e case sensitivity
      filtered = filtered.filter(item => {
        const itemCategory = (item.categoria || '').trim();
        const filterCategory = (categoryFilter || '').trim();
        return itemCategory === filterCategory;
      });
    }

    setFilteredEquipment(filtered);
  }, [equipment, searchTerm, statusFilter, categoryFilter]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'disponibile': return 'success';
      case 'in_uso': return 'warning';
      case 'manutenzione': return 'error';
      default: return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'disponibile': return 'Disponibile';
      case 'in_uso': return 'In Uso';
      case 'manutenzione': return 'Manutenzione';
      default: return status;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'disponibile': return <AvailableIcon />;
      case 'in_uso': return <InUseIcon />;
      case 'manutenzione': return <MaintenanceIcon />;
      default: return null;
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Telecamere': return <Camera />;
      case 'Microfoni': return <Mic />;
      case 'Luci': return <Lightbulb />;
      case 'Audio': return <Headphones />;
      case 'Accessori': return <Cable />;
      default: return <VideoLibrary />;
    }
  };

  const handleMenuClick = (event, item) => {
    setAnchorEl(event.currentTarget);
    setSelectedItem(item);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedItem(null);
  };

  const handleView = (item) => {
    setSelectedEquipment(item);
    setOpenDialog(true);
    handleMenuClose();
  };

  const handleEdit = (item) => {
    setEditEquipment({ ...item });
    setEditDialogOpen(true);
    handleMenuClose();
  };

  const handleDelete = (item) => {
    if (window.confirm(`Sei sicuro di voler eliminare ${item.nome}?`)) {
      // Rimuovi l'elemento dalla lista
      setEquipment(prev => prev.filter(eq => eq.id !== item.id));
      
      // Pulisci la cache PDF se l'elemento aveva un PDF caricato
      if (item.manualePDF && item.manualePDF.startsWith('pdf_')) {
        setPdfCache(prev => {
          const newCache = new Map(prev);
          newCache.delete(item.manualePDF);
          
          // Aggiorna il localStorage
          try {
            const cacheObject = Object.fromEntries(newCache);
            localStorage.setItem('equipmentPdfCache', JSON.stringify(cacheObject));
          } catch (error) {
            console.warn('Errore nell\'aggiornamento della cache PDF:', error);
          }
          
          return newCache;
        });
      }
      
      toast.success('Attrezzatura eliminata con successo');
    }
    handleMenuClose();
  };

  const handleAssign = (item) => {
    setSelectedAssignEquipment(item);
    setAssignmentData({
      assegnatario: item.assegnatario || '',
      dataAssegnazione: item.dataAssegnazione || new Date().toISOString().split('T')[0],
      scopo: '',
      note: ''
    });
    setAssignDialogOpen(true);
    handleMenuClose();
  };

  const handleUploadImage = (item) => {
    setSelectedEquipment(item);
    setUploadType('image');
    setUploadDialogOpen(true);
    handleMenuClose();
  };

  const handleUploadManual = (item) => {
    setSelectedEquipment(item);
    setUploadType('manual');
    setUploadDialogOpen(true);
    handleMenuClose();
  };

  const handleAddEquipment = () => {
    // Validazione campi obbligatori
    if (!newEquipment.nome || !newEquipment.codice || !newEquipment.categoria) {
      toast.error('Compila tutti i campi obbligatori (Nome, Codice, Categoria)');
      return;
    }

    // Verifica che il codice non esista già
    if (equipment.some(eq => eq.codice === newEquipment.codice)) {
      toast.error('Codice già esistente. Inserisci un codice univoco.');
      return;
    }

    // Crea nuova attrezzatura
    const newId = Math.max(...equipment.map(eq => eq.id)) + 1;
    const equipmentToAdd = {
      ...newEquipment,
      id: newId,
      categoria: newEquipment.categoria.trim(), // Rimuove spazi extra dalla categoria
      costoAcquisto: parseFloat(newEquipment.costoAcquisto) || 0,
      valore: parseFloat(newEquipment.costoAcquisto) || 0,
      valoreAmmortamento: parseFloat(newEquipment.costoAcquisto) || 0,
      oreUtilizzoTotali: 0,
      programmaManutenzione: {
        prossimaManutenzione: '',
        tipoManutenzione: ''
      },
      costiManutenzione: [],
      immagine: newEquipment.immagine || getDefaultImageByCategory(newEquipment.categoria.trim()),
      manualePDF: newEquipment.manualePdf || null,
      ultimaRevisione: new Date().toISOString().split('T')[0],
      assegnatario: null,
      dataAssegnazione: null
    };

    // Aggiungi alla lista
    const updatedEquipment = [...equipment, equipmentToAdd];
    setEquipment(updatedEquipment);
    
    // Salva nel localStorage
    try {
      const storageCheck = checkLocalStorageSize(updatedEquipment);
      if (storageCheck.canStore) {
        localStorage.setItem('equipmentData', JSON.stringify(updatedEquipment));
      } else {
        toast.warning('Dati troppo grandi per il localStorage. L\'attrezzatura sarà temporanea.');
      }
    } catch (error) {
      console.error('Errore nel salvataggio:', error);
      toast.warning('Impossibile salvare i dati. L\'attrezzatura sarà temporanea.');
    }
    
    // Reset form e chiudi dialog
    setNewEquipment({
      nome: '',
      codice: '',
      codiceBarre: '',
      categoria: '',
      descrizione: '',
      tipologia: '',
      marca: '',
      modello: '',
      numeroSerie: '',
      stato: 'disponibile',
      statoConservazione: 'Ottimo',
      ubicazione: '',
      dataAcquisto: '',
      costoAcquisto: '',
      note: '',
      immagine: '',
      manualePdf: ''
    });
    setAddDialogOpen(false);
    
    toast.success('Attrezzatura aggiunta con successo!');
  };

  const handleInputChange = (field, value) => {
    setNewEquipment(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) {
      toast.error('Inserisci il nome della categoria');
      return;
    }

    if (categories.includes(newCategoryName.trim())) {
      toast.error('Categoria già esistente');
      return;
    }

    setCategories(prev => [...prev, newCategoryName.trim()]);
    setNewEquipment(prev => ({ ...prev, categoria: newCategoryName.trim() }));
    setNewCategoryName('');
    setNewCategoryDialogOpen(false);
    toast.success('Categoria aggiunta con successo!');
  };

  const getDefaultImageByCategory = (category) => {
    const defaultImages = {
      'Telecamere': 'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=400',
      'Microfoni': 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=400',
      'Illuminazione': 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400',
      'Audio': 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400',
      'Accessori': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
      'Supporti': 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400',
      'Apparecchiatura video': 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400',
      'Mixer Video': 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400'
    };
    return defaultImages[category] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400';
  };

  const handleViewImage = (imageUrl) => {
    try {
      if (!imageUrl) {
        toast.error('Nessuna immagine disponibile');
        return;
      }
      
      // Verifica se l'immagine è valida
      if (imageUrl.startsWith('data:image/')) {
        // È un'immagine base64, verifica che sia valida
        try {
          atob(imageUrl.split(',')[1]);
        } catch (e) {
          toast.error('Immagine corrotta o non valida');
          return;
        }
      }
      
      setSelectedImage(imageUrl);
      setImageViewerOpen(true);
    } catch (error) {
      console.error('Errore nella visualizzazione dell\'immagine:', error);
      toast.error('Errore nella visualizzazione dell\'immagine');
    }
  };

  const handleViewPDF = async (pdfReference) => {
    try {
      if (pdfReference) {
        let pdfData = null;
        
        // Se è un ID di riferimento, cerca nella cache
        if (pdfReference.startsWith('pdf_')) {
          console.log('Ricerca PDF nella cache:', {
            pdfReference,
            cacheSize: pdfCache.size,
            cacheKeys: Array.from(pdfCache.keys())
          });
          
          pdfData = pdfCache.get(pdfReference);
          
          // Se non è nella cache in memoria, prova a caricarlo da IndexedDB
          if (!pdfData && indexedDBReady) {
            console.log('PDF non in cache, tentativo caricamento da IndexedDB...');
            try {
              pdfData = await loadPdfFromIndexedDB(pdfReference);
              if (pdfData) {
                // Aggiungi alla cache in memoria per accessi futuri
                setPdfCache(prev => {
                  const newCache = new Map(prev);
                  newCache.set(pdfReference, pdfData);
                  return newCache;
                });
                console.log('PDF caricato da IndexedDB e aggiunto alla cache');
              }
            } catch (error) {
              console.error('Errore nel caricamento da IndexedDB:', error);
            }
          }
          
          // Se ancora non trovato, prova localStorage come fallback
          if (!pdfData) {
            console.log('Tentativo caricamento da localStorage...');
            try {
              const storedCache = localStorage.getItem('equipmentPdfCache');
              if (storedCache) {
                const cacheObject = JSON.parse(storedCache);
                pdfData = cacheObject[pdfReference];
                if (pdfData) {
                  // Aggiungi alla cache in memoria
                  setPdfCache(prev => {
                    const newCache = new Map(prev);
                    newCache.set(pdfReference, pdfData);
                    return newCache;
                  });
                  console.log('PDF caricato da localStorage e aggiunto alla cache');
                }
              }
            } catch (error) {
              console.error('Errore nel caricamento da localStorage:', error);
            }
          }
          
          if (!pdfData) {
            console.error('PDF non trovato in nessuna cache:', {
              pdfReference,
              availableKeys: Array.from(pdfCache.keys())
            });
            toast.error('PDF non disponibile. Il file potrebbe essere stato rimosso automaticamente per liberare spazio. Ricarica il file.');
            return;
          }
          
          console.log('PDF trovato:', {
            pdfReference,
            dataLength: pdfData.length
          });
        } else if (pdfReference.startsWith('data:')) {
          // È già un data URL base64
          pdfData = pdfReference;
        } else {
          // URL normale
          window.open(pdfReference, '_blank');
          return;
        }
        
        // Crea un blob dal data URL
        const byteCharacters = atob(pdfData.split(',')[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        const blobUrl = URL.createObjectURL(blob);
        
        // Apri in una nuova finestra
        const newWindow = window.open(blobUrl, '_blank');
        if (!newWindow) {
          // Fallback: download del file
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = 'manuale.pdf';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          toast.info('PDF scaricato automaticamente');
        }
        
        // Pulisci l'URL dopo un po'
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      } else {
        toast.error('Nessun manuale PDF disponibile');
      }
    } catch (error) {
      console.error('Errore nell\'apertura del PDF:', error);
      toast.error('Errore nell\'apertura del PDF');
    }
  };

  const handleEditInputChange = (field, value) => {
    setEditEquipment(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveEdit = () => {
    // Validazione campi obbligatori
    if (!editEquipment.nome || !editEquipment.codice || !editEquipment.categoria) {
      toast.error('Compila tutti i campi obbligatori (Nome, Codice, Categoria)');
      return;
    }

    // Verifica che il codice non esista già (escludendo l'elemento corrente)
    if (equipment.some(eq => eq.codice === editEquipment.codice && eq.id !== editEquipment.id)) {
      toast.error('Codice già esistente. Inserisci un codice univoco.');
      return;
    }

    // Aggiorna l'attrezzatura
    const updatedEquipment = equipment.map(item => 
      item.id === editEquipment.id ? {
        ...editEquipment,
        categoria: editEquipment.categoria.trim(), // Rimuove spazi extra dalla categoria
        immagine: editEquipment.immagine || getDefaultImageByCategory(editEquipment.categoria.trim()), // Assegna immagine di default se mancante
        costoAcquisto: parseFloat(editEquipment.costoAcquisto) || 0,
        valore: parseFloat(editEquipment.costoAcquisto) || 0,
        valoreAmmortamento: parseFloat(editEquipment.costoAcquisto) || 0
      } : item
    );

    setEquipment(updatedEquipment);
    setEditDialogOpen(false);
    setEditEquipment({});
    toast.success('Attrezzatura modificata con successo!');
  };

  const handleAssignmentInputChange = (field, value) => {
    setAssignmentData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveAssignment = () => {
    // Validazione campi obbligatori
    if (!assignmentData.assegnatario) {
      toast.error('Seleziona un assegnatario');
      return;
    }

    // Aggiorna l'attrezzatura con i dati di assegnazione
    const updatedEquipment = equipment.map(item => 
      item.id === selectedAssignEquipment.id ? {
        ...item,
        assegnatario: assignmentData.assegnatario,
        dataAssegnazione: assignmentData.dataAssegnazione,
        stato: assignmentData.assegnatario ? 'in_uso' : 'disponibile',
        note: assignmentData.note || item.note
      } : item
    );

    setEquipment(updatedEquipment);
    setAssignDialogOpen(false);
    setSelectedAssignEquipment(null);
    setAssignmentData({
      assegnatario: '',
      dataAssegnazione: new Date().toISOString().split('T')[0],
      scopo: '',
      note: ''
    });
    toast.success('Attrezzatura assegnata con successo!');
  };

  const handleUnassign = () => {
    // Rimuove l'assegnazione
    const updatedEquipment = equipment.map(item => 
      item.id === selectedAssignEquipment.id ? {
        ...item,
        assegnatario: null,
        dataAssegnazione: null,
        stato: 'disponibile'
      } : item
    );

    setEquipment(updatedEquipment);
    setAssignDialogOpen(false);
    setSelectedAssignEquipment(null);
    setAssignmentData({
      assegnatario: '',
      dataAssegnazione: new Date().toISOString().split('T')[0],
      scopo: '',
      note: ''
    });
    toast.success('Assegnazione rimossa con successo!');
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      try {
        // Validazione del file
        if (uploadType === 'image') {
          const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
          if (!validImageTypes.includes(file.type)) {
            toast.error('Formato immagine non supportato. Usa JPG, PNG, GIF o WebP');
            return;
          }
          if (file.size > 5 * 1024 * 1024) { // 5MB
            toast.error('L\'immagine deve essere inferiore a 5MB');
            return;
          }
        } else if (uploadType === 'manual') {
          if (file.type !== 'application/pdf') {
            toast.error('Seleziona un file PDF valido');
            return;
          }
          if (file.size > 50 * 1024 * 1024) { // 50MB per evitare problemi di memoria
            toast.error('Il PDF deve essere inferiore a 50MB');
            return;
          }
        }
        
        // Verifica che il file non sia corrotto
        if (file.size === 0) {
          toast.error('Il file selezionato è vuoto o corrotto');
          return;
        }
        
        // Controllo preventivo del localStorage per PDF
        if (uploadType === 'manual') {
          const diagnosis = diagnoseLocalStorage();
          if (!diagnosis.available) {
            toast.warning(`LocalStorage non disponibile (${diagnosis.reason}). Il PDF sarà temporaneo.`);
          } else if (diagnosis.usagePercentage > 85) {
            toast.warning(`Spazio localStorage quasi esaurito (${diagnosis.usagePercentage.toFixed(1)}%). Il PDF potrebbe non essere persistente.`);
          }
          console.log('Stato localStorage prima del caricamento:', diagnosis);
        }
        
        setSelectedFile(file);
        toast.success(`File "${file.name}" selezionato correttamente`);
      } catch (error) {
        console.error('Errore nella selezione del file:', error);
        toast.error('Errore nella selezione del file');
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedEquipment) return;

    try {
      // Simulazione upload con progress
      setUploadProgress(0);
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 200);

      // Converti il file in base64 per la persistenza
      const fileBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(selectedFile);
      });

      // Simulazione delay upload
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Aggiorna l'attrezzatura con il nuovo file
      const updatedEquipment = equipment.map(item => {
        if (item.id === selectedEquipment.id) {
          const updatedItem = { ...item };
          if (uploadType === 'image') {
            updatedItem.immagine = fileBase64;
          } else {
            // Per i PDF, salva solo un ID di riferimento
            const pdfId = `pdf_${selectedEquipment.id}_${Date.now()}`;
            updatedItem.manualePDF = pdfId;
            
            console.log('Tentativo di salvataggio PDF:', {
              pdfId,
              fileSize: fileBase64.length,
              cacheSize: pdfCache.size
            });
            
            // Salva il contenuto PDF nella cache e in IndexedDB
            setPdfCache(prev => {
              const newCache = new Map(prev);
              newCache.set(pdfId, fileBase64);
              
              console.log('PDF aggiunto alla cache in memoria:', {
                pdfId,
                cacheSize: newCache.size,
                hasPdf: newCache.has(pdfId)
              });
              
              // Salva in IndexedDB (asincrono)
              if (indexedDBReady) {
                savePdfToIndexedDB(pdfId, fileBase64).then(success => {
                  if (success) {
                    console.log('PDF salvato con successo in IndexedDB:', {
                      pdfId,
                      fileSize: `${(fileBase64.length / (1024 * 1024)).toFixed(2)}MB`,
                      cacheSize: newCache.size
                    });
                    toast.success('PDF caricato e salvato correttamente in IndexedDB');
                  } else {
                    console.warn('Fallback: tentativo di salvataggio in localStorage');
                    // Fallback al localStorage se IndexedDB fallisce
                    try {
                      const cacheObject = Object.fromEntries(newCache);
                      const cacheString = JSON.stringify(cacheObject);
                      
                      // Verifica la dimensione prima del salvataggio
                      const sizeInMB = new Blob([cacheString]).size / (1024 * 1024);
                      if (sizeInMB > 8) {
                        throw new Error(`Cache troppo grande: ${sizeInMB.toFixed(2)}MB`);
                      }
                      
                      localStorage.setItem('equipmentPdfCache', cacheString);
                      toast.success('PDF salvato in localStorage (fallback)');
                    } catch (localStorageError) {
                      if (localStorageError.name === 'QuotaExceededError') {
                        const diagnosis = diagnoseLocalStorage();
                        let errorMessage = 'Impossibile salvare il PDF.';
                        
                        if (!diagnosis.available) {
                          errorMessage += ` ${diagnosis.reason}`;
                        } else {
                          if (diagnosis.usagePercentage > 95) {
                            errorMessage += ` Spazio localStorage esaurito (${diagnosis.usagePercentage.toFixed(1)}%).`;
                          } else if (diagnosis.usagePercentage > 90) {
                            errorMessage += ` Spazio localStorage quasi esaurito (${diagnosis.usagePercentage.toFixed(1)}%).`;
                          }
                        }
                        errorMessage += ' Il PDF sarà disponibile solo per questa sessione.';
                        toast.error(errorMessage);
                        console.warn('Diagnostica localStorage:', diagnosis);
                      } else {
                        toast.error('Errore nel salvataggio del PDF. Disponibile solo per questa sessione.');
                      }
                    }
                  }
                }).catch(error => {
                  console.error('Errore nel salvataggio IndexedDB:', error);
                  toast.error('Errore nel salvataggio del PDF. Disponibile solo per questa sessione.');
                });
              } else {
                console.warn('IndexedDB non pronto, PDF disponibile solo in memoria');
                toast.warning('PDF caricato solo in memoria (IndexedDB non disponibile)');
              }
              
              return newCache;
            });
          }
          return updatedItem;
        }
        return item;
      });

      setEquipment(updatedEquipment);
      
      // Salva i dati aggiornati nel localStorage (senza i PDF base64)
      const storageCheck = checkLocalStorageSize(updatedEquipment);
      
      if (storageCheck.canStore) {
        try {
          localStorage.setItem('equipmentData', JSON.stringify(updatedEquipment));
        } catch (storageError) {
          if (storageError.name === 'QuotaExceededError') {
            toast.error('Spazio di archiviazione insufficiente. I PDF verranno gestiti temporaneamente.');
          } else {
            throw storageError;
          }
        }
      } else {
        toast.warning(`Dati troppo grandi per il localStorage (${storageCheck.size.toFixed(2)}MB). I PDF verranno gestiti temporaneamente.`);
        console.warn('LocalStorage size check failed:', storageCheck);
      }
      
      // Aggiorna anche selectedEquipment se è aperto il dialog dettagli
      if (selectedEquipment) {
        const updated = updatedEquipment.find(item => item.id === selectedEquipment.id);
        setSelectedEquipment(updated);
      }

      toast.success(`${uploadType === 'image' ? 'Immagine' : 'Manuale'} caricato con successo`);
      setUploadDialogOpen(false);
      setSelectedFile(null);
      setUploadProgress(0);
    } catch (error) {
      console.error('Errore durante l\'upload:', error);
      
      // Gestione errori specifici
      if (error.name === 'QuotaExceededError') {
        toast.error('Spazio di archiviazione insufficiente. Prova con un file più piccolo.');
      } else if (error.message && error.message.includes('FileReader')) {
        toast.error('Errore nella lettura del file. Il file potrebbe essere corrotto.');
      } else {
        toast.error('Errore durante l\'upload del file. Riprova.');
      }
      
      setUploadProgress(0);
      setSelectedFile(null);
    }
  };

  const columns = [
    {
      field: 'codice',
      headerName: 'Codice',
      width: 100,
      fontWeight: 600
    },
    {
      field: 'nome',
      headerName: 'Nome',
      width: 200,
      renderCell: (params) => (
        <Box display="flex" alignItems="center" gap={1}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
            {getCategoryIcon(params.row.categoria)}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {params.value}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {params.row.marca} {params.row.modello}
            </Typography>
          </Box>
        </Box>
      )
    },
    {
      field: 'tipologia',
      headerName: 'Tipologia',
      width: 150
    },
    {
      field: 'stato',
      headerName: 'Stato',
      width: 130,
      renderCell: (params) => (
        <Chip
          icon={getStatusIcon(params.value)}
          label={getStatusLabel(params.value)}
          color={getStatusColor(params.value)}
          size="small"
        />
      )
    },
    {
      field: 'statoConservazione',
      headerName: 'Conservazione',
      width: 120,
      renderCell: (params) => {
        const getConservationColor = (stato) => {
          switch (stato) {
            case 'Ottimo': return 'success';
            case 'Buono': return 'info';
            case 'Usato': return 'warning';
            case 'Danneggiato': return 'error';
            default: return 'default';
          }
        };
        return (
          <Chip
            label={params.value}
            color={getConservationColor(params.value)}
            size="small"
            variant="outlined"
          />
        );
      }
    },
    {
      field: 'oreUtilizzoTotali',
      headerName: 'Ore Utilizzo',
      width: 100,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.value}h
        </Typography>
      )
    },
    {
      field: 'ubicazione',
      headerName: 'Ubicazione',
      width: 120
    },
    {
      field: 'immagine',
      headerName: 'Immagine',
      width: 80,
      sortable: false,
      renderCell: (params) => {
        const imageUrl = params.value || getDefaultImageByCategory(params.row.categoria);
        return (
          <IconButton
            size="small"
            onClick={() => handleViewImage(imageUrl)}
            title="Visualizza immagine"
          >
            <ImageIcon color="primary" />
          </IconButton>
        );
      }
    },
    {
      field: 'manualePDF',
      headerName: 'Manuale',
      width: 80,
      sortable: false,
      renderCell: (params) => (
        params.value ? (
          <IconButton
            size="small"
            onClick={() => handleViewPDF(params.value)}
            title="Visualizza manuale PDF"
          >
            <PdfIcon color="primary" />
          </IconButton>
        ) : (
          <PdfIcon color="disabled" />
        )
      )
    },
    {
      field: 'assegnatario',
      headerName: 'Assegnatario',
      width: 150,
      renderCell: (params) => (
        params.value ? (
          <Typography variant="body2">{params.value}</Typography>
        ) : (
          <Typography variant="body2" color="text.secondary">-</Typography>
        )
      )
    },
    {
      field: 'valoreAmmortamento',
      headerName: 'Valore Attuale (€)',
      width: 130,
      renderCell: (params) => (
        <Box>
          <Typography variant="body2" fontWeight={600}>
            €{(params.value || 0).toLocaleString()}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            (€{(params.row.costoAcquisto || 0).toLocaleString()} orig.)
          </Typography>
        </Box>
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
          <MoreIcon />
        </IconButton>
      )
    }
  ];

  return (
    <Box 
      className="fade-in"
      sx={{
        minHeight: '100vh',
        background: 'transparent',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 50%, rgba(240, 147, 251, 0.1) 100%)',
          backdropFilter: 'blur(20px)',
          zIndex: -1,
          pointerEvents: 'none'
        }
      }}
    >
      {/* Header Moderno */}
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
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" position="relative" zIndex={1}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Box 
                sx={{
                  p: 2,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  mr: 3,
                  animation: 'float 3s ease-in-out infinite'
                }}
              >
                <VideoLibrary sx={{ fontSize: 32, color: '#fff' }} />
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
                    textShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    mb: 1
                  }}
                >
                  Gestione Attrezzature
                </Typography>
                <Typography 
                  variant="h6" 
                  sx={{
                    color: 'rgba(0, 0, 0, 0.7)',
                    fontWeight: 500
                  }}
                >
                  Inventario completo delle attrezzature video e audio
                </Typography>
              </Box>
            </Box>
            
            {/* Statistiche Rapide */}
            <Box sx={{ display: 'flex', gap: 3, mt: 3 }}>
              <Box 
                sx={{
                  textAlign: 'center',
                  p: 2,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(34, 197, 94, 0.1) 100%)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(34, 197, 94, 0.3)'
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#22c55e' }}>
                  {equipment.filter(e => e.stato === 'disponibile').length}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(0, 0, 0, 0.7)' }}>
                  Disponibili
                </Typography>
              </Box>
              <Box 
                sx={{
                  textAlign: 'center',
                  p: 2,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(59, 130, 246, 0.1) 100%)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(59, 130, 246, 0.3)'
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#3b82f6' }}>
                  {equipment.filter(e => e.stato === 'in_uso').length}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(0, 0, 0, 0.7)' }}>
                  In Uso
                </Typography>
              </Box>
              <Box 
                sx={{
                  textAlign: 'center',
                  p: 2,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(245, 158, 11, 0.1) 100%)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(245, 158, 11, 0.3)'
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#f59e0b' }}>
                  {equipment.filter(e => e.stato === 'manutenzione').length}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(0, 0, 0, 0.7)' }}>
                  Manutenzione
                </Typography>
              </Box>
            </Box>
          </Box>
          
          {/* Azioni Rapide */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-end' }}>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                startIcon={<AnalyticsIcon />}
                onClick={() => setShowAnalytics(true)}
                sx={{
                  backdropFilter: 'blur(10px)',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: '#667eea',
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.2)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                Analytics
              </Button>
              <Button
                variant="outlined"
                startIcon={<QrCodeIcon />}
                onClick={() => setShowQRGenerator(true)}
                sx={{
                  backdropFilter: 'blur(10px)',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: '#667eea',
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.2)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                QR Code
              </Button>
              <Button
                variant="outlined"
                startIcon={<EventIcon />}
                onClick={() => setShowBookingSystem(true)}
                sx={{
                  backdropFilter: 'blur(10px)',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: '#667eea',
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.2)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                Prenotazioni
              </Button>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                startIcon={<GpsFixedIcon />}
                onClick={() => setShowGPSTracking(true)}
                sx={{
                  backdropFilter: 'blur(10px)',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: '#667eea',
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.2)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                GPS
              </Button>
              <Button
                variant="outlined"
                startIcon={<NotificationsIcon />}
                onClick={() => setShowNotificationSystem(true)}
                sx={{
                  backdropFilter: 'blur(10px)',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: '#667eea',
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.2)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                Notifiche
              </Button>
              <Button
                variant="outlined"
                startIcon={<StarIcon />}
                onClick={() => setShowRatingSystem(true)}
                sx={{
                  backdropFilter: 'blur(10px)',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: '#667eea',
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.2)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                Valutazioni
              </Button>
            </Box>
            
            {hasPermission('manage_equipment') && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                size="large"
                onClick={() => setAddDialogOpen(true)}
                sx={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 35px rgba(102, 126, 234, 0.4)'
                  }
                }}
              >
                Nuova Attrezzatura
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      {/* Filtri e ricerca moderni */}
      <Box 
        sx={{
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.15) 100%)',
          backdropFilter: 'blur(20px)',
          borderRadius: 4,
          border: '1px solid rgba(255, 255, 255, 0.2)',
          p: 3,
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
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <SearchIcon sx={{ mr: 2, color: '#667eea', fontSize: 28 }} />
            <Typography 
              variant="h5" 
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              Ricerca e Filtri Avanzati
            </Typography>
          </Box>
          
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                placeholder="Cerca per nome, codice, descrizione, marca, modello..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    background: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: 3,
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.9)'
                    },
                    '&.Mui-focused': {
                      background: 'rgba(255, 255, 255, 0.95)',
                      boxShadow: '0 8px 25px rgba(102, 126, 234, 0.15)'
                    }
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#667eea' }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={2.5}>
              <FormControl fullWidth>
                <InputLabel sx={{ color: '#667eea', fontWeight: 600 }}>Stato</InputLabel>
                <Select
                  value={statusFilter}
                  label="Stato"
                  onChange={(e) => setStatusFilter(e.target.value)}
                  sx={{
                    background: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: 3,
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.9)'
                    },
                    '&.Mui-focused': {
                      background: 'rgba(255, 255, 255, 0.95)',
                      boxShadow: '0 8px 25px rgba(102, 126, 234, 0.15)'
                    }
                  }}
                >
                  <MenuItem value="all">🔄 Tutti gli stati</MenuItem>
                  <MenuItem value="disponibile">✅ Disponibile</MenuItem>
                  <MenuItem value="in_uso">🔄 In Uso</MenuItem>
                  <MenuItem value="manutenzione">⚠️ Manutenzione</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={2.5}>
              <FormControl fullWidth>
                <InputLabel sx={{ color: '#667eea', fontWeight: 600 }}>Categoria</InputLabel>
                <Select
                  value={categoryFilter}
                  label="Categoria"
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  sx={{
                    background: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: 3,
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.9)'
                    },
                    '&.Mui-focused': {
                      background: 'rgba(255, 255, 255, 0.95)',
                      boxShadow: '0 8px 25px rgba(102, 126, 234, 0.15)'
                    }
                  }}
                >
                  <MenuItem value="all">📂 Tutte le categorie</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category} value={category}>
                      📁 {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setCategoryFilter('all');
                }}
                sx={{
                  height: 56,
                  background: 'rgba(255, 255, 255, 0.8)',
                  backdropFilter: 'blur(10px)',
                  border: '2px solid rgba(102, 126, 234, 0.3)',
                  borderRadius: 3,
                  color: '#667eea',
                  fontWeight: 600,
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.9)',
                    border: '2px solid rgba(102, 126, 234, 0.5)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(102, 126, 234, 0.2)'
                  }
                }}
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Box>

      {/* Tabella attrezzature moderna */}
      <Box 
        sx={{
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.15) 100%)',
          backdropFilter: 'blur(20px)',
          borderRadius: 4,
          border: '1px solid rgba(255, 255, 255, 0.2)',
          overflow: 'hidden',
          position: 'relative',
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
        <Box sx={{ position: 'relative', zIndex: 1, height: 600 }}>
          <DataGrid
            rows={filteredEquipment}
            columns={columns}
            loading={loading}
            pageSize={10}
            rowsPerPageOptions={[10, 25, 50]}
            disableSelectionOnClick
            sx={{
              border: 'none',
              background: 'transparent',
              '& .MuiDataGrid-cell': {
                borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
                color: 'rgba(0, 0, 0, 0.8)',
                fontWeight: 500
              },
              '& .MuiDataGrid-columnHeaders': {
                background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%)',
                backdropFilter: 'blur(10px)',
                borderBottom: '2px solid rgba(102, 126, 234, 0.3)',
                color: '#667eea',
                fontWeight: 700,
                fontSize: '0.95rem'
              },
              '& .MuiDataGrid-row': {
                '&:hover': {
                  background: 'rgba(102, 126, 234, 0.08)',
                  backdropFilter: 'blur(10px)'
                }
              },
              '& .MuiDataGrid-footerContainer': {
                background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                backdropFilter: 'blur(10px)',
                borderTop: '1px solid rgba(255, 255, 255, 0.2)'
              },
              '& .MuiTablePagination-root': {
                color: 'rgba(0, 0, 0, 0.8)'
              }
            }}
          />
        </Box>
      </Box>

      {/* Menu azioni */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleView(selectedItem)}>
          <ListItemIcon>
            <ViewIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Visualizza</ListItemText>
        </MenuItem>
        {hasPermission('manage_equipment') && [
          <MenuItem key="edit" onClick={() => handleEdit(selectedItem)}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Modifica</ListItemText>
          </MenuItem>,
          <MenuItem key="assign" onClick={() => handleAssign(selectedItem)}>
            <ListItemIcon>
              <AssignIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Assegna</ListItemText>
          </MenuItem>,
          <MenuItem key="upload-image" onClick={() => handleUploadImage(selectedItem)}>
            <ListItemIcon>
              <ImageIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Carica Immagine</ListItemText>
          </MenuItem>,
          <MenuItem key="upload-manual" onClick={() => handleUploadManual(selectedItem)}>
            <ListItemIcon>
              <PdfIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Carica Manuale</ListItemText>
          </MenuItem>,
          <MenuItem key="delete" onClick={() => handleDelete(selectedItem)}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Elimina</ListItemText>
          </MenuItem>
        ]}
      </Menu>

      {/* Dialog dettagli */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Dettagli Attrezzatura
        </DialogTitle>
        <DialogContent>
          {selectedEquipment && (
            <Grid container spacing={3} sx={{ mt: 1 }}>
              {/* Informazioni Base */}
              <Grid item xs={12}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Informazioni Base
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Codice</Typography>
                <Typography variant="body1" fontWeight={600} gutterBottom>
                  {selectedEquipment.codice}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Codice a Barre</Typography>
                <Typography variant="body1" fontWeight={600} gutterBottom>
                  {selectedEquipment.codiceBarre}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Nome</Typography>
                <Typography variant="body1" fontWeight={600} gutterBottom>
                  {selectedEquipment.nome}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Descrizione</Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedEquipment.descrizione}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Categoria</Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedEquipment.categoria}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Tipologia</Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedEquipment.tipologia}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Marca</Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedEquipment.marca}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Modello</Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedEquipment.modello}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Numero Serie</Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedEquipment.numeroSerie}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Ubicazione</Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedEquipment.ubicazione}
                </Typography>
              </Grid>

              {/* Stato e Conservazione */}
              <Grid item xs={12}>
                <Typography variant="h6" color="primary" gutterBottom sx={{ mt: 2 }}>
                  Stato e Conservazione
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Stato Operativo</Typography>
                <Chip
                  icon={getStatusIcon(selectedEquipment.stato)}
                  label={getStatusLabel(selectedEquipment.stato)}
                  color={getStatusColor(selectedEquipment.stato)}
                  size="small"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Stato di Conservazione</Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedEquipment.statoConservazione}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Ore di Utilizzo Totali</Typography>
                <Typography variant="body1" fontWeight={600} gutterBottom>
                  {selectedEquipment.oreUtilizzoTotali} ore
                </Typography>
              </Grid>

              {/* Informazioni Economiche */}
              <Grid item xs={12}>
                <Typography variant="h6" color="primary" gutterBottom sx={{ mt: 2 }}>
                  Informazioni Economiche
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Data Acquisto</Typography>
                <Typography variant="body1" gutterBottom>
                  {new Date(selectedEquipment.dataAcquisto).toLocaleDateString('it-IT')}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Costo di Acquisto</Typography>
                <Typography variant="body1" fontWeight={600} gutterBottom>
                  €{(selectedEquipment.costoAcquisto || 0).toLocaleString()}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Valore Attuale (Ammortizzato)</Typography>
                <Typography variant="body1" fontWeight={600} gutterBottom>
                  €{(selectedEquipment.valoreAmmortamento || 0).toLocaleString()}
                </Typography>
              </Grid>

              {/* Manutenzione */}
              <Grid item xs={12}>
                <Typography variant="h6" color="primary" gutterBottom sx={{ mt: 2 }}>
                  Manutenzione
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Prossima Manutenzione</Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedEquipment.programmaManutenzione?.prossimaManutenzione 
                    ? new Date(selectedEquipment.programmaManutenzione.prossimaManutenzione).toLocaleDateString('it-IT')
                    : 'Non programmata'
                  }
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Tipo Manutenzione</Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedEquipment.programmaManutenzione?.tipoManutenzione || 'Non specificato'}
                </Typography>
              </Grid>
              {selectedEquipment.costiManutenzione && selectedEquipment.costiManutenzione.length > 0 && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Storico Manutenzioni</Typography>
                  {selectedEquipment.costiManutenzione.map((manutenzione, index) => (
                    <Box key={index} sx={{ mb: 1, p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="body2">
                        <strong>{new Date(manutenzione.data).toLocaleDateString('it-IT')}</strong> - {manutenzione.tipo}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Costo: €{manutenzione.costo} - Tecnico: {manutenzione.tecnico}
                      </Typography>
                    </Box>
                  ))}
                </Grid>
              )}

              {/* Assegnazione */}
              {selectedEquipment.assegnatario && (
                <>
                  <Grid item xs={12}>
                    <Typography variant="h6" color="primary" gutterBottom sx={{ mt: 2 }}>
                      Assegnazione Attuale
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="text.secondary">Assegnatario</Typography>
                    <Typography variant="body1" gutterBottom>
                      {selectedEquipment.assegnatario}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="text.secondary">Data Assegnazione</Typography>
                    <Typography variant="body1" gutterBottom>
                      {new Date(selectedEquipment.dataAssegnazione).toLocaleDateString('it-IT')}
                    </Typography>
                  </Grid>
                </>
              )}

              {/* Note e Documenti */}
              <Grid item xs={12}>
                <Typography variant="h6" color="primary" gutterBottom sx={{ mt: 2 }}>
                  Note e Documenti
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Note</Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedEquipment.note || 'Nessuna nota'}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Immagine Identificativa</Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  {selectedEquipment.immagine ? (
                    <>
                      <Box
                        component="img"
                        src={selectedEquipment.immagine}
                        alt="Immagine attrezzatura"
                        sx={{
                          width: 60,
                          height: 60,
                          objectFit: 'cover',
                          borderRadius: 1,
                          border: '1px solid #e0e0e0'
                        }}
                      />
                      <Button
                        size="small"
                        startIcon={<ImageIcon />}
                        onClick={() => handleViewImage(selectedEquipment.immagine)}
                      >
                        Visualizza
                      </Button>
                    </>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Nessuna immagine
                    </Typography>
                  )}
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Manuale d'Uso (PDF)</Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  {selectedEquipment.manualePDF ? (
                    <>
                      <PdfIcon color="primary" sx={{ fontSize: 40 }} />
                      <Button
                        size="small"
                        startIcon={<PdfIcon />}
                        onClick={() => handleViewPDF(selectedEquipment.manualePDF)}
                      >
                        Visualizza PDF
                      </Button>
                    </>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Nessun manuale
                    </Typography>
                  )}
                </Box>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Chiudi</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Upload File */}
      <Dialog
        open={uploadDialogOpen}
        onClose={() => {
          setUploadDialogOpen(false);
          setSelectedFile(null);
          setUploadProgress(0);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {uploadType === 'image' ? 'Carica Immagine' : 'Carica Manuale PDF'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            {selectedEquipment && (
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Attrezzatura: <strong>{selectedEquipment.nome}</strong>
              </Typography>
            )}
            
            <Box
              sx={{
                border: '2px dashed #ccc',
                borderRadius: 2,
                p: 3,
                textAlign: 'center',
                mt: 2,
                cursor: 'pointer',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'action.hover'
                }
              }}
              onClick={() => document.getElementById('file-upload').click()}
            >
              <input
                id="file-upload"
                type="file"
                accept={uploadType === 'image' ? 'image/*' : '.pdf'}
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />
              
              {selectedFile ? (
                <Box>
                  <Typography variant="h6" color="primary" gutterBottom>
                    {uploadType === 'image' ? <ImageIcon /> : <PdfIcon />}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedFile.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <UploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                  <Typography variant="body1" gutterBottom>
                    Clicca per selezionare {uploadType === 'image' ? 'un\'immagine' : 'un PDF'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {uploadType === 'image' 
                      ? 'Formati supportati: JPG, PNG, GIF (max 5MB)'
                      : 'Formato supportato: PDF (max 100MB)'
                    }
                  </Typography>
                </Box>
              )}
            </Box>

            {uploadProgress > 0 && uploadProgress < 100 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" gutterBottom>
                  Upload in corso... {uploadProgress}%
                </Typography>
                <Box
                  sx={{
                    width: '100%',
                    height: 8,
                    bgcolor: 'grey.200',
                    borderRadius: 1,
                    overflow: 'hidden'
                  }}
                >
                  <Box
                    sx={{
                      width: `${uploadProgress}%`,
                      height: '100%',
                      bgcolor: 'primary.main',
                      transition: 'width 0.3s ease'
                    }}
                  />
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => {
              setUploadDialogOpen(false);
              setSelectedFile(null);
              setUploadProgress(0);
            }}
          >
            Annulla
          </Button>
          <Button
            variant="contained"
            onClick={handleUpload}
            disabled={!selectedFile || (uploadProgress > 0 && uploadProgress < 100)}
            startIcon={<UploadIcon />}
          >
            {uploadProgress > 0 && uploadProgress < 100 ? 'Caricamento...' : 'Carica'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Aggiunta Attrezzatura */}
      <Dialog 
        open={addDialogOpen} 
        onClose={() => setAddDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <AddIcon color="primary" />
            <Typography variant="h6">Aggiungi Nuova Attrezzatura</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* Informazioni Base */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom color="primary">
                Informazioni Base
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nome Attrezzatura *"
                value={newEquipment.nome}
                onChange={(e) => handleInputChange('nome', e.target.value)}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Codice Identificativo *"
                value={newEquipment.codice}
                onChange={(e) => handleInputChange('codice', e.target.value)}
                required
                helperText="Codice univoco per l'attrezzatura"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Codice a Barre"
                value={newEquipment.codiceBarre}
                onChange={(e) => handleInputChange('codiceBarre', e.target.value)}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
               <Box display="flex" gap={1}>
                 <FormControl fullWidth required>
                   <InputLabel>Categoria *</InputLabel>
                   <Select
                     value={newEquipment.categoria}
                     onChange={(e) => handleInputChange('categoria', e.target.value)}
                     label="Categoria *"
                   >
                     {categories.map((category) => (
                       <MenuItem key={category} value={category}>
                         {category}
                       </MenuItem>
                     ))}
                   </Select>
                 </FormControl>
                 <Button
                   variant="outlined"
                   onClick={() => setNewCategoryDialogOpen(true)}
                   sx={{ minWidth: 'auto', px: 2 }}
                   title="Aggiungi nuova categoria"
                 >
                   <AddIcon />
                 </Button>
               </Box>
             </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Descrizione"
                value={newEquipment.descrizione}
                onChange={(e) => handleInputChange('descrizione', e.target.value)}
                multiline
                rows={3}
                helperText="Descrizione dettagliata dell'attrezzatura"
              />
            </Grid>

            {/* Dettagli Tecnici */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 2 }}>
                Dettagli Tecnici
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Tipologia"
                value={newEquipment.tipologia}
                onChange={(e) => handleInputChange('tipologia', e.target.value)}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Marca"
                value={newEquipment.marca}
                onChange={(e) => handleInputChange('marca', e.target.value)}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Modello"
                value={newEquipment.modello}
                onChange={(e) => handleInputChange('modello', e.target.value)}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Numero di Serie"
                value={newEquipment.numeroSerie}
                onChange={(e) => handleInputChange('numeroSerie', e.target.value)}
              />
            </Grid>

            {/* Stato e Ubicazione */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 2 }}>
                Stato e Ubicazione
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Stato</InputLabel>
                <Select
                  value={newEquipment.stato}
                  onChange={(e) => handleInputChange('stato', e.target.value)}
                  label="Stato"
                >
                  <MenuItem value="disponibile">Disponibile</MenuItem>
                  <MenuItem value="in_uso">In Uso</MenuItem>
                  <MenuItem value="manutenzione">In Manutenzione</MenuItem>
                  <MenuItem value="fuori_servizio">Fuori Servizio</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Stato di Conservazione</InputLabel>
                <Select
                  value={newEquipment.statoConservazione}
                  onChange={(e) => handleInputChange('statoConservazione', e.target.value)}
                  label="Stato di Conservazione"
                >
                  <MenuItem value="Ottimo">Ottimo</MenuItem>
                  <MenuItem value="Buono">Buono</MenuItem>
                  <MenuItem value="Discreto">Discreto</MenuItem>
                  <MenuItem value="Scarso">Scarso</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Ubicazione"
                value={newEquipment.ubicazione}
                onChange={(e) => handleInputChange('ubicazione', e.target.value)}
                helperText="Es: Studio A, Magazzino, Sala Regia"
              />
            </Grid>

            {/* Informazioni Economiche */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 2 }}>
                Informazioni Economiche
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Data di Acquisto"
                type="date"
                value={newEquipment.dataAcquisto}
                onChange={(e) => handleInputChange('dataAcquisto', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Costo di Acquisto (€)"
                type="number"
                value={newEquipment.costoAcquisto}
                onChange={(e) => handleInputChange('costoAcquisto', e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">€</InputAdornment>,
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Note"
                value={newEquipment.note}
                onChange={(e) => handleInputChange('note', e.target.value)}
                multiline
                rows={3}
                helperText="Note aggiuntive, istruzioni speciali, etc."
              />
            </Grid>

            {/* File e Documenti */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 2 }}>
                File e Documenti
              </Typography>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Immagine Identificativa"
                value={newEquipment.immagine}
                onChange={(e) => handleInputChange('immagine', e.target.value)}
                placeholder="Inserisci URL dell'immagine o carica un file"
                helperText="URL dell'immagine identificativa dell'attrezzatura"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <ImageIcon />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <Button
                        component="label"
                        variant="outlined"
                        size="small"
                        startIcon={<UploadIcon />}
                      >
                        Carica
                        <input
                          type="file"
                          hidden
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              // Validazione del file immagine
                              if (!file.type.startsWith('image/')) {
                                toast.error('Seleziona un file immagine valido');
                                return;
                              }
                              if (file.size > 5 * 1024 * 1024) { // 5MB
                                toast.error('L\'immagine deve essere inferiore a 5MB');
                                return;
                              }
                              // Simulazione URL del file caricato
                              const fileUrl = `/images/equipment/${file.name}`;
                              handleInputChange('immagine', fileUrl);
                              toast.success('Immagine caricata con successo');
                            }
                          }}
                        />
                      </Button>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Manuale d'Uso (PDF)"
                value={newEquipment.manualePdf}
                onChange={(e) => handleInputChange('manualePdf', e.target.value)}
                placeholder="Inserisci URL del manuale PDF o carica un file"
                helperText="URL del manuale d'uso in formato PDF"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PdfIcon />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <Button
                        component="label"
                        variant="outlined"
                        size="small"
                        startIcon={<UploadIcon />}
                      >
                        Carica
                        <input
                          type="file"
                          hidden
                          accept=".pdf,application/pdf"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              // Validazione del file PDF
                              if (file.type !== 'application/pdf') {
                                toast.error('Seleziona un file PDF valido');
                                return;
                              }
                              if (file.size > 100 * 1024 * 1024) { // 100MB
                                toast.error('Il PDF deve essere inferiore a 100MB');
                                return;
                              }
                              // Simulazione URL del file caricato
                              const fileUrl = `/manuals/${file.name}`;
                              handleInputChange('manualePdf', fileUrl);
                              toast.success('Manuale PDF caricato con successo');
                            }
                          }}
                        />
                      </Button>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={() => {
              setAddDialogOpen(false);
              setNewEquipment({
                codice: '',
                codiceBarre: '',
                nome: '',
                descrizione: '',
                categoria: '',
                tipologia: '',
                marca: '',
                modello: '',
                numeroSerie: '',
                stato: 'disponibile',
                statoConservazione: 'Ottimo',
                ubicazione: '',
                dataAcquisto: '',
                costoAcquisto: '',
                note: ''
              });
            }}
            size="large"
          >
            Annulla
          </Button>
          <Button
            variant="contained"
            onClick={handleAddEquipment}
            size="large"
            startIcon={<AddIcon />}
            disabled={!newEquipment.nome || !newEquipment.codice || !newEquipment.categoria}
          >
            Aggiungi Attrezzatura
          </Button>
        </DialogActions>
       </Dialog>

       {/* Dialog Nuova Categoria */}
       <Dialog 
         open={newCategoryDialogOpen} 
         onClose={() => {
           setNewCategoryDialogOpen(false);
           setNewCategoryName('');
         }}
         maxWidth="sm"
         fullWidth
       >
         <DialogTitle>
           <Box display="flex" alignItems="center" gap={1}>
             <AddIcon color="primary" />
             <Typography variant="h6">Aggiungi Nuova Categoria</Typography>
           </Box>
         </DialogTitle>
         <DialogContent>
           <Box sx={{ mt: 2 }}>
             <TextField
               fullWidth
               label="Nome Categoria"
               value={newCategoryName}
               onChange={(e) => setNewCategoryName(e.target.value)}
               placeholder="Es: Droni, Stabilizzatori, etc."
               helperText="Inserisci il nome della nuova categoria di attrezzature"
               onKeyPress={(e) => {
                 if (e.key === 'Enter') {
                   handleAddCategory();
                 }
               }}
               autoFocus
             />
           </Box>
         </DialogContent>
         <DialogActions sx={{ p: 3 }}>
           <Button 
             onClick={() => {
               setNewCategoryDialogOpen(false);
               setNewCategoryName('');
             }}
             size="large"
           >
             Annulla
           </Button>
           <Button
             variant="contained"
             onClick={handleAddCategory}
             size="large"
             startIcon={<AddIcon />}
             disabled={!newCategoryName.trim()}
           >
             Aggiungi Categoria
           </Button>
         </DialogActions>
       </Dialog>

       {/* Dialog per assegnare attrezzatura */}
       <Dialog
         open={assignDialogOpen}
         onClose={() => setAssignDialogOpen(false)}
         maxWidth="sm"
         fullWidth
       >
         <DialogTitle>
           {selectedAssignEquipment?.assegnatario ? 'Modifica Assegnazione' : 'Assegna Attrezzatura'}
           <Typography variant="subtitle2" color="text.secondary">
             {selectedAssignEquipment?.nome} - {selectedAssignEquipment?.codice}
           </Typography>
         </DialogTitle>
         <DialogContent>
           <Grid container spacing={3} sx={{ mt: 1 }}>
             <Grid item xs={12}>
               <FormControl fullWidth>
                 <InputLabel>Assegnatario *</InputLabel>
                 <Select
                   value={assignmentData.assegnatario}
                   onChange={(e) => handleAssignmentInputChange('assegnatario', e.target.value)}
                   label="Assegnatario *"
                 >
                   {availableUsers.map((user) => (
                     <MenuItem key={user} value={user}>
                       {user}
                     </MenuItem>
                   ))}
                 </Select>
               </FormControl>
             </Grid>
             
             <Grid item xs={12}>
               <TextField
                 fullWidth
                 label="Data Assegnazione"
                 type="date"
                 value={assignmentData.dataAssegnazione}
                 onChange={(e) => handleAssignmentInputChange('dataAssegnazione', e.target.value)}
                 InputLabelProps={{
                   shrink: true,
                 }}
               />
             </Grid>
             
             <Grid item xs={12}>
               <TextField
                 fullWidth
                 label="Scopo/Progetto"
                 value={assignmentData.scopo}
                 onChange={(e) => handleAssignmentInputChange('scopo', e.target.value)}
                 multiline
                 rows={2}
               />
             </Grid>
             
             <Grid item xs={12}>
               <TextField
                 fullWidth
                 label="Note"
                 value={assignmentData.note}
                 onChange={(e) => handleAssignmentInputChange('note', e.target.value)}
                 multiline
                 rows={3}
               />
             </Grid>
           </Grid>
         </DialogContent>
         <DialogActions>
           <Button onClick={() => setAssignDialogOpen(false)}>
             Annulla
           </Button>
           {selectedAssignEquipment?.assegnatario && (
             <Button 
               onClick={handleUnassign}
               color="warning"
               variant="outlined"
             >
               Rimuovi Assegnazione
             </Button>
           )}
           <Button 
             onClick={handleSaveAssignment}
             variant="contained"
             color="primary"
           >
             {selectedAssignEquipment?.assegnatario ? 'Aggiorna' : 'Assegna'}
           </Button>
         </DialogActions>
       </Dialog>

       {/* Dialog per modificare attrezzatura */}
       <Dialog
         open={editDialogOpen}
         onClose={() => setEditDialogOpen(false)}
         maxWidth="md"
         fullWidth
       >
         <DialogTitle>
           Modifica Attrezzatura
         </DialogTitle>
         <DialogContent>
           <Grid container spacing={3} sx={{ mt: 1 }}>
             {/* Informazioni Base */}
             <Grid item xs={12}>
               <Typography variant="h6" gutterBottom color="primary">
                 Informazioni Base
               </Typography>
             </Grid>
             
             <Grid item xs={12} md={6}>
               <TextField
                 fullWidth
                 label="Nome Attrezzatura *"
                 value={editEquipment.nome || ''}
                 onChange={(e) => handleEditInputChange('nome', e.target.value)}
                 required
               />
             </Grid>
             
             <Grid item xs={12} md={6}>
               <TextField
                 fullWidth
                 label="Codice Identificativo *"
                 value={editEquipment.codice || ''}
                 onChange={(e) => handleEditInputChange('codice', e.target.value)}
                 required
               />
             </Grid>
             
             <Grid item xs={12} md={6}>
               <TextField
                 fullWidth
                 label="Codice a Barre"
                 value={editEquipment.codiceBarre || ''}
                 onChange={(e) => handleEditInputChange('codiceBarre', e.target.value)}
               />
             </Grid>
             
             <Grid item xs={12} md={6}>
               <Box display="flex" gap={1}>
                 <FormControl fullWidth required>
                   <InputLabel>Categoria *</InputLabel>
                   <Select
                     value={editEquipment.categoria || ''}
                     onChange={(e) => handleEditInputChange('categoria', e.target.value)}
                     label="Categoria *"
                   >
                     {categories.map((category) => (
                       <MenuItem key={category} value={category}>
                         {category}
                       </MenuItem>
                     ))}
                   </Select>
                 </FormControl>
                 <Button
                   variant="outlined"
                   onClick={() => setNewCategoryDialogOpen(true)}
                   sx={{ minWidth: 'auto', px: 2 }}
                   title="Aggiungi nuova categoria"
                 >
                   <AddIcon />
                 </Button>
               </Box>
             </Grid>
             
             <Grid item xs={12}>
               <TextField
                 fullWidth
                 label="Descrizione"
                 value={editEquipment.descrizione || ''}
                 onChange={(e) => handleEditInputChange('descrizione', e.target.value)}
                 multiline
                 rows={3}
                 helperText="Descrizione dettagliata dell'attrezzatura"
               />
             </Grid>

             {/* Dettagli Tecnici */}
             <Grid item xs={12}>
               <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 2 }}>
                 Dettagli Tecnici
               </Typography>
             </Grid>
             
             <Grid item xs={12} md={6}>
               <TextField
                 fullWidth
                 label="Tipologia"
                 value={editEquipment.tipologia || ''}
                 onChange={(e) => handleEditInputChange('tipologia', e.target.value)}
               />
             </Grid>
             
             <Grid item xs={12} md={6}>
               <TextField
                 fullWidth
                 label="Numero Serie"
                 value={editEquipment.numeroSerie || ''}
                 onChange={(e) => handleEditInputChange('numeroSerie', e.target.value)}
               />
             </Grid>
             
             <Grid item xs={12} md={6}>
               <TextField
                 fullWidth
                 label="Marca"
                 value={editEquipment.marca || ''}
                 onChange={(e) => handleEditInputChange('marca', e.target.value)}
               />
             </Grid>
             
             <Grid item xs={12} md={6}>
               <TextField
                 fullWidth
                 label="Modello"
                 value={editEquipment.modello || ''}
                 onChange={(e) => handleEditInputChange('modello', e.target.value)}
               />
             </Grid>
             
             <Grid item xs={12} md={6}>
               <FormControl fullWidth>
                 <InputLabel>Stato Conservazione</InputLabel>
                 <Select
                   value={editEquipment.statoConservazione || ''}
                   onChange={(e) => handleEditInputChange('statoConservazione', e.target.value)}
                   label="Stato Conservazione"
                 >
                   <MenuItem value="ottimo">Ottimo</MenuItem>
                   <MenuItem value="buono">Buono</MenuItem>
                   <MenuItem value="discreto">Discreto</MenuItem>
                   <MenuItem value="da_riparare">Da Riparare</MenuItem>
                 </Select>
               </FormControl>
             </Grid>
             
             <Grid item xs={12} md={6}>
               <TextField
                 fullWidth
                 label="Data Acquisto"
                 type="date"
                 value={editEquipment.dataAcquisto || ''}
                 onChange={(e) => handleEditInputChange('dataAcquisto', e.target.value)}
                 InputLabelProps={{
                   shrink: true,
                 }}
               />
             </Grid>
             
             <Grid item xs={12} md={6}>
               <FormControl fullWidth>
                 <InputLabel>Stato</InputLabel>
                 <Select
                   value={editEquipment.stato || 'disponibile'}
                   onChange={(e) => handleEditInputChange('stato', e.target.value)}
                   label="Stato"
                 >
                   <MenuItem value="disponibile">Disponibile</MenuItem>
                   <MenuItem value="in_uso">In Uso</MenuItem>
                   <MenuItem value="manutenzione">In Manutenzione</MenuItem>
                 </Select>
               </FormControl>
             </Grid>
             
             <Grid item xs={12} md={6}>
               <TextField
                 fullWidth
                 label="Ubicazione"
                 value={editEquipment.ubicazione || ''}
                 onChange={(e) => handleEditInputChange('ubicazione', e.target.value)}
               />
             </Grid>

             {/* Dati Finanziari */}
             <Grid item xs={12}>
               <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 2 }}>
                 Dati Finanziari
               </Typography>
             </Grid>
             
             <Grid item xs={12} md={6}>
               <TextField
                 fullWidth
                 label="Costo Acquisto (€)"
                 type="number"
                 value={editEquipment.costoAcquisto || ''}
                 onChange={(e) => handleEditInputChange('costoAcquisto', e.target.value)}
               />
             </Grid>
             
             <Grid item xs={12} md={6}>
               <TextField
                 fullWidth
                 label="Valore Ammortamento (€)"
                 type="number"
                 value={editEquipment.valoreAmmortamento || ''}
                 onChange={(e) => handleEditInputChange('valoreAmmortamento', e.target.value)}
               />
             </Grid>
             
             <Grid item xs={12}>
               <TextField
                 fullWidth
                 label="Note"
                 multiline
                 rows={3}
                 value={editEquipment.note || ''}
                 onChange={(e) => handleEditInputChange('note', e.target.value)}
                 helperText="Note aggiuntive e informazioni specifiche"
               />
             </Grid>
           </Grid>
         </DialogContent>
         <DialogActions>
           <Button onClick={() => setEditDialogOpen(false)}>
             Annulla
           </Button>
           <Button 
             onClick={handleSaveEdit}
             variant="contained"
             disabled={!editEquipment.nome || !editEquipment.codice || !editEquipment.categoria}
           >
             Salva Modifiche
           </Button>
         </DialogActions>
       </Dialog>

       {/* Dialog per visualizzare immagini */}
       <Dialog
         open={imageViewerOpen}
         onClose={() => setImageViewerOpen(false)}
         maxWidth="md"
         fullWidth
       >
         <DialogTitle>
           Visualizzazione Immagine
         </DialogTitle>
         <DialogContent>
           <Box display="flex" justifyContent="center" alignItems="center" p={2}>
             <img
               src={selectedImage}
               alt="Immagine attrezzatura"
               style={{
                 maxWidth: '100%',
                 maxHeight: '70vh',
                 objectFit: 'contain'
               }}
             />
           </Box>
         </DialogContent>
         <DialogActions>
           <Button onClick={() => setImageViewerOpen(false)}>
             Chiudi
           </Button>
         </DialogActions>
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
           <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
             <AnalyticsIcon color="primary" />
             <Typography variant="h6">Dashboard Analytics Attrezzature</Typography>
           </Box>
         </DialogTitle>
         <DialogContent sx={{ p: 0 }}>
           <EquipmentAnalyticsDashboard 
             equipment={equipment}
             isAdmin={hasPermission('admin')}
           />
         </DialogContent>
         <DialogActions>
           <Button onClick={() => setShowAnalytics(false)}>
             Chiudi
           </Button>
         </DialogActions>
       </Dialog>

       {/* Dialog QR Code Generator */}
       <QRCodeGenerator
         equipment={equipment}
         open={showQRGenerator}
         onClose={() => setShowQRGenerator(false)}
       />

       {/* Dialog Sistema Prenotazioni */}
       <EquipmentBookingSystem
         equipment={equipment}
         open={showBookingSystem}
         onClose={() => setShowBookingSystem(false)}
         currentUser={currentUser}
       />

       {/* Dialog GPS Tracking */}
       <EquipmentGPSTracking
         equipment={equipment}
         open={showGPSTracking}
         onClose={() => setShowGPSTracking(false)}
         currentUser={currentUser}
       />

       {/* Dialog Sistema Notifiche */}
       <EquipmentNotificationSystem
         equipment={equipment}
         open={showNotificationSystem}
         onClose={() => setShowNotificationSystem(false)}
         currentUser={currentUser}
       />

       {/* Dialog Sistema Valutazioni */}
       <EquipmentRatingSystem
         equipment={equipment}
         open={showRatingSystem}
         onClose={() => setShowRatingSystem(false)}
         currentUser={currentUser}
       />

       {/* Dialog Gestione Inventario */}
       <EquipmentInventoryManagement
         equipment={equipment}
         open={showInventoryManagement}
         onClose={() => setShowInventoryManagement(false)}
         currentUser={currentUser}
       />

       {/* Dialog Sistema Report */}
       <EquipmentReportSystem
         equipment={equipment}
         open={showReportSystem}
         onClose={() => setShowReportSystem(false)}
         currentUser={currentUser}
       />
    </Box>
  );
};

export default Equipment;