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
  Rating,
  LinearProgress,
  Tabs,
  Tab,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Snackbar
} from '@mui/material';
import {
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Comment as CommentIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Person as PersonIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  ExpandMore as ExpandMoreIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  Verified as VerifiedIcon,
  Report as ReportIcon,
  Flag as FlagIcon
} from '@mui/icons-material';
import { format, formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';

const EquipmentRatingSystem = ({ equipment = [], open, onClose, currentUser }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [editingReview, setEditingReview] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [filterRating, setFilterRating] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  
  const [newReview, setNewReview] = useState({
    rating: 5,
    title: '',
    comment: '',
    pros: '',
    cons: '',
    wouldRecommend: true,
    usageContext: '', // studio, evento, noleggio, etc.
    usageDuration: '' // giorni di utilizzo
  });

  // Carica recensioni dal localStorage
  useEffect(() => {
    const savedReviews = localStorage.getItem('equipmentReviews');
    
    if (savedReviews) {
      try {
        const parsed = JSON.parse(savedReviews);
        setReviews(parsed.map(item => ({
          ...item,
          createdAt: new Date(item.createdAt),
          updatedAt: item.updatedAt ? new Date(item.updatedAt) : null
        })));
      } catch (error) {
        console.error('Errore nel caricamento recensioni:', error);
      }
    }
  }, []);

  // Salva recensioni nel localStorage
  const saveReviews = (reviewsData) => {
    try {
      localStorage.setItem('equipmentReviews', JSON.stringify(reviewsData));
      setReviews(reviewsData);
    } catch (error) {
      console.error('Errore nel salvataggio recensioni:', error);
    }
  };

  // Genera recensioni di esempio
  const generateSampleReviews = () => {
    const sampleReviews = [];
    const users = [
      { id: 'user1', name: 'Marco Rossi', avatar: 'MR' },
      { id: 'user2', name: 'Laura Bianchi', avatar: 'LB' },
      { id: 'user3', name: 'Giuseppe Verdi', avatar: 'GV' },
      { id: 'user4', name: 'Anna Neri', avatar: 'AN' },
      { id: 'user5', name: 'Paolo Blu', avatar: 'PB' }
    ];
    
    const contexts = ['Studio', 'Evento Live', 'Noleggio', 'Produzione', 'Streaming'];
    const titles = [
      'Ottima qualità audio',
      'Perfetto per eventi live',
      'Facile da usare',
      'Qualità professionale',
      'Rapporto qualità-prezzo eccellente',
      'Robusto e affidabile',
      'Audio cristallino',
      'Ideale per principianti'
    ];
    
    equipment.slice(0, 10).forEach(item => {
      const numReviews = Math.floor(Math.random() * 5) + 1;
      
      for (let i = 0; i < numReviews; i++) {
        const user = users[Math.floor(Math.random() * users.length)];
        const rating = Math.floor(Math.random() * 3) + 3; // Rating tra 3 e 5
        const daysAgo = Math.floor(Math.random() * 90);
        
        sampleReviews.push({
          id: `review-${item.id}-${i}-${Date.now()}`,
          equipmentId: item.id,
          equipmentName: item.nome,
          userId: user.id,
          userName: user.name,
          userAvatar: user.avatar,
          rating,
          title: titles[Math.floor(Math.random() * titles.length)],
          comment: `Recensione dettagliata per ${item.nome}. ${rating >= 4 ? 'Molto soddisfatto' : 'Buona esperienza'} dell'utilizzo di questa attrezzatura.`,
          pros: rating >= 4 ? 'Qualità audio eccellente, facile da configurare' : 'Buona qualità generale',
          cons: rating < 4 ? 'Potrebbe essere migliorato il design' : '',
          wouldRecommend: rating >= 4,
          usageContext: contexts[Math.floor(Math.random() * contexts.length)],
          usageDuration: `${Math.floor(Math.random() * 30) + 1} giorni`,
          createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
          helpfulVotes: Math.floor(Math.random() * 10),
          isVerified: Math.random() > 0.3
        });
      }
    });
    
    saveReviews([...reviews, ...sampleReviews]);
    setSnackbar({
      open: true,
      message: `${sampleReviews.length} recensioni di esempio generate`,
      severity: 'success'
    });
  };

  // Calcola statistiche per attrezzatura
  const getEquipmentStats = (equipmentId) => {
    const equipmentReviews = reviews.filter(r => r.equipmentId === equipmentId);
    
    if (equipmentReviews.length === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        recommendationRate: 0
      };
    }
    
    const totalRating = equipmentReviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = totalRating / equipmentReviews.length;
    
    const ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    equipmentReviews.forEach(r => {
      ratingDistribution[r.rating]++;
    });
    
    const recommendCount = equipmentReviews.filter(r => r.wouldRecommend).length;
    const recommendationRate = (recommendCount / equipmentReviews.length) * 100;
    
    return {
      averageRating,
      totalReviews: equipmentReviews.length,
      ratingDistribution,
      recommendationRate
    };
  };

  // Filtra e ordina recensioni
  const getFilteredAndSortedReviews = () => {
    let filteredReviews = [...reviews];
    
    // Filtro per rating
    if (filterRating !== 'all') {
      filteredReviews = filteredReviews.filter(r => r.rating === parseInt(filterRating));
    }
    
    // Ordinamento
    switch (sortBy) {
      case 'newest':
        filteredReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        filteredReviews.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'highest':
        filteredReviews.sort((a, b) => b.rating - a.rating);
        break;
      case 'lowest':
        filteredReviews.sort((a, b) => a.rating - b.rating);
        break;
      case 'helpful':
        filteredReviews.sort((a, b) => (b.helpfulVotes || 0) - (a.helpfulVotes || 0));
        break;
    }
    
    return filteredReviews;
  };

  // Salva recensione
  const saveReview = () => {
    if (!selectedEquipment) {
      setSnackbar({ open: true, message: 'Seleziona un\'attrezzatura', severity: 'error' });
      return;
    }
    
    if (!newReview.title.trim() || !newReview.comment.trim()) {
      setSnackbar({ open: true, message: 'Titolo e commento sono obbligatori', severity: 'error' });
      return;
    }
    
    const review = {
      ...newReview,
      id: editingReview ? editingReview.id : `review-${selectedEquipment.id}-${Date.now()}`,
      equipmentId: selectedEquipment.id,
      equipmentName: selectedEquipment.nome,
      userId: currentUser?.id || 'user1',
      userName: currentUser?.name || 'Utente Corrente',
      userAvatar: currentUser?.name ? currentUser.name.split(' ').map(n => n[0]).join('') : 'UC',
      createdAt: editingReview ? editingReview.createdAt : new Date(),
      updatedAt: editingReview ? new Date() : null,
      helpfulVotes: editingReview ? editingReview.helpfulVotes : 0,
      isVerified: true
    };
    
    let updatedReviews;
    if (editingReview) {
      updatedReviews = reviews.map(r => r.id === review.id ? review : r);
    } else {
      updatedReviews = [...reviews, review];
    }
    
    saveReviews(updatedReviews);
    setShowReviewDialog(false);
    setEditingReview(null);
    setSelectedEquipment(null);
    setNewReview({
      rating: 5,
      title: '',
      comment: '',
      pros: '',
      cons: '',
      wouldRecommend: true,
      usageContext: '',
      usageDuration: ''
    });
    
    setSnackbar({
      open: true,
      message: editingReview ? 'Recensione aggiornata' : 'Recensione pubblicata',
      severity: 'success'
    });
  };

  // Elimina recensione
  const deleteReview = (reviewId) => {
    const updatedReviews = reviews.filter(r => r.id !== reviewId);
    saveReviews(updatedReviews);
    
    setSnackbar({
      open: true,
      message: 'Recensione eliminata',
      severity: 'success'
    });
  };

  // Modifica recensione
  const editReview = (review) => {
    setEditingReview(review);
    setSelectedEquipment(equipment.find(e => e.id === review.equipmentId));
    setNewReview({
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      pros: review.pros || '',
      cons: review.cons || '',
      wouldRecommend: review.wouldRecommend,
      usageContext: review.usageContext || '',
      usageDuration: review.usageDuration || ''
    });
    setShowReviewDialog(true);
  };

  // Vota recensione come utile
  const voteHelpful = (reviewId) => {
    const updatedReviews = reviews.map(r => 
      r.id === reviewId 
        ? { ...r, helpfulVotes: (r.helpfulVotes || 0) + 1 }
        : r
    );
    saveReviews(updatedReviews);
  };

  // Apri dialog per nuova recensione
  const openNewReviewDialog = (equipment) => {
    setSelectedEquipment(equipment);
    setEditingReview(null);
    setNewReview({
      rating: 5,
      title: '',
      comment: '',
      pros: '',
      cons: '',
      wouldRecommend: true,
      usageContext: '',
      usageDuration: ''
    });
    setShowReviewDialog(true);
  };

  // Calcola statistiche generali
  const getOverallStats = () => {
    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0 
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews 
      : 0;
    
    const topRatedEquipment = equipment.map(e => {
      const stats = getEquipmentStats(e.id);
      return {
        ...e,
        ...stats
      };
    }).filter(e => e.totalReviews > 0)
      .sort((a, b) => b.averageRating - a.averageRating)
      .slice(0, 5);
    
    return {
      totalReviews,
      averageRating,
      topRatedEquipment
    };
  };

  const overallStats = getOverallStats();
  const filteredReviews = getFilteredAndSortedReviews();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <StarIcon color="primary" />
            <Typography variant="h6">Sistema Valutazioni e Recensioni</Typography>
            <Badge badgeContent={reviews.length} color="primary" />
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              onClick={generateSampleReviews}
              startIcon={<AddIcon />}
            >
              Genera Esempi
            </Button>
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Panoramica" icon={<TrendingUpIcon />} />
            <Tab label="Attrezzature" icon={<StarIcon />} />
            <Tab label="Tutte le Recensioni" icon={<CommentIcon />} />
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Tab Panoramica */}
          {activeTab === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Statistiche Generali
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="primary">
                          {overallStats.totalReviews}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Recensioni Totali
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                          <Typography variant="h3" color="primary">
                            {overallStats.averageRating.toFixed(1)}
                          </Typography>
                          <StarIcon color="primary" sx={{ fontSize: 32 }} />
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          Valutazione Media
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="primary">
                          {equipment.filter(e => getEquipmentStats(e.id).totalReviews > 0).length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Attrezzature Recensite
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Top 5 Attrezzature Più Apprezzate
                </Typography>
                {overallStats.topRatedEquipment.length === 0 ? (
                  <Alert severity="info">
                    Nessuna attrezzatura ancora recensita
                  </Alert>
                ) : (
                  <List>
                    {overallStats.topRatedEquipment.map((item, index) => (
                      <ListItem key={item.id} divider>
                        <ListItemIcon>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            {index + 1}
                          </Avatar>
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="h6">{item.nome}</Typography>
                              <Rating value={item.averageRating} readOnly size="small" />
                              <Typography variant="body2" color="text.secondary">
                                ({item.averageRating.toFixed(1)})
                              </Typography>
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2">
                                {item.totalReviews} recensioni • {item.recommendationRate.toFixed(0)}% raccomandazioni
                              </Typography>
                            </Box>
                          }
                        />
                        <ListItemSecondaryAction>
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => openNewReviewDialog(item)}
                          >
                            Recensisci
                          </Button>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                )}
              </Grid>
            </Grid>
          )}

          {/* Tab Attrezzature */}
          {activeTab === 1 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Valutazioni per Attrezzatura
                </Typography>
              </Box>
              
              <Grid container spacing={2}>
                {equipment.map((item) => {
                  const stats = getEquipmentStats(item.id);
                  return (
                    <Grid item xs={12} md={6} lg={4} key={item.id}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6" gutterBottom noWrap>
                            {item.nome}
                          </Typography>
                          
                          {stats.totalReviews === 0 ? (
                            <Box sx={{ textAlign: 'center', py: 2 }}>
                              <Typography variant="body2" color="text.secondary" gutterBottom>
                                Nessuna recensione ancora
                              </Typography>
                              <Button
                                variant="contained"
                                size="small"
                                onClick={() => openNewReviewDialog(item)}
                                startIcon={<AddIcon />}
                              >
                                Prima Recensione
                              </Button>
                            </Box>
                          ) : (
                            <Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <Rating value={stats.averageRating} readOnly />
                                <Typography variant="body2">
                                  {stats.averageRating.toFixed(1)} ({stats.totalReviews} recensioni)
                                </Typography>
                              </Box>
                              
                              <Box sx={{ mb: 2 }}>
                                {[5, 4, 3, 2, 1].map(rating => (
                                  <Box key={rating} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="caption" sx={{ minWidth: 20 }}>
                                      {rating}★
                                    </Typography>
                                    <LinearProgress
                                      variant="determinate"
                                      value={(stats.ratingDistribution[rating] / stats.totalReviews) * 100}
                                      sx={{ flexGrow: 1, height: 6 }}
                                    />
                                    <Typography variant="caption" sx={{ minWidth: 30 }}>
                                      {stats.ratingDistribution[rating]}
                                    </Typography>
                                  </Box>
                                ))}
                              </Box>
                              
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <ThumbUpIcon fontSize="small" color="success" />
                                <Typography variant="body2">
                                  {stats.recommendationRate.toFixed(0)}% raccomandazioni
                                </Typography>
                              </Box>
                              
                              <Button
                                variant="outlined"
                                size="small"
                                fullWidth
                                onClick={() => openNewReviewDialog(item)}
                                startIcon={<CommentIcon />}
                              >
                                Aggiungi Recensione
                              </Button>
                            </Box>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          )}

          {/* Tab Tutte le Recensioni */}
          {activeTab === 2 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Tutte le Recensioni ({filteredReviews.length})
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Filtro Rating</InputLabel>
                    <Select
                      value={filterRating}
                      onChange={(e) => setFilterRating(e.target.value)}
                      startAdornment={<FilterIcon />}
                    >
                      <MenuItem value="all">Tutti</MenuItem>
                      <MenuItem value="5">5 stelle</MenuItem>
                      <MenuItem value="4">4 stelle</MenuItem>
                      <MenuItem value="3">3 stelle</MenuItem>
                      <MenuItem value="2">2 stelle</MenuItem>
                      <MenuItem value="1">1 stella</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Ordina per</InputLabel>
                    <Select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      startAdornment={<SortIcon />}
                    >
                      <MenuItem value="newest">Più recenti</MenuItem>
                      <MenuItem value="oldest">Più vecchie</MenuItem>
                      <MenuItem value="highest">Rating più alto</MenuItem>
                      <MenuItem value="lowest">Rating più basso</MenuItem>
                      <MenuItem value="helpful">Più utili</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>
              
              {filteredReviews.length === 0 ? (
                <Alert severity="info">
                  Nessuna recensione trovata con i filtri selezionati
                </Alert>
              ) : (
                <Box>
                  {filteredReviews.map((review) => (
                    <Card key={review.id} sx={{ mb: 2 }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar>{review.userAvatar}</Avatar>
                            <Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="h6">{review.userName}</Typography>
                                {review.isVerified && (
                                  <Tooltip title="Utente verificato">
                                    <VerifiedIcon color="primary" fontSize="small" />
                                  </Tooltip>
                                )}
                              </Box>
                              <Typography variant="body2" color="text.secondary">
                                {review.equipmentName}
                              </Typography>
                            </Box>
                          </Box>
                          <Box sx={{ textAlign: 'right' }}>
                            <Rating value={review.rating} readOnly size="small" />
                            <Typography variant="caption" display="block">
                              {formatDistanceToNow(review.createdAt, { addSuffix: true, locale: it })}
                            </Typography>
                          </Box>
                        </Box>
                        
                        <Typography variant="h6" gutterBottom>
                          {review.title}
                        </Typography>
                        
                        <Typography variant="body2" paragraph>
                          {review.comment}
                        </Typography>
                        
                        {review.pros && (
                          <Box sx={{ mb: 1 }}>
                            <Typography variant="body2" color="success.main">
                              <strong>Pro:</strong> {review.pros}
                            </Typography>
                          </Box>
                        )}
                        
                        {review.cons && (
                          <Box sx={{ mb: 1 }}>
                            <Typography variant="body2" color="error.main">
                              <strong>Contro:</strong> {review.cons}
                            </Typography>
                          </Box>
                        )}
                        
                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                          {review.usageContext && (
                            <Chip label={`Contesto: ${review.usageContext}`} size="small" />
                          )}
                          {review.usageDuration && (
                            <Chip label={`Utilizzo: ${review.usageDuration}`} size="small" />
                          )}
                          {review.wouldRecommend && (
                            <Chip 
                              label="Raccomandato" 
                              color="success" 
                              size="small" 
                              icon={<ThumbUpIcon />} 
                            />
                          )}
                        </Box>
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button
                              size="small"
                              onClick={() => voteHelpful(review.id)}
                              startIcon={<ThumbUpIcon />}
                            >
                              Utile ({review.helpfulVotes || 0})
                            </Button>
                          </Box>
                          
                          {review.userId === (currentUser?.id || 'user1') && (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <IconButton size="small" onClick={() => editReview(review)}>
                                <EditIcon />
                              </IconButton>
                              <IconButton size="small" onClick={() => deleteReview(review.id)}>
                                <DeleteIcon />
                              </IconButton>
                            </Box>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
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

      {/* Dialog Nuova/Modifica Recensione */}
      <Dialog open={showReviewDialog} onClose={() => setShowReviewDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingReview ? 'Modifica Recensione' : 'Nuova Recensione'}
          {selectedEquipment && (
            <Typography variant="body2" color="text.secondary">
              per {selectedEquipment.nome}
            </Typography>
          )}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Typography component="legend">Valutazione</Typography>
              <Rating
                value={newReview.rating}
                onChange={(e, newValue) => setNewReview({ ...newReview, rating: newValue })}
                size="large"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Titolo Recensione"
                value={newReview.title}
                onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Commento Dettagliato"
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                required
                placeholder="Descrivi la tua esperienza con questa attrezzatura..."
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Aspetti Positivi"
                value={newReview.pros}
                onChange={(e) => setNewReview({ ...newReview, pros: e.target.value })}
                placeholder="Cosa ti è piaciuto di più?"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Aspetti Negativi"
                value={newReview.cons}
                onChange={(e) => setNewReview({ ...newReview, cons: e.target.value })}
                placeholder="Cosa potrebbe essere migliorato?"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Contesto di Utilizzo</InputLabel>
                <Select
                  value={newReview.usageContext}
                  onChange={(e) => setNewReview({ ...newReview, usageContext: e.target.value })}
                >
                  <MenuItem value="">Non specificato</MenuItem>
                  <MenuItem value="Studio">Studio</MenuItem>
                  <MenuItem value="Evento Live">Evento Live</MenuItem>
                  <MenuItem value="Noleggio">Noleggio</MenuItem>
                  <MenuItem value="Produzione">Produzione</MenuItem>
                  <MenuItem value="Streaming">Streaming</MenuItem>
                  <MenuItem value="Altro">Altro</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Durata Utilizzo"
                value={newReview.usageDuration}
                onChange={(e) => setNewReview({ ...newReview, usageDuration: e.target.value })}
                placeholder="es. 3 giorni, 2 settimane..."
              />
            </Grid>
            
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography>Raccomanderesti questa attrezzatura?</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant={newReview.wouldRecommend ? 'contained' : 'outlined'}
                    color="success"
                    onClick={() => setNewReview({ ...newReview, wouldRecommend: true })}
                    startIcon={<ThumbUpIcon />}
                  >
                    Sì
                  </Button>
                  <Button
                    variant={!newReview.wouldRecommend ? 'contained' : 'outlined'}
                    color="error"
                    onClick={() => setNewReview({ ...newReview, wouldRecommend: false })}
                    startIcon={<ThumbDownIcon />}
                  >
                    No
                  </Button>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowReviewDialog(false)}>
            Annulla
          </Button>
          <Button onClick={saveReview} variant="contained">
            {editingReview ? 'Aggiorna' : 'Pubblica'} Recensione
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

export default EquipmentRatingSystem;