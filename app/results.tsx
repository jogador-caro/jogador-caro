import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Share } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase, Draw, DrawPlayer } from '@/lib/supabase';
import { groupPlayersByTeam, TeamAssignment } from '@/lib/drawLogic';
import { Home, Share2, Timer, Play, Pause, RotateCcw } from 'lucide-react-native';

export default function ResultsScreen() {
  const router = useRouter();
  const { drawId } = useLocalSearchParams();
  const [draw, setDraw] = useState<Draw | null>(null);
  const [teams, setTeams] = useState<TeamAssignment[]>([]);
  const [loading, setLoading] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadResults();
  }, [drawId]);

  useEffect(() => {
    return () => {
      if (timerInterval) {
        clearInterval(timerInterval);
      }
    };
  }, [timerInterval]);

  const loadResults = async () => {
    if (!drawId) return;

    try {
      const { data: drawData, error: drawError } = await supabase!
        .from('draws')
        .select('*')
        .eq('id', drawId)
        .single();

      if (drawError) throw drawError;
      setDraw(drawData);

      const { data: playersData, error: playersError } = await supabase!
        .from('draw_players')
        .select('*')
        .eq('draw_id', drawId)
        .order('arrival_order', { ascending: true });

      if (playersError) throw playersError;

      const groupedTeams = groupPlayersByTeam(playersData || []);
      setTeams(groupedTeams);
    } catch (err) {
      console.error(err);
    }
  };


  const handleNewDraw = () => {
    router.replace('/');
  };

  const handleTimerToggle = () => {
    if (isTimerRunning) {
      if (timerInterval) {
        clearInterval(timerInterval);
        setTimerInterval(null);
      }
      setIsTimerRunning(false);
    } else {
      setIsTimerRunning(true);
      const interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
      setTimerInterval(interval);
    }
  };

  const handleTimerReset = () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      setTimerInterval(null);
    }
    setIsTimerRunning(false);
    setTimerSeconds(0);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleShare = async () => {
    const matchDuration = timerSeconds > 0 ? formatTime(timerSeconds) : 'Não iniciado';
    const totalPlayers = teams.reduce((acc, team) => acc + team.players.length, 0);

    let message = '⚽🎲 SORTEIO DE TIMES - JOGADOR CARO ⚽🎲\n\n';
    message += `📊 Configuração:\n`;
    message += `   • ${teams.length} times formados\n`;
    message += `   • ${totalPlayers} jogadores no total\n`;
    message += `   • Duração da partida: ${matchDuration}\n\n`;
    message += '━━━━━━━━━━━━━━━━━━━━━━\n\n';
    message += '🏆 TIMES SORTEADOS:\n';
    message += '(Ordem de chegada → Times aleatórios)\n\n';

    teams.forEach((team, index) => {
      message += `${team.emoji} TIME ${team.teamName.toUpperCase()}:\n`;
      team.players.forEach((player) => {
        message += `   ${player.arrival_order}. ${player.name}\n`;
      });
      if (index < teams.length - 1) {
        message += '\n';
      }
    });

    message += '\n━━━━━━━━━━━━━━━━━━━━━━\n';
    message += '\n⚽ Use o app "Jogador Caro" para sortear seus times!\n';
    message += '   Justo, rápido e transparente! 🎲';

    try {
      await Share.share({
        message,
        title: 'Resultado do Sorteio de Times',
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (!draw || teams.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Carregando resultados...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>🏆 Times Sorteados</Text>
          <Text style={styles.subtitle}>
            {draw.num_teams} times • {draw.players_per_team} jogadores por time
          </Text>
          <Text style={styles.orderNote}>
            ✓ Jogadores chamados por ordem • Times aleatórios
          </Text>
        </View>

        <View style={styles.teamsContainer}>
        {teams.map((team) => (
          <View
            key={team.teamNumber}
            style={[styles.teamCard, { borderLeftColor: team.teamColor, borderLeftWidth: 6 }]}
          >
            <View style={styles.teamHeader}>
              <Text style={styles.teamEmoji}>{team.emoji}</Text>
              <Text style={styles.teamTitle}>Time {team.teamName}</Text>
            </View>
            <View style={styles.playersList}>
              {team.players.map((player, index) => (
                <View key={player.id} style={styles.playerRow}>
                  <View
                    style={[styles.playerDot, { backgroundColor: team.teamColor }]}
                  />
                  <Text style={styles.playerNameResult}>{player.name}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
        </View>

        <View style={styles.actions}>
        <View style={styles.timerCard}>
          <View style={styles.timerHeader}>
            <Timer size={24} color="#fbbf24" />
            <Text style={styles.timerTitle}>Cronômetro da Partida</Text>
          </View>
          <Text style={styles.timerDisplay}>{formatTime(timerSeconds)}</Text>
          <View style={styles.timerControls}>
            <TouchableOpacity
              style={[styles.timerButton, styles.timerButtonPrimary]}
              onPress={handleTimerToggle}
            >
              {isTimerRunning ? (
                <Pause size={20} color="#14532d" />
              ) : (
                <Play size={20} color="#14532d" />
              )}
              <Text style={styles.timerButtonText}>
                {isTimerRunning ? 'Pausar' : 'Iniciar'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.timerButton, styles.timerButtonSecondary]}
              onPress={handleTimerReset}
            >
              <RotateCcw size={18} color="#fff" />
              <Text style={styles.timerButtonTextSecondary}>Zerar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.actionButton, styles.shareButton]}
          onPress={handleShare}
        >
          <Share2 size={20} color="#fff" />
          <Text style={styles.shareButtonText}>Compartilhar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.newDrawButton]}
          onPress={handleNewDraw}
        >
          <Home size={20} color="#fff" />
          <Text style={styles.newDrawButtonText}>Novo Sorteio</Text>
        </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#15803d',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginTop: 100,
  },
  header: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#dcfce7',
    marginBottom: 8,
  },
  orderNote: {
    fontSize: 14,
    color: '#fbbf24',
    fontWeight: '600',
  },
  teamsContainer: {
    padding: 16,
    paddingTop: 8,
  },
  teamCard: {
    backgroundColor: '#166534',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  teamHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#14532d',
  },
  teamEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  teamTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  playersList: {
    gap: 8,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  playerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  playerNameResult: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '500',
  },
  actions: {
    padding: 16,
    gap: 12,
  },
  timerCard: {
    backgroundColor: '#166534',
    borderRadius: 16,
    padding: 20,
    marginBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#16a34a',
  },
  timerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 8,
  },
  timerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  timerDisplay: {
    fontSize: 56,
    fontWeight: '700',
    color: '#fbbf24',
    textAlign: 'center',
    marginBottom: 20,
    fontVariant: ['tabular-nums'],
    letterSpacing: 4,
  },
  timerControls: {
    flexDirection: 'row',
    gap: 12,
  },
  timerButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  timerButtonPrimary: {
    backgroundColor: '#fbbf24',
  },
  timerButtonSecondary: {
    backgroundColor: '#14532d',
    borderWidth: 2,
    borderColor: '#16a34a',
  },
  timerButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#14532d',
  },
  timerButtonTextSecondary: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  actionButton: {
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  shareButton: {
    backgroundColor: '#2563eb',
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  newDrawButton: {
    backgroundColor: '#14532d',
    borderWidth: 2,
    borderColor: '#16a34a',
  },
  newDrawButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
