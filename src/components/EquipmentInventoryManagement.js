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
  InputAdornment
} from '@mui/material';
import {
  Inventory as InventoryIcon,
  Warning as WarningIcon,
  ShoppingCart as ShoppingCartIcon,
  TrendingDown as TrendingDownIcon,
  TrendingUp as TrendingUpIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  Notifications as NotificationsIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  LocalShipping as ShippingIcon,
  Store as StoreIcon,
  Assessment as AssessmentIcon,
  ExpandMore as ExpandMoreIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Euro as EuroIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  Business as BusinessIcon
} from '@mui/icons-material';
import { format, addDays, differenceInDays } from 'date-fns';
import { it } from 'date-fns/locale';

const EquipmentInventoryManagement = ({ equipment = [], open, onClose, currentUser }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [inventoryData, setInventoryData] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [inventorySettings, setInventorySettings] = useState({});
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showOrderDialog, setShowOrderDialog] = useState(false);
  const [showSupplierDialog, setShowSupplierDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  
  const [newOrder, setNewOrder] = useState({
    equipmentId: '',
    supplierId: '',
    quantity: 1,
    unitPrice: 0,
    expectedDelivery: '',
    notes: '',
    priority: 'normal'
  });
  
  const [newSupplier, setNewSupplier] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    website: '',
    contactPerson: '',
    paymentTerms: '30',
    notes: ''
  });

  // Carica dati dal localStorage
  useEffect(() => {
    const loadData = () => {
      // Carica dati inventario
      const savedInventory = localStorage.getItem('inventoryData');
      if (savedInventory) {
        try {
          setInventoryData(JSON.parse(savedInventory));
        } catch (error) {
          console.error('Errore nel caricamento inventario:', error);
        }
      }
      
      // Carica fornitori
      const savedSuppliers = localStorage.getItem('suppliersData');
      if (savedSuppliers) {
        try {
          setSuppliers(JSON.parse(savedSuppliers));
        } catch (error) {
          console.error('Errore nel caricamento fornitori:', error);
        }
      }
      
      // Carica ordini
      const savedOrders = localStorage.getItem('purchaseOrdersData');
      if (savedOrders) {
        try {
          const parsed = JSON.parse(savedOrders);
          setPurchaseOrders(parsed.map(order => ({
            ...order,
            orderDate: new Date(order.orderDate),
            expectedDelivery: order.expectedDelivery ? new Date(order.expectedDelivery) : null,
            deliveryDate: order.deliveryDate ? new Date(order.deliveryDate) : null
          })));
        } catch (error) {
          console.error('Errore nel caricamento ordini:', error);
        }
      }
      
      // Carica impostazioni
      const savedSettings = localStorage.getItem('inventorySettings');
      if (savedSettings) {
        try {
          setInventorySettings(JSON.parse(savedSettings));
        } catch (error) {
          console.error('Errore nel caricamento impostazioni:', error);
        }
      }
    };
    
    loadData();
  }, []);

  // Inizializza dati inventario basati sulle attrezzature
  useEffect(() => {
    if (equipment.length > 0 && inventoryData.length === 0) {
      const initialInventory = equipment.map(item => ({
        equipmentId: item.id,
        equipmentName: item.nome,
        category: item.categoria,
        currentStock: 1, // Assumiamo 1 per ogni attrezzatura esistente
        minStock: 1,
        maxStock: 5,
        reorderPoint: 1,
        reorderQuantity: 1,
        unitCost: item.costoAcquisto || 0,
        supplierId: null,
        location: item.ubicazione || '',
        lastUpdated: new Date(),
        autoReorder: false,
        notes: ''
      }));
      
      setInventoryData(initialInventory);
      localStorage.setItem('inventoryData', JSON.stringify(initialInventory));
    }
  }, [equipment, inventoryData.length]);

  // Genera dati di esempio
  const generateSampleData = () => {
    // Fornitori di esempio
    const sampleSuppliers = [
      {
        id: 'supplier1',
        name: 'Audio Pro Italia',
        email: 'ordini@audiopro.it',
        phone: '+39 02 1234567',
        address: 'Via Milano 123, 20100 Milano',
        website: 'www.audiopro.it',
        contactPerson: 'Marco Rossi',
        paymentTerms: '30',
        notes: 'Fornitore principale per attrezzature audio',
        createdAt: new Date()
      },
      {
        id: 'supplier2',
        name: 'Video Tech Solutions',
        email: 'info@videotech.it',
        phone: '+39 06 9876543',
        address: 'Via Roma 456, 00100 Roma',
        website: 'www.videotech.it',
        contactPerson: 'Laura Bianchi',
        paymentTerms: '15',
        notes: 'Specializzati in telecamere e mixer video',
        createdAt: new Date()
      },
      {
        id: 'supplier3',
        name: 'Lighting Systems',
        email: 'vendite@lighting.it',
        phone: '+39 011 5555555',
        address: 'Via Torino 789, 10100 Torino',
        website: 'www.lighting.it',
        contactPerson: 'Giuseppe Verdi',
        paymentTerms: '45',
        notes: 'Fornitore per sistemi di illuminazione',
        createdAt: new Date()
      }
    ];
    
    // Ordini di esempio
    const sampleOrders = [
      {
        id: 'order1',
        orderNumber: 'PO-2024-001',
        equipmentId: equipment[0]?.id,
        equipmentName: equipment[0]?.nome,
        supplierId: 'supplier1',
        supplierName: 'Audio Pro Italia',
        quantity: 2,
        unitPrice: 1200,
        totalAmount: 2400,
        status: 'pending',
        priority: 'high',
        orderDate: new Date(),
        expectedDelivery: addDays(new Date(), 7),
        deliveryDate: null,
        notes: 'Ordine urgente per evento',
        createdBy: currentUser?.name || 'Utente Corrente'
      },
      {
        id: 'order2',
        orderNumber: 'PO-2024-002',
        equipmentId: equipment[1]?.id,
        equipmentName: equipment[1]?.nome,
        supplierId: 'supplier2',
        supplierName: 'Video Tech Solutions',
        quantity: 1,
        unitPrice: 800,
        totalAmount: 800,
        status: 'shipped',
        priority: 'normal',
        orderDate: addDays(new Date(), -5),
        expectedDelivery: addDays(new Date(), 2),
        deliveryDate: null,
        notes: 'Sostituzione attrezzatura danneggiata',
        createdBy: currentUser?.name || 'Utente Corrente'
      }
    ];
    
    // Impostazioni di esempio
    const sampleSettings = {
      autoReorderEnabled: true,
      lowStockThreshold: 2,
      criticalStockThreshold: 1,
      defaultReorderQuantity: 2,
      emailNotifications: true,
      notificationEmail: 'inventory@company.com',
      currency: 'EUR',
      taxRate: 22,
      leadTimeDays: 7
    };
    
    // Aggiorna inventario con fornitori
    const updatedInventory = inventoryData.map(item => ({
      ...item,
      supplierId: sampleSuppliers[Math.floor(Math.random() * sampleSuppliers.length)].id,
      minStock: Math.floor(Math.random() * 3) + 1,
      maxStock: Math.floor(Math.random() * 5) + 5,
      reorderPoint: Math.floor(Math.random() * 2) + 1,
      autoReorder: Math.random() > 0.5
    }));
    
    setSuppliers(sampleSuppliers);
    setPurchaseOrders(sampleOrders);
    setInventorySettings(sampleSettings);
    setInventoryData(updatedInventory);
    
    // Salva nel localStorage
    localStorage.setItem('suppliersData', JSON.stringify(sampleSuppliers));
    localStorage.setItem('purchaseOrdersData', JSON.stringify(sampleOrders));
    localStorage.setItem('inventorySettings', JSON.stringify(sampleSettings));
    localStorage.setItem('inventoryData', JSON.stringify(updatedInventory));
    
    setSnackbar({
      open: true,
      message: 'Dati di esempio generati con successo',
      severity: 'success'
    });
  };

  // Calcola statistiche inventario
  const getInventoryStats = () => {
    const totalItems = inventoryData.length;
    const lowStockItems = inventoryData.filter(item => 
      item.currentStock <= item.reorderPoint
    ).length;
    const outOfStockItems = inventoryData.filter(item => 
      item.currentStock === 0
    ).length;
    const totalValue = inventoryData.reduce((sum, item) => 
      sum + (item.currentStock * item.unitCost), 0
    );
    
    const pendingOrders = purchaseOrders.filter(order => 
      order.status === 'pending' || order.status === 'shipped'
    ).length;
    const totalOrderValue = purchaseOrders
      .filter(order => order.status === 'pending' || order.status === 'shipped')
      .reduce((sum, order) => sum + order.totalAmount, 0);
    
    return {
      totalItems,
      lowStockItems,
      outOfStockItems,
      totalValue,
      pendingOrders,
      totalOrderValue
    };
  };

  // Filtra e ordina dati
  const getFilteredInventory = () => {
    let filtered = [...inventoryData];
    
    // Filtro per ricerca
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filtro per stato
    switch (filterStatus) {
      case 'low_stock':
        filtered = filtered.filter(item => item.currentStock <= item.reorderPoint);
        break;
      case 'out_of_stock':
        filtered = filtered.filter(item => item.currentStock === 0);
        break;
      case 'auto_reorder':
        filtered = filtered.filter(item => item.autoReorder);
        break;
    }
    
    // Ordinamento
    switch (sortBy) {
      case 'name':
        filtered.sort((a, b) => a.equipmentName.localeCompare(b.equipmentName));
        break;
      case 'stock':
        filtered.sort((a, b) => a.currentStock - b.currentStock);
        break;
      case 'value':
        filtered.sort((a, b) => (b.currentStock * b.unitCost) - (a.currentStock * a.unitCost));
        break;
      case 'category':
        filtered.sort((a, b) => a.category.localeCompare(b.category));
        break;
    }
    
    return filtered;
  };

  // Crea ordine di acquisto
  const createPurchaseOrder = () => {
    if (!newOrder.equipmentId || !newOrder.supplierId) {
      setSnackbar({ open: true, message: 'Seleziona attrezzatura e fornitore', severity: 'error' });
      return;
    }
    
    const equipment = inventoryData.find(item => item.equipmentId === newOrder.equipmentId);
    const supplier = suppliers.find(s => s.id === newOrder.supplierId);
    
    const order = {
      id: `order-${Date.now()}`,
      orderNumber: `PO-${new Date().getFullYear()}-${String(purchaseOrders.length + 1).padStart(3, '0')}`,
      equipmentId: newOrder.equipmentId,
      equipmentName: equipment?.equipmentName || '',
      supplierId: newOrder.supplierId,
      supplierName: supplier?.name || '',
      quantity: parseInt(newOrder.quantity),
      unitPrice: parseFloat(newOrder.unitPrice),
      totalAmount: parseInt(newOrder.quantity) * parseFloat(newOrder.unitPrice),
      status: 'pending',
      priority: newOrder.priority,
      orderDate: new Date(),
      expectedDelivery: newOrder.expectedDelivery ? new Date(newOrder.expectedDelivery) : null,
      deliveryDate: null,
      notes: newOrder.notes,
      createdBy: currentUser?.name || 'Utente Corrente'
    };
    
    const updatedOrders = [...purchaseOrders, order];
    setPurchaseOrders(updatedOrders);
    localStorage.setItem('purchaseOrdersData', JSON.stringify(updatedOrders));
    
    setShowOrderDialog(false);
    setNewOrder({
      equipmentId: '',
      supplierId: '',
      quantity: 1,
      unitPrice: 0,
      expectedDelivery: '',
      notes: '',
      priority: 'normal'
    });
    
    setSnackbar({
      open: true,
      message: `Ordine ${order.orderNumber} creato con successo`,
      severity: 'success'
    });
  };

  // Aggiorna stato ordine
  const updateOrderStatus = (orderId, newStatus) => {
    const updatedOrders = purchaseOrders.map(order => {
      if (order.id === orderId) {
        const updated = { ...order, status: newStatus };
        if (newStatus === 'delivered') {
          updated.deliveryDate = new Date();
          
          // Aggiorna stock se consegnato
          const updatedInventory = inventoryData.map(item => {
            if (item.equipmentId === order.equipmentId) {
              return {
                ...item,
                currentStock: item.currentStock + order.quantity,
                lastUpdated: new Date()
              };
            }
            return item;
          });
          
          setInventoryData(updatedInventory);
          localStorage.setItem('inventoryData', JSON.stringify(updatedInventory));
        }
        return updated;
      }
      return order;
    });
    
    setPurchaseOrders(updatedOrders);
    localStorage.setItem('purchaseOrdersData', JSON.stringify(updatedOrders));
    
    setSnackbar({
      open: true,
      message: `Stato ordine aggiornato a: ${newStatus}`,
      severity: 'success'
    });
  };

  // Salva fornitore
  const saveSupplier = () => {
    if (!newSupplier.name.trim()) {
      setSnackbar({ open: true, message: 'Nome fornitore obbligatorio', severity: 'error' });
      return;
    }
    
    const supplier = {
      ...newSupplier,
      id: editingSupplier ? editingSupplier.id : `supplier-${Date.now()}`,
      createdAt: editingSupplier ? editingSupplier.createdAt : new Date(),
      updatedAt: editingSupplier ? new Date() : null
    };
    
    let updatedSuppliers;
    if (editingSupplier) {
      updatedSuppliers = suppliers.map(s => s.id === supplier.id ? supplier : s);
    } else {
      updatedSuppliers = [...suppliers, supplier];
    }
    
    setSuppliers(updatedSuppliers);
    localStorage.setItem('suppliersData', JSON.stringify(updatedSuppliers));
    
    setShowSupplierDialog(false);
    setEditingSupplier(null);
    setNewSupplier({
      name: '',
      email: '',
      phone: '',
      address: '',
      website: '',
      contactPerson: '',
      paymentTerms: '30',
      notes: ''
    });
    
    setSnackbar({
      open: true,
      message: editingSupplier ? 'Fornitore aggiornato' : 'Fornitore aggiunto',
      severity: 'success'
    });
  };

  // Aggiorna impostazioni inventario
  const updateInventoryItem = (equipmentId, updates) => {
    const updatedInventory = inventoryData.map(item => {
      if (item.equipmentId === equipmentId) {
        return {
          ...item,
          ...updates,
          lastUpdated: new Date()
        };
      }
      return item;
    });
    
    setInventoryData(updatedInventory);
    localStorage.setItem('inventoryData', JSON.stringify(updatedInventory));
  };

  const stats = getInventoryStats();
  const filteredInventory = getFilteredInventory();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <InventoryIcon color="primary" />
            <Typography variant="h6">Gestione Inventario Avanzata</Typography>
            <Badge badgeContent={stats.lowStockItems} color="warning" />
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
            <Tab label="Dashboard" icon={<AssessmentIcon />} />
            <Tab label="Inventario" icon={<InventoryIcon />} />
            <Tab label="Ordini" icon={<ShoppingCartIcon />} />
            <Tab label="Fornitori" icon={<BusinessIcon />} />
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Tab Dashboard */}
          {activeTab === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Panoramica Inventario
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={2}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="primary">
                          {stats.totalItems}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Articoli Totali
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="warning.main">
                          {stats.lowStockItems}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Scorte Basse
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="error.main">
                          {stats.outOfStockItems}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Esauriti
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="success.main">
                          €{stats.totalValue.toLocaleString()}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Valore Totale
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="info.main">
                          {stats.pendingOrders}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Ordini Attivi
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="secondary.main">
                          €{stats.totalOrderValue.toLocaleString()}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Valore Ordini
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Articoli con Scorte Basse
                </Typography>
                {stats.lowStockItems === 0 ? (
                  <Alert severity="success">
                    Tutte le scorte sono a livelli ottimali
                  </Alert>
                ) : (
                  <TableContainer component={Paper}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Attrezzatura</TableCell>
                          <TableCell>Categoria</TableCell>
                          <TableCell align="center">Stock Attuale</TableCell>
                          <TableCell align="center">Punto Riordino</TableCell>
                          <TableCell align="center">Azioni</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {inventoryData
                          .filter(item => item.currentStock <= item.reorderPoint)
                          .map((item) => (
                            <TableRow key={item.equipmentId}>
                              <TableCell>{item.equipmentName}</TableCell>
                              <TableCell>{item.category}</TableCell>
                              <TableCell align="center">
                                <Chip 
                                  label={item.currentStock}
                                  color={item.currentStock === 0 ? 'error' : 'warning'}
                                  size="small"
                                />
                              </TableCell>
                              <TableCell align="center">{item.reorderPoint}</TableCell>
                              <TableCell align="center">
                                <Button
                                  size="small"
                                  variant="contained"
                                  onClick={() => {
                                    setSelectedItem(item);
                                    setNewOrder({
                                      ...newOrder,
                                      equipmentId: item.equipmentId,
                                      quantity: item.reorderQuantity || 1
                                    });
                                    setShowOrderDialog(true);
                                  }}
                                >
                                  Ordina
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        }
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Grid>
            </Grid>
          )}

          {/* Tab Inventario */}
          {activeTab === 1 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Gestione Inventario ({filteredInventory.length} articoli)
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField
                    size="small"
                    placeholder="Cerca..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: <SearchIcon />
                    }}
                  />
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Filtro</InputLabel>
                    <Select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <MenuItem value="all">Tutti</MenuItem>
                      <MenuItem value="low_stock">Scorte Basse</MenuItem>
                      <MenuItem value="out_of_stock">Esauriti</MenuItem>
                      <MenuItem value="auto_reorder">Auto-Riordino</MenuItem>
                    </Select>
                  </FormControl>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Ordina per</InputLabel>
                    <Select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <MenuItem value="name">Nome</MenuItem>
                      <MenuItem value="stock">Stock</MenuItem>
                      <MenuItem value="value">Valore</MenuItem>
                      <MenuItem value="category">Categoria</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>
              
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Attrezzatura</TableCell>
                      <TableCell>Categoria</TableCell>
                      <TableCell align="center">Stock</TableCell>
                      <TableCell align="center">Min/Max</TableCell>
                      <TableCell align="center">Punto Riordino</TableCell>
                      <TableCell align="center">Costo Unitario</TableCell>
                      <TableCell align="center">Valore Totale</TableCell>
                      <TableCell align="center">Auto-Riordino</TableCell>
                      <TableCell align="center">Azioni</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredInventory.map((item) => (
                      <TableRow key={item.equipmentId}>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {item.equipmentName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.location}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={item.currentStock}
                            color={
                              item.currentStock === 0 ? 'error' :
                              item.currentStock <= item.reorderPoint ? 'warning' : 'success'
                            }
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2">
                            {item.minStock} / {item.maxStock}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">{item.reorderPoint}</TableCell>
                        <TableCell align="center">€{item.unitCost.toLocaleString()}</TableCell>
                        <TableCell align="center">
                          €{(item.currentStock * item.unitCost).toLocaleString()}
                        </TableCell>
                        <TableCell align="center">
                          <Switch
                            checked={item.autoReorder}
                            onChange={(e) => updateInventoryItem(item.equipmentId, {
                              autoReorder: e.target.checked
                            })}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedItem(item);
                                setNewOrder({
                                  ...newOrder,
                                  equipmentId: item.equipmentId,
                                  quantity: item.reorderQuantity || 1
                                });
                                setShowOrderDialog(true);
                              }}
                            >
                              <ShoppingCartIcon />
                            </IconButton>
                            <IconButton size="small">
                              <EditIcon />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {/* Tab Ordini */}
          {activeTab === 2 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Ordini di Acquisto ({purchaseOrders.length})
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setShowOrderDialog(true)}
                >
                  Nuovo Ordine
                </Button>
              </Box>
              
              {purchaseOrders.length === 0 ? (
                <Alert severity="info">
                  Nessun ordine presente. Crea il primo ordine di acquisto.
                </Alert>
              ) : (
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Numero Ordine</TableCell>
                        <TableCell>Attrezzatura</TableCell>
                        <TableCell>Fornitore</TableCell>
                        <TableCell align="center">Quantità</TableCell>
                        <TableCell align="center">Importo</TableCell>
                        <TableCell align="center">Stato</TableCell>
                        <TableCell align="center">Consegna Prevista</TableCell>
                        <TableCell align="center">Azioni</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {purchaseOrders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight="bold">
                                {order.orderNumber}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {format(order.orderDate, 'dd/MM/yyyy', { locale: it })}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>{order.equipmentName}</TableCell>
                          <TableCell>{order.supplierName}</TableCell>
                          <TableCell align="center">{order.quantity}</TableCell>
                          <TableCell align="center">€{order.totalAmount.toLocaleString()}</TableCell>
                          <TableCell align="center">
                            <Chip 
                              label={order.status}
                              color={
                                order.status === 'delivered' ? 'success' :
                                order.status === 'shipped' ? 'info' :
                                order.status === 'cancelled' ? 'error' : 'warning'
                              }
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="center">
                            {order.expectedDelivery ? 
                              format(order.expectedDelivery, 'dd/MM/yyyy', { locale: it }) : 
                              'Non specificata'
                            }
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              {order.status === 'pending' && (
                                <IconButton
                                  size="small"
                                  onClick={() => updateOrderStatus(order.id, 'shipped')}
                                  title="Segna come spedito"
                                >
                                  <ShippingIcon />
                                </IconButton>
                              )}
                              {order.status === 'shipped' && (
                                <IconButton
                                  size="small"
                                  onClick={() => updateOrderStatus(order.id, 'delivered')}
                                  title="Segna come consegnato"
                                >
                                  <CheckCircleIcon />
                                </IconButton>
                              )}
                              {(order.status === 'pending' || order.status === 'shipped') && (
                                <IconButton
                                  size="small"
                                  onClick={() => updateOrderStatus(order.id, 'cancelled')}
                                  title="Annulla ordine"
                                >
                                  <CancelIcon />
                                </IconButton>
                              )}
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

          {/* Tab Fornitori */}
          {activeTab === 3 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Fornitori ({suppliers.length})
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setShowSupplierDialog(true)}
                >
                  Nuovo Fornitore
                </Button>
              </Box>
              
              {suppliers.length === 0 ? (
                <Alert severity="info">
                  Nessun fornitore presente. Aggiungi il primo fornitore.
                </Alert>
              ) : (
                <Grid container spacing={2}>
                  {suppliers.map((supplier) => (
                    <Grid item xs={12} md={6} lg={4} key={supplier.id}>
                      <Card>
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <Box>
                              <Typography variant="h6" gutterBottom>
                                {supplier.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {supplier.contactPerson}
                              </Typography>
                            </Box>
                            <IconButton
                              size="small"
                              onClick={() => {
                                setEditingSupplier(supplier);
                                setNewSupplier(supplier);
                                setShowSupplierDialog(true);
                              }}
                            >
                              <EditIcon />
                            </IconButton>
                          </Box>
                          
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="body2" gutterBottom>
                              📧 {supplier.email}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                              📞 {supplier.phone}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                              🏢 {supplier.address}
                            </Typography>
                            {supplier.website && (
                              <Typography variant="body2" gutterBottom>
                                🌐 {supplier.website}
                              </Typography>
                            )}
                          </Box>
                          
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Chip 
                              label={`Pagamento: ${supplier.paymentTerms} gg`}
                              size="small"
                              variant="outlined"
                            />
                            <Typography variant="caption" color="text.secondary">
                              {purchaseOrders.filter(order => order.supplierId === supplier.id).length} ordini
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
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

      {/* Dialog Nuovo Ordine */}
      <Dialog open={showOrderDialog} onClose={() => setShowOrderDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Nuovo Ordine di Acquisto
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Attrezzatura</InputLabel>
                <Select
                  value={newOrder.equipmentId}
                  onChange={(e) => setNewOrder({ ...newOrder, equipmentId: e.target.value })}
                >
                  {inventoryData.map((item) => (
                    <MenuItem key={item.equipmentId} value={item.equipmentId}>
                      {item.equipmentName} (Stock: {item.currentStock})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Fornitore</InputLabel>
                <Select
                  value={newOrder.supplierId}
                  onChange={(e) => setNewOrder({ ...newOrder, supplierId: e.target.value })}
                >
                  {suppliers.map((supplier) => (
                    <MenuItem key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Quantità"
                type="number"
                value={newOrder.quantity}
                onChange={(e) => setNewOrder({ ...newOrder, quantity: e.target.value })}
                inputProps={{ min: 1 }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Prezzo Unitario"
                type="number"
                value={newOrder.unitPrice}
                onChange={(e) => setNewOrder({ ...newOrder, unitPrice: e.target.value })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">€</InputAdornment>
                }}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Priorità</InputLabel>
                <Select
                  value={newOrder.priority}
                  onChange={(e) => setNewOrder({ ...newOrder, priority: e.target.value })}
                >
                  <MenuItem value="low">Bassa</MenuItem>
                  <MenuItem value="normal">Normale</MenuItem>
                  <MenuItem value="high">Alta</MenuItem>
                  <MenuItem value="urgent">Urgente</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Consegna Prevista"
                type="date"
                value={newOrder.expectedDelivery}
                onChange={(e) => setNewOrder({ ...newOrder, expectedDelivery: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Totale"
                value={`€${(parseFloat(newOrder.quantity || 0) * parseFloat(newOrder.unitPrice || 0)).toLocaleString()}`}
                InputProps={{ readOnly: true }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Note"
                value={newOrder.notes}
                onChange={(e) => setNewOrder({ ...newOrder, notes: e.target.value })}
                placeholder="Note aggiuntive per l'ordine..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowOrderDialog(false)}>
            Annulla
          </Button>
          <Button onClick={createPurchaseOrder} variant="contained">
            Crea Ordine
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Fornitore */}
      <Dialog open={showSupplierDialog} onClose={() => setShowSupplierDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingSupplier ? 'Modifica Fornitore' : 'Nuovo Fornitore'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nome Fornitore"
                value={newSupplier.name}
                onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Persona di Contatto"
                value={newSupplier.contactPerson}
                onChange={(e) => setNewSupplier({ ...newSupplier, contactPerson: e.target.value })}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={newSupplier.email}
                onChange={(e) => setNewSupplier({ ...newSupplier, email: e.target.value })}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Telefono"
                value={newSupplier.phone}
                onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Indirizzo"
                value={newSupplier.address}
                onChange={(e) => setNewSupplier({ ...newSupplier, address: e.target.value })}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Sito Web"
                value={newSupplier.website}
                onChange={(e) => setNewSupplier({ ...newSupplier, website: e.target.value })}
                placeholder="www.esempio.it"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Termini di Pagamento (giorni)"
                type="number"
                value={newSupplier.paymentTerms}
                onChange={(e) => setNewSupplier({ ...newSupplier, paymentTerms: e.target.value })}
                inputProps={{ min: 0 }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Note"
                value={newSupplier.notes}
                onChange={(e) => setNewSupplier({ ...newSupplier, notes: e.target.value })}
                placeholder="Note aggiuntive sul fornitore..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSupplierDialog(false)}>
            Annulla
          </Button>
          <Button onClick={saveSupplier} variant="contained">
            {editingSupplier ? 'Aggiorna' : 'Aggiungi'} Fornitore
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

export default EquipmentInventoryManagement;