import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase, Draw, DrawPlayer, TEAM_COLORS } from '@/lib/supabase';
import { performDraw } from '@/lib/drawLogic';

export default function DrawScreen() {
  const router = useRouter();
  const { drawId } = useLocalSearchParams();
  const [draw, setDraw] = useState<Draw | null>(null);
  const [players, setPlayers] = useState<DrawPlayer[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [shuffledPlayers, setShuffledPlayers] = useState<DrawPlayer[]>([]);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.5));

  useEffect(() => {
    loadDrawAndPlayers();
  }, [drawId]);

  useEffect(() => {
    if (shuffledPlayers.length > 0 && currentPlayerIndex < shuffledPlayers.length) {
      animatePlayer();
    } else if (currentPlayerIndex >= shuffledPlayers.length && shuffledPlayers.length > 0) {
      finishDraw();
    }
  }, [currentPlayerIndex, shuffledPlayers]);

  const loadDrawAndPlayers = async () => {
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

      const drawnPlayers = performDraw(
        playersData || [],
        drawData.num_teams,
        drawData.players_per_team
      );

      setPlayers(playersData || []);
      setShuffledPlayers(drawnPlayers);
    } catch (err) {
      console.error(err);
    }
  };

  const animatePlayer = () => {
    fadeAnim.setValue(0);
    scaleAnim.setValue(0.5);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 0.8,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setCurrentPlayerIndex(currentPlayerIndex + 1);
        });
      }, 1500);
    });
  };

  const finishDraw = async () => {
    try {
      for (const player of shuffledPlayers) {
        await supabase!
          .from('draw_players')
          .update({
            team_number: player.team_number,
            team_color: player.team_color,
          })
          .eq('id', player.id);
      }

      await supabase!
        .from('draws')
        .update({ status: 'completed' })
        .eq('id', drawId as string);

      setTimeout(() => {
        router.replace(`/results?drawId=${drawId}`);
      }, 1000);
    } catch (err) {
      console.error(err);
    }
  };

  if (!draw || shuffledPlayers.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Preparando sorteio... ⚽</Text>
      </View>
    );
  }

  if (currentPlayerIndex >= shuffledPlayers.length) {
    return (
      <View style={styles.container}>
        <Text style={styles.completedText}>✅ Sorteio concluído!</Text>
      </View>
    );
  }

  const currentPlayer = shuffledPlayers[currentPlayerIndex];
  const teamColor = TEAM_COLORS[currentPlayer.team_number! - 1];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🎲 Sorteando Times</Text>
        <Text style={styles.progress}>
          {currentPlayerIndex + 1} de {shuffledPlayers.length}
        </Text>
      </View>

      <Animated.View
        style={[
          styles.card,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
            backgroundColor: teamColor.color,
          },
        ]}
      >
        <Text style={styles.emoji}>{teamColor.emoji}</Text>
        <Text style={styles.positionText}>#{currentPlayer.arrival_order} na fila</Text>
        <Text style={styles.playerName}>{currentPlayer.name}</Text>
        <Text style={styles.teamName}>foi sorteado para o</Text>
        <Text style={styles.teamTitle}>Time {teamColor.name}!</Text>
      </Animated.View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Chamando jogadores na ordem de chegada...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#15803d',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  completedText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  header: {
    position: 'absolute',
    top: 60,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  progress: {
    fontSize: 18,
    color: '#dcfce7',
  },
  card: {
    borderRadius: 24,
    padding: 40,
    alignItems: 'center',
    minWidth: 320,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  emoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  positionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
    opacity: 0.9,
  },
  playerName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
  },
  teamName: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    opacity: 0.9,
  },
  teamTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginTop: 8,
  },
  footer: {
    position: 'absolute',
    bottom: 60,
  },
  footerText: {
    fontSize: 16,
    color: '#dcfce7',
    textAlign: 'center',
  },
});
