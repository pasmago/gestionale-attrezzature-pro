import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Grid,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Rating,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Alert,
  Snackbar,
  Autocomplete
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Business as BusinessIcon,
  Star as StarIcon,
  Assignment as ContractIcon,
  History as HistoryIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Download as ExportIcon,
  Upload as ImportIcon,
  Visibility as ViewIcon,
  Build as RepairIcon,
  Store as StoreIcon,
  LocalShipping as SupplierIcon,
  Analytics as AnalyticsIcon,
  Description as DocumentIcon,
  AttachFile as AttachFileIcon
} from '@mui/icons-material';
import SuppliersAnalyticsDashboard from '../components/SuppliersAnalyticsDashboard';
import AdvancedExportDialog from '../components/AdvancedExportDialog';
import DocumentManager from '../components/DocumentManager';

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [selectedTab, setSelectedTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [advancedSearch, setAdvancedSearch] = useState(false);
  const [searchMode, setSearchMode] = useState('OR');
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false); // 'AND' or 'OR'
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
  const [mainView, setMainView] = useState('suppliers');
  const [exportDialog, setExportDialog] = useState(false); // 'suppliers' or 'analytics'
  const [contractDialog, setContractDialog] = useState(false);
  const [editingContract, setEditingContract] = useState(null);
  const [contractForm, setContractForm] = useState({
    name: '',
    value: '',
    startDate: '',
    endDate: '',
    description: '',
    status: 'active',
    paymentTerms: '',
    renewalDate: '',
    contactPerson: ''
  });
  const [orderDialog, setOrderDialog] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [orderForm, setOrderForm] = useState({
    orderNumber: '',
    description: '',
    quantity: '',
    unitPrice: '',
    totalAmount: '',
    orderDate: '',
    deliveryDate: '',
    status: 'pending',
    notes: '',
    category: '',
    supplier: '',
    paymentMethod: ''
  });

  const [formData, setFormData] = useState({
    name: '',
    type: 'supplier', // supplier, vendor, repair_lab
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    website: '',
    contactPerson: '',
    specializations: [],
    rating: 0,
    status: 'active',
    notes: '',
    taxId: '',
    bankDetails: '',
    paymentTerms: '',
    certifications: [],
    contracts: [],
    orderHistory: []
  });

  const supplierTypes = [
    { value: 'supplier', label: 'Fornitore', icon: <SupplierIcon /> },
    { value: 'vendor', label: 'Venditore', icon: <StoreIcon /> },
    { value: 'repair_lab', label: 'Laboratorio Riparazione', icon: <RepairIcon /> }
  ];

  const specializations = [
    'Attrezzature Mediche',
    'Elettronica',
    'Meccanica',
    'Software',
    'Manutenzione',
    'Calibrazione',
    'Riparazione',
    'Installazione',
    'Formazione',
    'Consulenza'
  ];

  const certifications = [
    'ISO 9001',
    'ISO 13485',
    'CE Marking',
    'FDA Approved',
    'GMP Certified',
    'ISO 14001',
    'OHSAS 18001'
  ];

  // Load data from localStorage
  useEffect(() => {
    const savedSuppliers = localStorage.getItem('suppliers');
    if (savedSuppliers) {
      const parsedSuppliers = JSON.parse(savedSuppliers);
      setSuppliers(parsedSuppliers);
      setFilteredSuppliers(parsedSuppliers);
    } else {
      // Initialize with sample data
      const sampleSuppliers = [
        {
          id: 1,
          name: 'MedTech Solutions',
          type: 'supplier',
          email: 'info@medtech.com',
          phone: '+39 02 1234567',
          address: 'Via Milano 123',
          city: 'Milano',
          country: 'Italia',
          website: 'www.medtech.com',
          contactPerson: 'Mario Rossi',
          specializations: ['Attrezzature Mediche', 'Calibrazione'],
          rating: 4.5,
          status: 'active',
          notes: 'Fornitore affidabile per attrezzature mediche',
          taxId: 'IT12345678901',
          certifications: ['ISO 13485', 'CE Marking'],
          contracts: [{ id: 1, name: 'Contratto Annuale 2024', value: 50000, startDate: '2024-01-01', endDate: '2024-12-31' }],
          orderHistory: [{ id: 1, date: '2024-01-15', amount: 15000, items: 'Ecografo portatile' }]
        },
        {
          id: 2,
          name: 'RepairPro Lab',
          type: 'repair_lab',
          email: 'service@repairpro.it',
          phone: '+39 06 9876543',
          address: 'Via Roma 456',
          city: 'Roma',
          country: 'Italia',
          website: 'www.repairpro.it',
          contactPerson: 'Giulia Bianchi',
          specializations: ['Riparazione', 'Manutenzione', 'Elettronica'],
          rating: 4.8,
          status: 'active',
          notes: 'Laboratorio specializzato in riparazioni rapide',
          taxId: 'IT98765432109',
          certifications: ['ISO 9001'],
          contracts: [],
          orderHistory: [{ id: 1, date: '2024-02-10', amount: 2500, items: 'Riparazione monitor paziente' }]
        }
      ];
      setSuppliers(sampleSuppliers);
      setFilteredSuppliers(sampleSuppliers);
      localStorage.setItem('suppliers', JSON.stringify(sampleSuppliers));
    }
  }, []);

  // Filter suppliers
  // Funzione per verificare se un fornitore corrisponde ai criteri di ricerca
  const matchesSearchCriteria = (supplier, searchTerms) => {
    const searchFields = [
      supplier.name,
      supplier.contactPerson,
      supplier.email,
      supplier.phone,
      supplier.address,
      supplier.city,
      supplier.website || '',
      supplier.taxId || '',
      supplier.notes || '',
      ...(supplier.specializations || []),
      ...(supplier.certifications || [])
    ];

    const supplierText = searchFields.join(' ').toLowerCase();

    if (searchMode === 'AND') {
      return searchTerms.every(term => supplierText.includes(term));
    } else {
      return searchTerms.some(term => supplierText.includes(term));
    }
  };

  // Funzione per generare suggerimenti di ricerca
  const generateSearchSuggestions = (inputValue) => {
    if (!inputValue || inputValue.length < 2) {
      return [];
    }

    const suggestions = new Set();
    const input = inputValue.toLowerCase();

    suppliers.forEach(supplier => {
      // Suggerimenti da nomi
      if (supplier.name.toLowerCase().includes(input)) {
        suggestions.add(supplier.name);
      }
      // Suggerimenti da città
      if (supplier.city.toLowerCase().includes(input)) {
        suggestions.add(supplier.city);
      }
      // Suggerimenti da specializzazioni
      supplier.specializations.forEach(spec => {
        if (spec.toLowerCase().includes(input)) {
          suggestions.add(spec);
        }
      });
      // Suggerimenti da certificazioni
      if (supplier.certifications) {
        supplier.certifications.forEach(cert => {
          if (cert.toLowerCase().includes(input)) {
            suggestions.add(cert);
          }
        });
      }
      // Suggerimenti da tipi
      if (supplier.type.toLowerCase().includes(input)) {
        const typeLabel = supplierTypes.find(t => t.value === supplier.type)?.label;
        if (typeLabel) suggestions.add(typeLabel);
      }
    });

    return Array.from(suggestions).slice(0, 5);
  };

  // Funzione per evidenziare i termini di ricerca nel testo
  const highlightSearchTerms = (text, searchTerms) => {
    if (!text || !searchTerms || searchTerms.length === 0) {
      return text;
    }

    let highlightedText = text;
    searchTerms.forEach(term => {
      if (term.length > 1) {
        const regex = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        highlightedText = highlightedText.replace(regex, '<mark style="background-color: #ffeb3b; padding: 1px 2px; border-radius: 2px;">$1</mark>');
      }
    });

    return highlightedText;
  };

  // Funzione per ottenere i termini di ricerca attivi
  const getActiveSearchTerms = () => {
    if (!searchTerm.trim()) return [];
    return searchTerm.toLowerCase().split(/\s+/).filter(term => term.length > 1);
  };

  useEffect(() => {
    let filtered = suppliers.filter(supplier => {
      // Gestione ricerca avanzata
      let matchesSearch = true;
      if (searchTerm.trim()) {
        const searchTerms = searchTerm.toLowerCase().split(/\s+/).filter(term => term.length > 0);
        if (advancedSearch && searchTerms.length > 1) {
          matchesSearch = matchesSearchCriteria(supplier, searchTerms);
        } else {
          // Ricerca semplice (modalità OR)
          const searchLower = searchTerm.toLowerCase();
          matchesSearch = (
            supplier.name.toLowerCase().includes(searchLower) ||
            supplier.contactPerson.toLowerCase().includes(searchLower) ||
            supplier.email.toLowerCase().includes(searchLower) ||
            supplier.phone.toLowerCase().includes(searchLower) ||
            supplier.address.toLowerCase().includes(searchLower) ||
            supplier.city.toLowerCase().includes(searchLower) ||
            (supplier.website && supplier.website.toLowerCase().includes(searchLower)) ||
            (supplier.taxId && supplier.taxId.toLowerCase().includes(searchLower)) ||
            (supplier.notes && supplier.notes.toLowerCase().includes(searchLower)) ||
            supplier.specializations.some(spec => spec.toLowerCase().includes(searchLower)) ||
            (supplier.certifications && supplier.certifications.some(cert => cert.toLowerCase().includes(searchLower)))
          );
        }
      }

      const matchesType = filterType === 'all' || supplier.type === filterType;
      const matchesStatus = filterStatus === 'all' || supplier.status === filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    });
    setFilteredSuppliers(filtered);
  }, [suppliers, searchTerm, advancedSearch, searchMode, filterType, filterStatus]);

  // Aggiorna i suggerimenti di ricerca
  useEffect(() => {
    if (searchTerm && searchTerm.length >= 2) {
      const suggestions = generateSearchSuggestions(searchTerm);
      setSearchSuggestions(suggestions);
      setShowSuggestions(suggestions.length > 0);
    } else {
      setSearchSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchTerm, suppliers]);

  const handleSaveSupplier = () => {
    if (!formData.name || !formData.email || !formData.phone) {
      setSnackbar({ open: true, message: 'Compila tutti i campi obbligatori', severity: 'error' });
      return;
    }

    const supplierData = {
      ...formData,
      id: editingSupplier ? editingSupplier.id : Date.now(),
      createdAt: editingSupplier ? editingSupplier.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let updatedSuppliers;
    if (editingSupplier) {
      updatedSuppliers = suppliers.map(supplier => 
        supplier.id === editingSupplier.id ? supplierData : supplier
      );
      setSnackbar({ open: true, message: 'Fornitore aggiornato con successo', severity: 'success' });
    } else {
      updatedSuppliers = [...suppliers, supplierData];
      setSnackbar({ open: true, message: 'Fornitore aggiunto con successo', severity: 'success' });
    }

    setSuppliers(updatedSuppliers);
    localStorage.setItem('suppliers', JSON.stringify(updatedSuppliers));
    handleCloseDialog();
  };

  const handleDeleteSupplier = (supplierId) => {
    const updatedSuppliers = suppliers.filter(supplier => supplier.id !== supplierId);
    setSuppliers(updatedSuppliers);
    localStorage.setItem('suppliers', JSON.stringify(updatedSuppliers));
    setSnackbar({ open: true, message: 'Fornitore eliminato con successo', severity: 'success' });
  };

  const handleEditSupplier = (supplier) => {
    setEditingSupplier(supplier);
    setFormData(supplier);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingSupplier(null);
    setFormData({
      name: '',
      type: 'supplier',
      email: '',
      phone: '',
      address: '',
      city: '',
      country: '',
      website: '',
      contactPerson: '',
      specializations: [],
      rating: 0,
      status: 'active',
      notes: '',
      taxId: '',
      bankDetails: '',
      paymentTerms: '',
      certifications: [],
      contracts: [],
      orderHistory: []
    });
  };

  const handleSaveContract = () => {
    if (!contractForm.name || !contractForm.value || !contractForm.startDate || !contractForm.endDate) {
      setSnackbar({ open: true, message: 'Compila tutti i campi obbligatori del contratto', severity: 'error' });
      return;
    }

    const contractData = {
      ...contractForm,
      id: editingContract ? editingContract.id : Date.now(),
      value: parseFloat(contractForm.value),
      createdAt: editingContract ? editingContract.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Salva i documenti allegati nel DocumentManager con collegamento al contratto
    if (contractForm.attachedDocuments && contractForm.attachedDocuments.length > 0) {
      const existingDocuments = JSON.parse(localStorage.getItem('uploadedDocuments') || '[]');
      const contractDocuments = contractForm.attachedDocuments.map(doc => ({
        ...doc,
        contractId: contractData.id,
        supplierId: editingSupplier?.id || formData.id,
        supplier: formData.name || 'Nuovo Fornitore',
        type: 'contract'
      }));
      
      // Rimuovi documenti esistenti per questo contratto se in modifica
      const filteredDocuments = existingDocuments.filter(doc => doc.contractId !== contractData.id);
      const updatedDocuments = [...filteredDocuments, ...contractDocuments];
      localStorage.setItem('uploadedDocuments', JSON.stringify(updatedDocuments));
    }

    let updatedContracts;
    if (editingContract) {
      updatedContracts = formData.contracts.map(contract => 
        contract.id === editingContract.id ? contractData : contract
      );
      setSnackbar({ open: true, message: 'Contratto aggiornato con successo', severity: 'success' });
    } else {
      updatedContracts = [...formData.contracts, contractData];
      setSnackbar({ open: true, message: 'Contratto aggiunto con successo', severity: 'success' });
    }

    setFormData({ ...formData, contracts: updatedContracts });
    handleCloseContractDialog();
  };

  const handleDeleteContract = (contractId) => {
    const updatedContracts = formData.contracts.filter(contract => contract.id !== contractId);
    setFormData({ ...formData, contracts: updatedContracts });
    setSnackbar({ open: true, message: 'Contratto eliminato con successo', severity: 'success' });
  };

  const handleEditContract = (contract) => {
    setEditingContract(contract);
    setContractForm({
      name: contract.name,
      value: contract.value.toString(),
      startDate: contract.startDate,
      endDate: contract.endDate,
      description: contract.description || '',
      status: contract.status || 'active',
      paymentTerms: contract.paymentTerms || '',
      renewalDate: contract.renewalDate || '',
      contactPerson: contract.contactPerson || '',
      attachedDocuments: contract.attachedDocuments || []
    });
    setContractDialog(true);
  };

  const handleCloseContractDialog = () => {
    setContractDialog(false);
    setEditingContract(null);
    setContractForm({
      name: '',
      value: '',
      startDate: '',
      endDate: '',
      description: '',
      status: 'active',
      paymentTerms: '',
      renewalDate: '',
      contactPerson: '',
      attachedDocuments: []
    });
  };

  // Funzione per ottenere documenti associati a un contratto
  const getContractDocuments = (contractId) => {
    try {
      const allDocuments = JSON.parse(localStorage.getItem('uploadedDocuments') || '[]');
      return Array.isArray(allDocuments) ? allDocuments.filter(doc => doc.contractId === contractId) : [];
    } catch (error) {
      console.error('Errore nel recupero documenti contratto:', error);
      return [];
    }
  };

  // Gestione documenti nel form contratto
  const handleContractDocumentUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newDocument = {
          id: Date.now(),
          name: file.name,
          type: file.type,
          size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
          uploadDate: new Date().toISOString().split('T')[0],
          fileData: e.target.result,
          originalName: file.name
        };
        
        setContractForm({
          ...contractForm,
          attachedDocuments: [...(contractForm.attachedDocuments || []), newDocument]
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveContractDocument = (documentId) => {
    setContractForm({
      ...contractForm,
      attachedDocuments: (contractForm.attachedDocuments || []).filter(doc => doc.id !== documentId)
    });
  };

  const handleSaveOrder = () => {
    if (!orderForm.orderNumber || !orderForm.description || !orderForm.quantity || !orderForm.unitPrice || !orderForm.orderDate) {
      setSnackbar({ open: true, message: 'Compila tutti i campi obbligatori dell\'ordine', severity: 'error' });
      return;
    }

    const orderData = {
      ...orderForm,
      id: editingOrder ? editingOrder.id : Date.now(),
      quantity: parseInt(orderForm.quantity),
      unitPrice: parseFloat(orderForm.unitPrice),
      totalAmount: parseFloat(orderForm.quantity) * parseFloat(orderForm.unitPrice),
      createdAt: editingOrder ? editingOrder.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let updatedOrders;
    if (editingOrder) {
      updatedOrders = formData.orderHistory.map(order => 
        order.id === editingOrder.id ? orderData : order
      );
      setSnackbar({ open: true, message: 'Ordine aggiornato con successo', severity: 'success' });
    } else {
      updatedOrders = [...formData.orderHistory, orderData];
      setSnackbar({ open: true, message: 'Ordine aggiunto con successo', severity: 'success' });
    }

    setFormData({ ...formData, orderHistory: updatedOrders });
    handleCloseOrderDialog();
  };

  const handleDeleteOrder = (orderId) => {
    const updatedOrders = formData.orderHistory.filter(order => order.id !== orderId);
    setFormData({ ...formData, orderHistory: updatedOrders });
    setSnackbar({ open: true, message: 'Ordine eliminato con successo', severity: 'success' });
  };

  const handleEditOrder = (order) => {
    setEditingOrder(order);
    setOrderForm({
      orderNumber: order.orderNumber || '',
      description: order.description || '',
      quantity: order.quantity ? order.quantity.toString() : '',
      unitPrice: order.unitPrice ? order.unitPrice.toString() : '',
      totalAmount: order.totalAmount ? order.totalAmount.toString() : '',
      orderDate: order.orderDate || '',
      deliveryDate: order.deliveryDate || '',
      status: order.status || 'pending',
      notes: order.notes || '',
      category: order.category || '',
      supplier: order.supplier || '',
      paymentMethod: order.paymentMethod || ''
    });
    setOrderDialog(true);
  };

  const handleCloseOrderDialog = () => {
    setOrderDialog(false);
    setEditingOrder(null);
    setOrderForm({
      orderNumber: '',
      description: '',
      quantity: '',
      unitPrice: '',
      totalAmount: '',
      orderDate: '',
      deliveryDate: '',
      status: 'pending',
      notes: '',
      category: '',
      supplier: '',
      paymentMethod: ''
    });
  };

  const getOrderStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'cancelled': return 'error';
      case 'shipped': return 'info';
      default: return 'default';
    }
  };

  const getOrderStatusLabel = (status) => {
    switch (status) {
      case 'completed': return 'Completato';
      case 'pending': return 'In Attesa';
      case 'cancelled': return 'Annullato';
      case 'shipped': return 'Spedito';
      default: return 'Sconosciuto';
    }
  };

  const getTypeIcon = (type) => {
    const typeObj = supplierTypes.find(t => t.value === type);
    return typeObj ? typeObj.icon : <BusinessIcon />;
  };

  const getTypeLabel = (type) => {
    const typeObj = supplierTypes.find(t => t.value === type);
    return typeObj ? typeObj.label : type;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'default';
      case 'suspended': return 'error';
      default: return 'default';
    }
  };

  const handleExportClick = () => {
    setExportDialog(true);
  };

  const renderSupplierCards = () => (
    <Grid container spacing={3}>
      {filteredSuppliers.map((supplier) => (
        <Grid item xs={12} sm={6} md={4} key={supplier.id}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Box display="flex" alignItems="center" mb={2}>
                <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                  {getTypeIcon(supplier.type)}
                </Avatar>
                <Box>
                  <Typography variant="h6" component="div">
                    {supplier.name}
                  </Typography>
                  <Chip 
                    label={getTypeLabel(supplier.type)} 
                    size="small" 
                    color="primary" 
                    variant="outlined"
                  />
                </Box>
              </Box>
              
              <Box mb={2}>
                <Rating value={supplier.rating} readOnly size="small" />
                <Typography variant="body2" color="text.secondary">
                  {supplier.rating}/5
                </Typography>
              </Box>

              <Box mb={1}>
                <Typography variant="body2" display="flex" alignItems="center">
                  <PhoneIcon fontSize="small" sx={{ mr: 1 }} />
                  {supplier.phone}
                </Typography>
              </Box>
              
              <Box mb={1}>
                <Typography variant="body2" display="flex" alignItems="center">
                  <EmailIcon fontSize="small" sx={{ mr: 1 }} />
                  {supplier.email}
                </Typography>
              </Box>
              
              <Box mb={2}>
                <Typography variant="body2" display="flex" alignItems="center">
                  <LocationIcon fontSize="small" sx={{ mr: 1 }} />
                  {supplier.city}, {supplier.country}
                </Typography>
              </Box>

              <Box mb={2}>
                {supplier.specializations.slice(0, 2).map((spec, index) => (
                  <Chip 
                    key={index} 
                    label={spec} 
                    size="small" 
                    sx={{ mr: 0.5, mb: 0.5 }}
                  />
                ))}
                {supplier.specializations.length > 2 && (
                  <Chip 
                    label={`+${supplier.specializations.length - 2}`} 
                    size="small" 
                    variant="outlined"
                  />
                )}
              </Box>

              <Chip 
                label={supplier.status === 'active' ? 'Attivo' : supplier.status === 'inactive' ? 'Inattivo' : 'Sospeso'}
                color={getStatusColor(supplier.status)}
                size="small"
              />
            </CardContent>
            
            <CardActions>
              <IconButton onClick={() => handleEditSupplier(supplier)} color="primary">
                <EditIcon />
              </IconButton>
              <IconButton onClick={() => handleDeleteSupplier(supplier.id)} color="error">
                <DeleteIcon />
              </IconButton>
            </CardActions>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  const renderSupplierTable = () => (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Nome</TableCell>
            <TableCell>Tipo</TableCell>
            <TableCell>Contatto</TableCell>
            <TableCell>Città</TableCell>
            <TableCell>Valutazione</TableCell>
            <TableCell>Stato</TableCell>
            <TableCell>Azioni</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredSuppliers.map((supplier) => (
            <TableRow key={supplier.id}>
              <TableCell>
                <Box display="flex" alignItems="center">
                  <Avatar sx={{ mr: 2, width: 32, height: 32 }}>
                    {getTypeIcon(supplier.type)}
                  </Avatar>
                  {supplier.name}
                </Box>
              </TableCell>
              <TableCell>
                <Chip label={getTypeLabel(supplier.type)} size="small" />
              </TableCell>
              <TableCell>
                <Typography variant="body2">{supplier.contactPerson}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {supplier.phone}
                </Typography>
              </TableCell>
              <TableCell>{supplier.city}</TableCell>
              <TableCell>
                <Rating value={supplier.rating} readOnly size="small" />
              </TableCell>
              <TableCell>
                <Chip 
                  label={supplier.status === 'active' ? 'Attivo' : supplier.status === 'inactive' ? 'Inattivo' : 'Sospeso'}
                  color={getStatusColor(supplier.status)}
                  size="small"
                />
              </TableCell>
              <TableCell>
                <IconButton onClick={() => handleEditSupplier(supplier)} color="primary" size="small">
                  <EditIcon />
                </IconButton>
                <IconButton onClick={() => handleDeleteSupplier(supplier.id)} color="error" size="small">
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Gestione Fornitori
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<ExportIcon />}
            onClick={handleExportClick}
            sx={{ mr: 1 }}
          >
            Esporta
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
          >
            Nuovo Fornitore
          </Button>
        </Box>
      </Box>

      {/* Main Navigation Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs 
          value={mainView} 
          onChange={(e, newValue) => setMainView(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab 
            label="Lista Fornitori" 
            value="suppliers" 
            icon={<SupplierIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Analytics" 
            value="analytics" 
            icon={<AnalyticsIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Documenti" 
            value="documents" 
            icon={<DocumentIcon />} 
            iconPosition="start"
          />
        </Tabs>
      </Paper>

      {/* Suppliers View */}
      {mainView === 'suppliers' && (
        <>
          {/* Filters */}
          <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <Autocomplete
              freeSolo
              options={searchSuggestions}
              value={searchTerm}
              onInputChange={(event, newValue) => {
                setSearchTerm(newValue || '');
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  placeholder={advancedSearch ? "Cerca con termini multipli (es: 'Milano AND certificato' o 'Roma OR Napoli')" : "Cerca fornitori..."}
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                />
              )}
              noOptionsText="Nessun suggerimento"
              loadingText="Caricamento..."
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControlLabel
              control={
                <Switch
                  checked={advancedSearch}
                  onChange={(e) => setAdvancedSearch(e.target.checked)}
                  size="small"
                />
              }
              label="Ricerca Avanzata"
              sx={{ ml: 1 }}
            />
          </Grid>
          {advancedSearch && (
            <Grid item xs={12} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Operatore</InputLabel>
                <Select
                  value={searchMode}
                  onChange={(e) => setSearchMode(e.target.value)}
                  label="Operatore"
                >
                  <MenuItem value="OR">OR (qualsiasi)</MenuItem>
                  <MenuItem value="AND">AND (tutti)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          )}
          <Grid item xs={12} md={advancedSearch ? 3 : 2}>
             <FormControl fullWidth>
               <InputLabel>Tipo</InputLabel>
               <Select
                 value={filterType}
                 onChange={(e) => setFilterType(e.target.value)}
                 label="Tipo"
               >
                 <MenuItem value="all">Tutti</MenuItem>
                 {supplierTypes.map((type) => (
                   <MenuItem key={type.value} value={type.value}>
                     {type.label}
                   </MenuItem>
                 ))}
               </Select>
             </FormControl>
           </Grid>
           <Grid item xs={12} md={advancedSearch ? 3 : 2}>
             <FormControl fullWidth>
               <InputLabel>Stato</InputLabel>
               <Select
                 value={filterStatus}
                 onChange={(e) => setFilterStatus(e.target.value)}
                 label="Stato"
               >
                 <MenuItem value="all">Tutti</MenuItem>
                 <MenuItem value="active">Attivo</MenuItem>
                 <MenuItem value="inactive">Inattivo</MenuItem>
                 <MenuItem value="suspended">Sospeso</MenuItem>
               </Select>
             </FormControl>
           </Grid>
           <Grid item xs={12} md={advancedSearch ? 2 : 4}>
             <FormControlLabel
               control={
                 <Switch
                   checked={viewMode === 'table'}
                   onChange={(e) => setViewMode(e.target.checked ? 'table' : 'cards')}
                 />
               }
               label="Vista Tabella"
             />
           </Grid>
        </Grid>
      </Paper>

      {/* Statistics */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Totale Fornitori
              </Typography>
              <Typography variant="h4">
                {suppliers.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Fornitori Attivi
              </Typography>
              <Typography variant="h4">
                {suppliers.filter(s => s.status === 'active').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Laboratori Riparazione
              </Typography>
              <Typography variant="h4">
                {suppliers.filter(s => s.type === 'repair_lab').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Valutazione Media
              </Typography>
              <Typography variant="h4">
                {suppliers.length > 0 ? (suppliers.reduce((acc, s) => acc + s.rating, 0) / suppliers.length).toFixed(1) : '0'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

          {/* Suppliers List */}
          {viewMode === 'cards' ? renderSupplierCards() : renderSupplierTable()}
        </>
      )}

      {/* Analytics View */}
      {mainView === 'analytics' && (
        <SuppliersAnalyticsDashboard suppliers={suppliers} />
      )}

      {/* Documents View */}
      {mainView === 'documents' && (
        <DocumentManager suppliers={suppliers} />
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingSupplier ? 'Modifica Fornitore' : 'Nuovo Fornitore'}
        </DialogTitle>
        <DialogContent>
          <Tabs value={selectedTab} onChange={(e, newValue) => setSelectedTab(newValue)} sx={{ mb: 2 }}>
            <Tab label="Informazioni Base" />
            <Tab label="Specializzazioni" />
            <Tab label="Contratti" />
            <Tab label="Documenti" />
            <Tab label="Storico" />
          </Tabs>

          {selectedTab === 0 && (
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Nome *"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Tipo *</InputLabel>
                  <Select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    label="Tipo *"
                  >
                    {supplierTypes.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        {type.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email *"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Telefono *"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Indirizzo"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Città"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Paese"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Sito Web"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Persona di Contatto"
                  value={formData.contactPerson}
                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Partita IVA"
                  value={formData.taxId}
                  onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Stato</InputLabel>
                  <Select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    label="Stato"
                  >
                    <MenuItem value="active">Attivo</MenuItem>
                    <MenuItem value="inactive">Inattivo</MenuItem>
                    <MenuItem value="suspended">Sospeso</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Note"
                  multiline
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  margin="normal"
                />
              </Grid>
            </Grid>
          )}

          {selectedTab === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Specializzazioni
              </Typography>
              <FormControl fullWidth margin="normal">
                <InputLabel>Aggiungi Specializzazione</InputLabel>
                <Select
                  multiple
                  value={formData.specializations}
                  onChange={(e) => setFormData({ ...formData, specializations: e.target.value })}
                  label="Aggiungi Specializzazione"
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {specializations.map((spec) => (
                    <MenuItem key={spec} value={spec}>
                      {spec}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                Certificazioni
              </Typography>
              <FormControl fullWidth margin="normal">
                <InputLabel>Aggiungi Certificazione</InputLabel>
                <Select
                  multiple
                  value={formData.certifications}
                  onChange={(e) => setFormData({ ...formData, certifications: e.target.value })}
                  label="Aggiungi Certificazione"
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} size="small" color="primary" />
                      ))}
                    </Box>
                  )}
                >
                  {certifications.map((cert) => (
                    <MenuItem key={cert} value={cert}>
                      {cert}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                Valutazione
              </Typography>
              <Rating
                value={formData.rating}
                onChange={(event, newValue) => setFormData({ ...formData, rating: newValue || 0 })}
                size="large"
              />
            </Box>
          )}

          {selectedTab === 2 && (
            <Box>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Contratti
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => setContractDialog(true)}
                  size="small"
                >
                  Nuovo Contratto
                </Button>
              </Box>
              
              {formData.contracts.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <ContractIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography color="text.secondary" gutterBottom>
                    Nessun contratto presente
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Aggiungi il primo contratto per questo fornitore
                  </Typography>
                </Box>
              ) : (
                <List>
                  {formData.contracts.map((contract) => (
                    <ListItem key={contract.id} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                      <ListItemIcon>
                        <ContractIcon color={contract.status === 'active' ? 'primary' : 'disabled'} />
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="subtitle2">{contract.name}</Typography>
                            <Chip 
                              label={contract.status === 'active' ? 'Attivo' : contract.status === 'expired' ? 'Scaduto' : 'Sospeso'} 
                              size="small" 
                              color={contract.status === 'active' ? 'success' : contract.status === 'expired' ? 'error' : 'default'}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2">
                              Valore: €{contract.value.toLocaleString()} | {contract.startDate} - {contract.endDate}
                            </Typography>
                            {contract.description && (
                              <Typography variant="caption" color="text.secondary">
                                {contract.description}
                              </Typography>
                            )}
                            {(() => {
                              if (!contract.id) return null;
                              const contractDocs = getContractDocuments(contract.id);
                              return contractDocs && contractDocs.length > 0 && (
                                <Box sx={{ mt: 1 }}>
                                  <Typography variant="caption" color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <AttachFileIcon sx={{ fontSize: 14 }} />
                                    {contractDocs.length} documento{contractDocs.length > 1 ? 'i' : ''} allegato{contractDocs.length > 1 ? 'i' : ''}
                                  </Typography>
                                </Box>
                              );
                            })()}
                          </Box>
                        }
                      />
                      <Box>
                        <IconButton onClick={() => handleEditContract(contract)} size="small" color="primary">
                          <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => handleDeleteContract(contract.id)} size="small" color="error">
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          )}

          {selectedTab === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Documenti del Fornitore
              </Typography>
              <DocumentManager 
                supplierId={editingSupplier?.id || 'new'}
                supplierName={formData.name || 'Nuovo Fornitore'}
              />
            </Box>
          )}

          {selectedTab === 4 && (
            <Box>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Storico Ordini
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => setOrderDialog(true)}
                  size="small"
                >
                  Nuovo Ordine
                </Button>
              </Box>
              
              {formData.orderHistory.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <HistoryIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography color="text.secondary" gutterBottom>
                    Nessun ordine presente
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Aggiungi il primo ordine per questo fornitore
                  </Typography>
                </Box>
              ) : (
                <Box>
                  {/* Statistiche Ordini */}
                  <Grid container spacing={2} mb={3}>
                    <Grid item xs={12} sm={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="primary">
                          {formData.orderHistory.length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Totale Ordini
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="success.main">
                          €{formData.orderHistory.reduce((sum, order) => sum + (order.totalAmount || order.amount || 0), 0).toLocaleString()}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Valore Totale
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="warning.main">
                          {formData.orderHistory.filter(o => o.status === 'pending').length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          In Attesa
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="success.main">
                          {formData.orderHistory.filter(o => o.status === 'completed').length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Completati
                        </Typography>
                      </Paper>
                    </Grid>
                  </Grid>

                  {/* Lista Ordini */}
                  <List>
                    {formData.orderHistory.map((order) => (
                      <ListItem key={order.id} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                        <ListItemIcon>
                          <HistoryIcon color={order.status === 'completed' ? 'success' : order.status === 'pending' ? 'warning' : 'primary'} />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                              <Typography variant="subtitle2">Ordine #{order.orderNumber || order.id}</Typography>
                              <Chip 
                                label={getOrderStatusLabel(order.status || 'completed')} 
                                size="small" 
                                color={getOrderStatusColor(order.status || 'completed')}
                              />
                              {order.category && (
                                <Chip label={order.category} size="small" variant="outlined" />
                              )}
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" gutterBottom>
                                <strong>{order.description || order.items}</strong>
                              </Typography>
                              <Typography variant="body2">
                                {order.quantity && order.unitPrice ? (
                                  `Quantità: ${order.quantity} | Prezzo unitario: €${order.unitPrice.toLocaleString()} | `
                                ) : ''}
                                <strong>Totale: €{(order.totalAmount || order.amount || 0).toLocaleString()}</strong>
                              </Typography>
                              <Typography variant="body2">
                                Data ordine: {order.orderDate || order.date} {order.deliveryDate && `| Consegna: ${order.deliveryDate}`}
                              </Typography>
                              {order.notes && (
                                <Typography variant="caption" color="text.secondary">
                                  Note: {order.notes}
                                </Typography>
                              )}
                            </Box>
                          }
                        />
                        <Box>
                          <IconButton onClick={() => handleEditOrder(order)} size="small" color="primary">
                            <EditIcon />
                          </IconButton>
                          <IconButton onClick={() => handleDeleteOrder(order.id)} size="small" color="error">
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Annulla</Button>
          <Button onClick={handleSaveSupplier} variant="contained">
            {editingSupplier ? 'Aggiorna' : 'Salva'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Contract Dialog */}
      <Dialog open={contractDialog} onClose={handleCloseContractDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingContract ? 'Modifica Contratto' : 'Nuovo Contratto'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nome Contratto *"
                value={contractForm.name}
                onChange={(e) => setContractForm({ ...contractForm, name: e.target.value })}
                placeholder="es. Contratto Fornitura Annuale 2024"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Valore Contratto (€) *"
                type="number"
                value={contractForm.value}
                onChange={(e) => setContractForm({ ...contractForm, value: e.target.value })}
                placeholder="50000"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Stato</InputLabel>
                <Select
                  value={contractForm.status}
                  onChange={(e) => setContractForm({ ...contractForm, status: e.target.value })}
                  label="Stato"
                >
                  <MenuItem value="active">Attivo</MenuItem>
                  <MenuItem value="suspended">Sospeso</MenuItem>
                  <MenuItem value="expired">Scaduto</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Data Inizio *"
                type="date"
                value={contractForm.startDate}
                onChange={(e) => setContractForm({ ...contractForm, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Data Fine *"
                type="date"
                value={contractForm.endDate}
                onChange={(e) => setContractForm({ ...contractForm, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Data Rinnovo"
                type="date"
                value={contractForm.renewalDate}
                onChange={(e) => setContractForm({ ...contractForm, renewalDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Persona di Contatto"
                value={contractForm.contactPerson}
                onChange={(e) => setContractForm({ ...contractForm, contactPerson: e.target.value })}
                placeholder="Nome referente contratto"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Termini di Pagamento"
                value={contractForm.paymentTerms}
                onChange={(e) => setContractForm({ ...contractForm, paymentTerms: e.target.value })}
                placeholder="es. 30 giorni dalla fattura"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Descrizione"
                multiline
                rows={3}
                value={contractForm.description}
                onChange={(e) => setContractForm({ ...contractForm, description: e.target.value })}
                placeholder="Dettagli aggiuntivi del contratto..."
              />
            </Grid>
            
            {/* Sezione Upload Documenti */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                Documenti Allegati
              </Typography>
              <Box sx={{ border: '1px dashed', borderColor: 'divider', borderRadius: 1, p: 2 }}>
                <input
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  style={{ display: 'none' }}
                  id="contract-document-upload"
                  type="file"
                  onChange={handleContractDocumentUpload}
                />
                <label htmlFor="contract-document-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<AttachFileIcon />}
                    size="small"
                  >
                    Carica Documento
                  </Button>
                </label>
                
                {contractForm.attachedDocuments && contractForm.attachedDocuments.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    {(contractForm.attachedDocuments || []).map((doc) => (
                      <Chip
                        key={doc.id}
                        label={`${doc.name} (${doc.size})`}
                        onDelete={() => handleRemoveContractDocument(doc.id)}
                        sx={{ mr: 1, mb: 1 }}
                        size="small"
                      />
                    ))}
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseContractDialog}>Annulla</Button>
          <Button onClick={handleSaveContract} variant="contained">
            {editingContract ? 'Aggiorna' : 'Salva'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Order Dialog */}
      <Dialog open={orderDialog} onClose={handleCloseOrderDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingOrder ? 'Modifica Ordine' : 'Nuovo Ordine'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Numero Ordine *"
                value={orderForm.orderNumber}
                onChange={(e) => setOrderForm({ ...orderForm, orderNumber: e.target.value })}
                placeholder="es. ORD-2024-001"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Stato</InputLabel>
                <Select
                  value={orderForm.status}
                  onChange={(e) => setOrderForm({ ...orderForm, status: e.target.value })}
                  label="Stato"
                >
                  <MenuItem value="pending">In Attesa</MenuItem>
                  <MenuItem value="shipped">Spedito</MenuItem>
                  <MenuItem value="completed">Completato</MenuItem>
                  <MenuItem value="cancelled">Annullato</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Descrizione Ordine *"
                value={orderForm.description}
                onChange={(e) => setOrderForm({ ...orderForm, description: e.target.value })}
                placeholder="Descrizione dettagliata dell'ordine"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Quantità *"
                type="number"
                value={orderForm.quantity}
                onChange={(e) => {
                  const quantity = e.target.value;
                  const unitPrice = orderForm.unitPrice;
                  setOrderForm({ 
                    ...orderForm, 
                    quantity,
                    totalAmount: quantity && unitPrice ? (parseFloat(quantity) * parseFloat(unitPrice)).toString() : ''
                  });
                }}
                placeholder="1"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Prezzo Unitario (€) *"
                type="number"
                value={orderForm.unitPrice}
                onChange={(e) => {
                  const unitPrice = e.target.value;
                  const quantity = orderForm.quantity;
                  setOrderForm({ 
                    ...orderForm, 
                    unitPrice,
                    totalAmount: quantity && unitPrice ? (parseFloat(quantity) * parseFloat(unitPrice)).toString() : ''
                  });
                }}
                placeholder="100.00"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Totale (€)"
                value={orderForm.totalAmount}
                InputProps={{ readOnly: true }}
                sx={{ '& .MuiInputBase-input': { backgroundColor: 'action.hover' } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Data Ordine *"
                type="date"
                value={orderForm.orderDate}
                onChange={(e) => setOrderForm({ ...orderForm, orderDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Data Consegna Prevista"
                type="date"
                value={orderForm.deliveryDate}
                onChange={(e) => setOrderForm({ ...orderForm, deliveryDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Categoria"
                value={orderForm.category}
                onChange={(e) => setOrderForm({ ...orderForm, category: e.target.value })}
                placeholder="es. Attrezzature, Materiali, Servizi"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Metodo di Pagamento"
                value={orderForm.paymentMethod}
                onChange={(e) => setOrderForm({ ...orderForm, paymentMethod: e.target.value })}
                placeholder="es. Bonifico, Carta di Credito"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Note"
                multiline
                rows={3}
                value={orderForm.notes}
                onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                placeholder="Note aggiuntive sull'ordine..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseOrderDialog}>Annulla</Button>
          <Button onClick={handleSaveOrder} variant="contained">
            {editingOrder ? 'Aggiorna' : 'Salva'}
          </Button>
        </DialogActions>
      </Dialog>

       {/* Advanced Export Dialog */}
       <AdvancedExportDialog
         open={exportDialog}
         onClose={() => setExportDialog(false)}
         data={filteredSuppliers}
         title="Esportazione Fornitori"
       />

       {/* Snackbar */}
       <Snackbar
         open={snackbar.open}
         autoHideDuration={6000}
         onClose={() => setSnackbar({ ...snackbar, open: false })}
       >
         <Alert
           onClose={() => setSnackbar({ ...snackbar, open: false })}
           severity={snackbar.severity}
           sx={{ width: '100%' }}
         >
           {snackbar.message}
         </Alert>
       </Snackbar>
     </Box>
   );
 };

export default Suppliers;