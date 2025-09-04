import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Chip,
  Grid,
  Card,
  CardContent,
  Avatar,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  LinearProgress,
  Divider
} from '@mui/material';
import {
  EmojiEvents as TrophyIcon,
  Star as StarIcon,
  WorkspacePremium as PremiumIcon,
  School as SchoolIcon,
  Group as TeamIcon,
  Timeline as ProgressIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  Favorite as HeartIcon,
  LocalFireDepartment as FireIcon
} from '@mui/icons-material';

// Definizione dei badge disponibili
const BADGE_DEFINITIONS = {
  // Badge di completamento profilo
  profile_starter: {
    id: 'profile_starter',
    name: 'Primo Passo',
    description: 'Completa il 25% del tuo profilo',
    icon: ProgressIcon,
    color: '#4CAF50',
    criteria: { type: 'profile_completion', threshold: 25 },
    rarity: 'common'
  },
  profile_builder: {
    id: 'profile_builder',
    name: 'Costruttore',
    description: 'Completa il 50% del tuo profilo',
    icon: ProgressIcon,
    color: '#2196F3',
    criteria: { type: 'profile_completion', threshold: 50 },
    rarity: 'common'
  },
  profile_expert: {
    id: 'profile_expert',
    name: 'Esperto',
    description: 'Completa il 75% del tuo profilo',
    icon: StarIcon,
    color: '#FF9800',
    criteria: { type: 'profile_completion', threshold: 75 },
    rarity: 'rare'
  },
  profile_master: {
    id: 'profile_master',
    name: 'Maestro del Profilo',
    description: 'Completa il 100% del tuo profilo',
    icon: TrophyIcon,
    color: '#FFD700',
    criteria: { type: 'profile_completion', threshold: 100 },
    rarity: 'legendary'
  },
  
  // Badge di competenze
  skill_collector: {
    id: 'skill_collector',
    name: 'Collezionista',
    description: 'Aggiungi 5 competenze al tuo profilo',
    icon: SchoolIcon,
    color: '#9C27B0',
    criteria: { type: 'skills_count', threshold: 5 },
    rarity: 'common'
  },
  skill_expert: {
    id: 'skill_expert',
    name: 'Esperto Versatile',
    description: 'Aggiungi 10 competenze al tuo profilo',
    icon: PremiumIcon,
    color: '#673AB7',
    criteria: { type: 'skills_count', threshold: 10 },
    rarity: 'rare'
  },
  
  // Badge di progetti
  project_starter: {
    id: 'project_starter',
    name: 'Iniziatore',
    description: 'Aggiungi il tuo primo progetto',
    icon: SpeedIcon,
    color: '#00BCD4',
    criteria: { type: 'projects_count', threshold: 1 },
    rarity: 'common'
  },
  project_manager: {
    id: 'project_manager',
    name: 'Project Manager',
    description: 'Aggiungi 5 progetti al tuo profilo',
    icon: TeamIcon,
    color: '#795548',
    criteria: { type: 'projects_count', threshold: 5 },
    rarity: 'rare'
  },
  
  // Badge di rating
  rising_star: {
    id: 'rising_star',
    name: 'Stella Nascente',
    description: 'Raggiungi un rating di 4.0',
    icon: StarIcon,
    color: '#FFC107',
    criteria: { type: 'rating', threshold: 4.0 },
    rarity: 'rare'
  },
  top_performer: {
    id: 'top_performer',
    name: 'Top Performer',
    description: 'Raggiungi un rating di 4.5',
    icon: FireIcon,
    color: '#FF5722',
    criteria: { type: 'rating', threshold: 4.5 },
    rarity: 'legendary'
  },
  
  // Badge di certificazioni
  certified_pro: {
    id: 'certified_pro',
    name: 'Professionista Certificato',
    description: 'Ottieni 3 certificazioni',
    icon: SecurityIcon,
    color: '#607D8B',
    criteria: { type: 'certifications_count', threshold: 3 },
    rarity: 'rare'
  },
  
  // Badge speciali
  early_adopter: {
    id: 'early_adopter',
    name: 'Early Adopter',
    description: 'Uno dei primi utenti della piattaforma',
    icon: HeartIcon,
    color: '#E91E63',
    criteria: { type: 'special', threshold: 0 },
    rarity: 'legendary'
  }
};

const RARITY_COLORS = {
  common: '#4CAF50',
  rare: '#FF9800',
  legendary: '#9C27B0'
};

const BadgeSystem = ({ user, userProfile, onBadgeEarned }) => {
  const [userBadges, setUserBadges] = useState([]);
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [badgeDialog, setBadgeDialog] = useState(false);

  // Funzione per verificare se un badge è stato guadagnato
  const checkBadgeCriteria = (badge, user, profile) => {
    const { criteria } = badge;
    
    switch (criteria.type) {
      case 'profile_completion':
        return (profile?.completamentoProfile || 0) >= criteria.threshold;
      
      case 'skills_count':
        return (profile?.competenze?.length || 0) >= criteria.threshold;
      
      case 'projects_count':
        return (profile?.progetti?.length || 0) >= criteria.threshold;
      
      case 'certifications_count':
        return (profile?.certificazioni?.length || 0) >= criteria.threshold;
      
      case 'rating':
        return (profile?.rating || 0) >= criteria.threshold;
      
      case 'special':
        // Badge speciali assegnati manualmente
        return false;
      
      default:
        return false;
    }
  };

  // Verifica e assegna nuovi badge
  useEffect(() => {
    if (!user || !userProfile) return;

    const earnedBadges = [];
    const newBadges = [];

    Object.values(BADGE_DEFINITIONS).forEach(badge => {
      if (checkBadgeCriteria(badge, user, userProfile)) {
        earnedBadges.push(badge.id);
        
        // Verifica se è un nuovo badge
        if (!userBadges.includes(badge.id)) {
          newBadges.push(badge);
        }
      }
    });

    // Aggiorna i badge dell'utente
    if (earnedBadges.length !== userBadges.length || 
        !earnedBadges.every(id => userBadges.includes(id))) {
      setUserBadges(earnedBadges);
      
      // Notifica i nuovi badge guadagnati
      if (newBadges.length > 0 && onBadgeEarned) {
        newBadges.forEach(badge => onBadgeEarned(badge));
      }
    }
  }, [user, userProfile, userBadges, onBadgeEarned]);

  const handleBadgeClick = (badge) => {
    setSelectedBadge(badge);
    setBadgeDialog(true);
  };

  const getBadgeProgress = (badge) => {
    if (!user || !userProfile) return 0;
    
    const { criteria } = badge;
    let current = 0;
    
    switch (criteria.type) {
      case 'profile_completion':
        current = userProfile?.completamentoProfile || 0;
        break;
      case 'skills_count':
        current = userProfile?.competenze?.length || 0;
        break;
      case 'projects_count':
        current = userProfile?.progetti?.length || 0;
        break;
      case 'certifications_count':
        current = userProfile?.certificazioni?.length || 0;
        break;
      case 'rating':
        current = userProfile?.rating || 0;
        break;
      default:
        return 0;
    }
    
    return Math.min(100, (current / criteria.threshold) * 100);
  };

  const earnedBadgesList = userBadges.map(id => BADGE_DEFINITIONS[id]).filter(Boolean);
  const availableBadges = Object.values(BADGE_DEFINITIONS).filter(badge => 
    badge.criteria.type !== 'special' && !userBadges.includes(badge.id)
  );

  return (
    <Box>
      {/* Badge Guadagnati */}
      {earnedBadgesList.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Badge Guadagnati ({earnedBadgesList.length})
          </Typography>
          <Grid container spacing={1}>
            {earnedBadgesList.map((badge) => {
              const IconComponent = badge.icon;
              return (
                <Grid item key={badge.id}>
                  <Tooltip title={`${badge.name}: ${badge.description}`}>
                    <Chip
                      icon={<IconComponent />}
                      label={badge.name}
                      onClick={() => handleBadgeClick(badge)}
                      sx={{
                        backgroundColor: badge.color,
                        color: 'white',
                        '&:hover': {
                          backgroundColor: badge.color,
                          opacity: 0.8
                        }
                      }}
                    />
                  </Tooltip>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      )}

      {/* Badge Disponibili */}
      {availableBadges.length > 0 && (
        <Box>
          <Typography variant="h6" gutterBottom>
            Badge Disponibili
          </Typography>
          <Grid container spacing={2}>
            {availableBadges.map((badge) => {
              const IconComponent = badge.icon;
              const progress = getBadgeProgress(badge);
              const isEarned = progress >= 100;
              
              return (
                <Grid item xs={12} sm={6} md={4} key={badge.id}>
                  <Card 
                    sx={{ 
                      opacity: isEarned ? 1 : 0.7,
                      cursor: 'pointer',
                      '&:hover': { transform: 'translateY(-2px)' },
                      transition: 'all 0.2s'
                    }}
                    onClick={() => handleBadgeClick(badge)}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Avatar sx={{ bgcolor: badge.color, mr: 1, width: 32, height: 32 }}>
                          <IconComponent fontSize="small" />
                        </Avatar>
                        <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                          {badge.name}
                        </Typography>
                        <Chip 
                          label={badge.rarity} 
                          size="small" 
                          sx={{ 
                            backgroundColor: RARITY_COLORS[badge.rarity],
                            color: 'white',
                            fontSize: '0.7rem'
                          }}
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        {badge.description}
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={progress}
                        sx={{ 
                          height: 6, 
                          borderRadius: 3,
                          backgroundColor: 'grey.200',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: badge.color
                          }
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                        Progresso: {Math.round(progress)}%
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      )}

      {/* Dialog Dettagli Badge */}
      <Dialog open={badgeDialog} onClose={() => setBadgeDialog(false)} maxWidth="sm" fullWidth>
        {selectedBadge && (
          <>
            <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
              <Avatar 
                sx={{ 
                  bgcolor: selectedBadge.color, 
                  width: 64, 
                  height: 64, 
                  mx: 'auto', 
                  mb: 2 
                }}
              >
                <selectedBadge.icon fontSize="large" />
              </Avatar>
              <Typography variant="h5">{selectedBadge.name}</Typography>
              <Chip 
                label={selectedBadge.rarity.toUpperCase()} 
                sx={{ 
                  backgroundColor: RARITY_COLORS[selectedBadge.rarity],
                  color: 'white',
                  mt: 1
                }}
              />
            </DialogTitle>
            <DialogContent>
              <Typography variant="body1" sx={{ textAlign: 'center', mb: 2 }}>
                {selectedBadge.description}
              </Typography>
              
              {!userBadges.includes(selectedBadge.id) && (
                <Box>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    Progresso verso il badge:
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={getBadgeProgress(selectedBadge)}
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      mb: 1,
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: selectedBadge.color
                      }
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {Math.round(getBadgeProgress(selectedBadge))}% completato
                  </Typography>
                </Box>
              )}
              
              {userBadges.includes(selectedBadge.id) && (
                <Box sx={{ textAlign: 'center', mt: 2 }}>
                  <Typography variant="h6" color="success.main">
                    🎉 Badge Guadagnato!
                  </Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setBadgeDialog(false)}>Chiudi</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default BadgeSystem;
export { BADGE_DEFINITIONS };