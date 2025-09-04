import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Assessment as AssessmentIcon,
  Schedule as ScheduleIcon,
  Euro as EuroIcon,
  LocalShipping as ShippingIcon,
  Star as StarIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const SuppliersAnalyticsDashboard = ({ suppliers = [], orders = [], contracts = [] }) => {
  const [timeRange, setTimeRange] = useState('6months');
  const [selectedMetric, setSelectedMetric] = useState('spending');

  // Calcolo KPI principali
  const calculateKPIs = () => {
    const totalSuppliers = suppliers.length;
    const activeSuppliers = suppliers.filter(s => s.status === 'active').length;
    const totalSpending = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    const avgDeliveryTime = orders.length > 0 
      ? orders.reduce((sum, order) => {
          if (order.deliveryDate && order.orderDate) {
            const delivery = new Date(order.deliveryDate);
            const orderDate = new Date(order.orderDate);
            return sum + Math.ceil((delivery - orderDate) / (1000 * 60 * 60 * 24));
          }
          return sum;
        }, 0) / orders.filter(o => o.deliveryDate && o.orderDate).length
      : 0;
    
    const onTimeDeliveries = orders.filter(order => {
      if (order.status === 'delivered' && order.deliveryDate && order.expectedDelivery) {
        return new Date(order.deliveryDate) <= new Date(order.expectedDelivery);
      }
      return false;
    }).length;
    
    const onTimeRate = orders.length > 0 ? (onTimeDeliveries / orders.length) * 100 : 0;
    const avgRating = suppliers.length > 0 
      ? suppliers.reduce((sum, s) => sum + (s.rating || 0), 0) / suppliers.length 
      : 0;

    return {
      totalSuppliers,
      activeSuppliers,
      totalSpending,
      avgDeliveryTime: Math.round(avgDeliveryTime),
      onTimeRate: Math.round(onTimeRate),
      avgRating: Math.round(avgRating * 10) / 10
    };
  };

  // Dati per grafici temporali
  const generateTimeSeriesData = () => {
    const months = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
    return months.map((month, index) => ({
      month,
      spending: Math.floor(Math.random() * 50000) + 20000,
      orders: Math.floor(Math.random() * 50) + 10,
      deliveryTime: Math.floor(Math.random() * 10) + 5,
      satisfaction: Math.floor(Math.random() * 2) + 3.5
    }));
  };

  // Dati per grafico a torta delle categorie
  const getCategoryData = () => {
    const categories = {};
    orders.forEach(order => {
      const category = order.category || 'Altro';
      categories[category] = (categories[category] || 0) + (order.totalAmount || 0);
    });
    
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#ff00ff'];
    return Object.entries(categories).map(([name, value], index) => ({
      name,
      value,
      color: colors[index % colors.length]
    }));
  };

  // Top fornitori per performance
  const getTopSuppliers = () => {
    return suppliers
      .map(supplier => {
        const supplierOrders = orders.filter(o => o.supplier === supplier.name);
        const totalSpent = supplierOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
        const avgDelivery = supplierOrders.length > 0 
          ? supplierOrders.reduce((sum, o) => {
              if (o.deliveryDate && o.orderDate) {
                const delivery = new Date(o.deliveryDate);
                const orderDate = new Date(o.orderDate);
                return sum + Math.ceil((delivery - orderDate) / (1000 * 60 * 60 * 24));
              }
              return sum;
            }, 0) / supplierOrders.filter(o => o.deliveryDate && o.orderDate).length
          : 0;
        
        return {
          ...supplier,
          totalSpent,
          orderCount: supplierOrders.length,
          avgDeliveryTime: Math.round(avgDelivery),
          performance: supplier.rating * 20 // Converti rating in percentuale
        };
      })
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5);
  };

  const kpis = calculateKPIs();
  const timeSeriesData = generateTimeSeriesData();
  const categoryData = getCategoryData();
  const topSuppliers = getTopSuppliers();

  const KPICard = ({ title, value, subtitle, icon, trend, color = 'primary' }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div" color={color}>
              {value}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {subtitle}
            </Typography>
          </Box>
          <Box display="flex" flexDirection="column" alignItems="center">
            {icon}
            {trend && (
              <Box display="flex" alignItems="center" mt={1}>
                {trend > 0 ? (
                  <TrendingUpIcon color="success" fontSize="small" />
                ) : (
                  <TrendingDownIcon color="error" fontSize="small" />
                )}
                <Typography variant="caption" color={trend > 0 ? 'success.main' : 'error.main'}>
                  {Math.abs(trend)}%
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" component="h2">
          📊 Analytics Fornitori
        </Typography>
        <Box display="flex" gap={2}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Periodo</InputLabel>
            <Select
              value={timeRange}
              label="Periodo"
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="1month">1 Mese</MenuItem>
              <MenuItem value="3months">3 Mesi</MenuItem>
              <MenuItem value="6months">6 Mesi</MenuItem>
              <MenuItem value="1year">1 Anno</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Metrica</InputLabel>
            <Select
              value={selectedMetric}
              label="Metrica"
              onChange={(e) => setSelectedMetric(e.target.value)}
            >
              <MenuItem value="spending">Spesa</MenuItem>
              <MenuItem value="orders">Ordini</MenuItem>
              <MenuItem value="delivery">Consegne</MenuItem>
              <MenuItem value="satisfaction">Soddisfazione</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={2}>
          <KPICard
            title="Fornitori Totali"
            value={kpis.totalSuppliers}
            subtitle={`${kpis.activeSuppliers} attivi`}
            icon={<AssessmentIcon color="primary" />}
            trend={5}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <KPICard
            title="Spesa Totale"
            value={`€${kpis.totalSpending.toLocaleString()}`}
            subtitle="Ultimo periodo"
            icon={<EuroIcon color="success" />}
            trend={12}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <KPICard
            title="Tempo Consegna"
            value={`${kpis.avgDeliveryTime} gg`}
            subtitle="Media"
            icon={<ScheduleIcon color="warning" />}
            trend={-3}
            color="warning.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <KPICard
            title="Puntualità"
            value={`${kpis.onTimeRate}%`}
            subtitle="Consegne in tempo"
            icon={<ShippingIcon color="info" />}
            trend={8}
            color="info.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <KPICard
            title="Rating Medio"
            value={kpis.avgRating}
            subtitle="Su 5 stelle"
            icon={<StarIcon color="warning" />}
            trend={2}
            color="warning.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <KPICard
            title="Conformità"
            value="94%"
            subtitle="Standard qualità"
            icon={<CheckIcon color="success" />}
            trend={1}
            color="success.main"
          />
        </Grid>
      </Grid>

      {/* Grafici */}
      <Grid container spacing={3} mb={4}>
        {/* Grafico temporale principale */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom>
              📈 Trend Temporale - {selectedMetric === 'spending' ? 'Spesa' : 
                                   selectedMetric === 'orders' ? 'Ordini' :
                                   selectedMetric === 'delivery' ? 'Tempi Consegna' : 'Soddisfazione'}
            </Typography>
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <RechartsTooltip />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey={selectedMetric} 
                  stroke="#8884d8" 
                  fill="#8884d8" 
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Grafico a torta categorie */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom>
              🥧 Spesa per Categoria
            </Typography>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip formatter={(value) => [`€${value.toLocaleString()}`, 'Spesa']} />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Top Fornitori */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          🏆 Top 5 Fornitori per Performance
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Fornitore</TableCell>
                <TableCell align="right">Spesa Totale</TableCell>
                <TableCell align="right">Ordini</TableCell>
                <TableCell align="right">Tempo Medio</TableCell>
                <TableCell align="right">Rating</TableCell>
                <TableCell align="right">Performance</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {topSuppliers.map((supplier, index) => (
                <TableRow key={supplier.id}>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                        {index + 1}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {supplier.name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {supplier.type}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight="bold" color="success.main">
                      €{supplier.totalSpent.toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Chip 
                      label={supplier.orderCount} 
                      size="small" 
                      color="primary" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2">
                      {supplier.avgDeliveryTime} giorni
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Box display="flex" alignItems="center" justifyContent="flex-end" gap={1}>
                      <StarIcon color="warning" fontSize="small" />
                      <Typography variant="body2">
                        {supplier.rating}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ width: 100 }}>
                      <LinearProgress 
                        variant="determinate" 
                        value={supplier.performance} 
                        color={supplier.performance > 80 ? 'success' : supplier.performance > 60 ? 'warning' : 'error'}
                      />
                      <Typography variant="caption" color="textSecondary">
                        {supplier.performance}%
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default SuppliersAnalyticsDashboard;