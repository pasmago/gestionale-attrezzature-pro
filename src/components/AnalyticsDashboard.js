import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Avatar,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  People as PeopleIcon,
  Star as StarIcon,
  EmojiEvents as TrophyIcon,
  Assignment as ProjectIcon,
  School as SkillIcon,
  Security as CertIcon,
  Timeline as TimelineIcon,
  Assessment as AssessmentIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { BADGE_DEFINITIONS } from './BadgeSystem';

const AnalyticsDashboard = ({ users, userProfiles, isAdmin = false }) => {
  const [timeRange, setTimeRange] = useState('30d');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Calcola le analytics
  useEffect(() => {
    const calculateAnalytics = () => {
      if (!users || !userProfiles) return;

      const totalUsers = users.length;
      const activeUsers = users.filter(user => user.attivo).length;
      const inactiveUsers = totalUsers - activeUsers;
      const admins = users.filter(user => user.ruolo === 'Amministratore').length;
      const operators = users.filter(user => user.ruolo === 'Operatore').length;

      // Statistiche profili
      const profileStats = Object.values(userProfiles).reduce((acc, profile) => {
        acc.totalCompleteness += profile.completamentoProfile || 0;
        acc.totalRating += profile.rating || 0;
        acc.totalSkills += profile.competenze?.length || 0;
        acc.totalProjects += profile.progetti?.length || 0;
        acc.totalCertifications += profile.certificazioni?.length || 0;
        return acc;
      }, {
        totalCompleteness: 0,
        totalRating: 0,
        totalSkills: 0,
        totalProjects: 0,
        totalCertifications: 0
      });

      const avgCompleteness = totalUsers > 0 ? profileStats.totalCompleteness / totalUsers : 0;
      const avgRating = totalUsers > 0 ? profileStats.totalRating / totalUsers : 0;
      const avgSkills = totalUsers > 0 ? profileStats.totalSkills / totalUsers : 0;
      const avgProjects = totalUsers > 0 ? profileStats.totalProjects / totalUsers : 0;
      const avgCertifications = totalUsers > 0 ? profileStats.totalCertifications / totalUsers : 0;

      // Top performers
      const topPerformers = users
        .map(user => ({
          ...user,
          profile: userProfiles[user.id] || {},
          score: ((userProfiles[user.id]?.rating || 0) * 0.4) + 
                 ((userProfiles[user.id]?.completamentoProfile || 0) * 0.006) +
                 ((userProfiles[user.id]?.competenze?.length || 0) * 0.5) +
                 ((userProfiles[user.id]?.progetti?.length || 0) * 0.3)
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      // Distribuzione competenze
      const skillsDistribution = {};
      Object.values(userProfiles).forEach(profile => {
        profile.competenze?.forEach(skill => {
          skillsDistribution[skill] = (skillsDistribution[skill] || 0) + 1;
        });
      });

      const topSkills = Object.entries(skillsDistribution)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([skill, count]) => ({ skill, count }));

      // Badge statistics
      const badgeStats = {};
      Object.keys(BADGE_DEFINITIONS).forEach(badgeId => {
        badgeStats[badgeId] = 0;
      });

      // Simula badge guadagnati (in un'app reale verrebbero dal database)
      users.forEach(user => {
        const profile = userProfiles[user.id];
        if (profile) {
          Object.values(BADGE_DEFINITIONS).forEach(badge => {
            if (checkBadgeCriteria(badge, user, profile)) {
              badgeStats[badge.id]++;
            }
          });
        }
      });

      // Trend simulati (in un'app reale verrebbero calcolati dai dati storici)
      const trends = {
        users: Math.random() > 0.5 ? 'up' : 'down',
        completeness: Math.random() > 0.3 ? 'up' : 'down',
        rating: Math.random() > 0.4 ? 'up' : 'down',
        activity: Math.random() > 0.5 ? 'up' : 'down'
      };

      setAnalytics({
        overview: {
          totalUsers,
          activeUsers,
          inactiveUsers,
          admins,
          operators,
          avgCompleteness: Math.round(avgCompleteness),
          avgRating: Math.round(avgRating * 10) / 10,
          avgSkills: Math.round(avgSkills * 10) / 10,
          avgProjects: Math.round(avgProjects * 10) / 10,
          avgCertifications: Math.round(avgCertifications * 10) / 10
        },
        topPerformers,
        topSkills,
        badgeStats,
        trends
      });
      
      setLoading(false);
    };

    calculateAnalytics();
  }, [users, userProfiles, timeRange]);

  // Funzione helper per verificare criteri badge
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
      default:
        return false;
    }
  };

  const getTrendIcon = (trend) => {
    return trend === 'up' ? 
      <TrendingUpIcon color="success" fontSize="small" /> : 
      <TrendingDownIcon color="error" fontSize="small" />;
  };

  const getTrendColor = (trend) => {
    return trend === 'up' ? 'success.main' : 'error.main';
  };

  if (!isAdmin) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6" color="text.secondary">
          Accesso negato. Solo gli amministratori possono visualizzare le analytics.
        </Typography>
      </Box>
    );
  }

  if (loading || !analytics) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography>Caricamento analytics...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Dashboard Analytics
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Periodo</InputLabel>
            <Select
              value={timeRange}
              label="Periodo"
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="7d">Ultimi 7 giorni</MenuItem>
              <MenuItem value="30d">Ultimi 30 giorni</MenuItem>
              <MenuItem value="90d">Ultimi 3 mesi</MenuItem>
              <MenuItem value="1y">Ultimo anno</MenuItem>
            </Select>
          </FormControl>
          <Tooltip title="Aggiorna dati">
            <IconButton onClick={() => setLoading(true)}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Metriche Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Utenti Totali
                  </Typography>
                  <Typography variant="h4">
                    {analytics.overview.totalUsers}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    {getTrendIcon(analytics.trends.users)}
                    <Typography variant="body2" sx={{ color: getTrendColor(analytics.trends.users), ml: 0.5 }}>
                      {analytics.trends.users === 'up' ? '+5.2%' : '-2.1%'}
                    </Typography>
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <PeopleIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Completamento Medio
                  </Typography>
                  <Typography variant="h4">
                    {analytics.overview.avgCompleteness}%
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    {getTrendIcon(analytics.trends.completeness)}
                    <Typography variant="body2" sx={{ color: getTrendColor(analytics.trends.completeness), ml: 0.5 }}>
                      {analytics.trends.completeness === 'up' ? '+8.1%' : '-3.4%'}
                    </Typography>
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <AssessmentIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Rating Medio
                  </Typography>
                  <Typography variant="h4">
                    {analytics.overview.avgRating}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    {getTrendIcon(analytics.trends.rating)}
                    <Typography variant="body2" sx={{ color: getTrendColor(analytics.trends.rating), ml: 0.5 }}>
                      {analytics.trends.rating === 'up' ? '+0.3' : '-0.1'}
                    </Typography>
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'warning.main' }}>
                  <StarIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Utenti Attivi
                  </Typography>
                  <Typography variant="h4">
                    {analytics.overview.activeUsers}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    {getTrendIcon(analytics.trends.activity)}
                    <Typography variant="body2" sx={{ color: getTrendColor(analytics.trends.activity), ml: 0.5 }}>
                      {analytics.trends.activity === 'up' ? '+12.5%' : '-5.8%'}
                    </Typography>
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'info.main' }}>
                  <TimelineIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Top Performers */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Performers
              </Typography>
              <List>
                {analytics.topPerformers.map((performer, index) => (
                  <ListItem key={performer.id}>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: index < 3 ? 'gold' : 'grey.300' }}>
                        {index + 1}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={`${performer.nome} ${performer.cognome}`}
                      secondary={
                        <Box>
                          <Typography variant="body2" component="span">
                            Score: {Math.round(performer.score * 10) / 10}
                          </Typography>
                          <br />
                          <Typography variant="caption" color="text.secondary">
                            Rating: {performer.profile.rating || 0} | 
                            Completamento: {performer.profile.completamentoProfile || 0}%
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

        {/* Top Skills */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Competenze Più Diffuse
              </Typography>
              <List>
                {analytics.topSkills.map((skill, index) => (
                  <ListItem key={skill.skill}>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <SkillIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={skill.skill}
                      secondary={`${skill.count} utenti`}
                    />
                    <Box sx={{ width: 100 }}>
                      <LinearProgress 
                        variant="determinate" 
                        value={(skill.count / analytics.overview.totalUsers) * 100}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Badge Statistics */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Statistiche Badge
              </Typography>
              <Grid container spacing={2}>
                {Object.entries(analytics.badgeStats)
                  .filter(([, count]) => count > 0)
                  .sort(([,a], [,b]) => b - a)
                  .map(([badgeId, count]) => {
                    const badge = BADGE_DEFINITIONS[badgeId];
                    if (!badge) return null;
                    
                    return (
                      <Grid item xs={12} sm={6} md={4} lg={3} key={badgeId}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Avatar sx={{ bgcolor: badge.color, mx: 'auto', mb: 1 }}>
                              <badge.icon />
                            </Avatar>
                            <Typography variant="subtitle2" gutterBottom>
                              {badge.name}
                            </Typography>
                            <Typography variant="h6" color="primary">
                              {count}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              utenti
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    );
                  })
                }
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Statistiche Dettagliate */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Statistiche Dettagliate
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Metrica</TableCell>
                      <TableCell align="right">Valore</TableCell>
                      <TableCell align="right">Media per Utente</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>Competenze Totali</TableCell>
                      <TableCell align="right">{analytics.topSkills.reduce((sum, skill) => sum + skill.count, 0)}</TableCell>
                      <TableCell align="right">{analytics.overview.avgSkills}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Progetti Totali</TableCell>
                      <TableCell align="right">{Object.values(userProfiles).reduce((sum, profile) => sum + (profile.progetti?.length || 0), 0)}</TableCell>
                      <TableCell align="right">{analytics.overview.avgProjects}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Certificazioni Totali</TableCell>
                      <TableCell align="right">{Object.values(userProfiles).reduce((sum, profile) => sum + (profile.certificazioni?.length || 0), 0)}</TableCell>
                      <TableCell align="right">{analytics.overview.avgCertifications}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Amministratori</TableCell>
                      <TableCell align="right">{analytics.overview.admins}</TableCell>
                      <TableCell align="right">{Math.round((analytics.overview.admins / analytics.overview.totalUsers) * 100)}%</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Operatori</TableCell>
                      <TableCell align="right">{analytics.overview.operators}</TableCell>
                      <TableCell align="right">{Math.round((analytics.overview.operators / analytics.overview.totalUsers) * 100)}%</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsDashboard;