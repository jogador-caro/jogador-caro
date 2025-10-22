import { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase, Draw, DrawPlayer } from '@/lib/supabase';
import { UserPlus, Shuffle, X } from 'lucide-react-native';

export default function RegisterScreen() {
  const router = useRouter();
  const { drawId } = useLocalSearchParams();
  const [draw, setDraw] = useState<Draw | null>(null);
  const [players, setPlayers] = useState<DrawPlayer[]>([]);
  const [playerName, setPlayerName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    loadDraw();
  }, [drawId]);

  const loadDraw = async () => {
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
      setPlayers(playersData || []);
    } catch (err) {
      setError('Erro ao carregar dados');
      console.error(err);
    }
  };

  const handleAddPlayer = async () => {
    if (!playerName.trim()) {
      setError('Digite o nome do jogador');
      inputRef.current?.focus();
      return;
    }

    if (!draw) return;

    const totalPlayers = draw.num_teams * draw.players_per_team;
    if (players.length >= totalPlayers) {
      setError('Todos os jogadores já foram cadastrados!');
      return;
    }

    const duplicateName = players.find(
      (p) => p.name.toLowerCase() === playerName.trim().toLowerCase()
    );
    if (duplicateName) {
      setError('Jogador já cadastrado!');
      inputRef.current?.focus();
      return;
    }

    setError('');
    setLoading(true);

    try {
      const { data, error: dbError } = await supabase!
        .from('draw_players')
        .insert({
          draw_id: drawId as string,
          name: playerName.trim(),
          arrival_order: players.length + 1,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      setPlayers([...players, data]);
      setPlayerName('');

      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } catch (err) {
      setError('Erro ao adicionar jogador');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePlayer = async (playerId: string) => {
    try {
      const { error: dbError } = await supabase!
        .from('draw_players')
        .delete()
        .eq('id', playerId);

      if (dbError) throw dbError;

      await loadDraw();
    } catch (err) {
      setError('Erro ao remover jogador');
      console.error(err);
    }
  };

  const handleStartDraw = () => {
    if (!draw) return;

    const totalPlayers = draw.num_teams * draw.players_per_team;
    if (players.length < totalPlayers) {
      setError(`Cadastre mais ${totalPlayers - players.length} jogador(es)`);
      return;
    }

    router.push(`/draw?drawId=${drawId}`);
  };

  if (!draw) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  const totalPlayers = draw.num_teams * draw.players_per_team;
  const canStartDraw = players.length === totalPlayers;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        bounces={true}
      >
        <View style={styles.header}>
          <Text style={styles.title}>🎲 Sorteio de Jogadores</Text>
          <Text style={styles.subtitle}>
            {players.length} de {totalPlayers} jogadores
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${(players.length / totalPlayers) * 100}%` },
              ]}
            />
          </View>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.contentWrapper}
        >
          <View style={styles.inputSection}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              value={playerName}
              onChangeText={setPlayerName}
              placeholder="Nome do jogador"
              placeholderTextColor="#94a3b8"
              onSubmitEditing={handleAddPlayer}
              returnKeyType="done"
              editable={!loading && !canStartDraw}
              autoFocus={true}
              blurOnSubmit={false}
            />
            <TouchableOpacity
              style={[styles.addButton, (loading || canStartDraw) && styles.buttonDisabled]}
              onPress={handleAddPlayer}
              disabled={loading || canStartDraw}
            >
              <UserPlus size={24} color="#14532d" />
            </TouchableOpacity>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.playersListWrapper}>
            <Text style={styles.listTitle}>Ordem de Chegada:</Text>
            {players.map((player, index) => (
              <View key={player.id} style={styles.playerItem}>
                <View style={styles.playerInfo}>
                  <Text style={styles.playerNumber}>{index + 1}.</Text>
                  <Text style={styles.playerName}>{player.name}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleRemovePlayer(player.id)}
                  style={styles.removeButton}
                >
                  <X size={20} color="#dc2626" />
                </TouchableOpacity>
              </View>
            ))}
            {players.length === 0 && (
              <Text style={styles.emptyText}>Nenhum jogador cadastrado ainda</Text>
            )}
          </View>

          {canStartDraw && (
            <TouchableOpacity style={styles.drawButton} onPress={handleStartDraw}>
              <Shuffle size={24} color="#14532d" strokeWidth={2.5} />
              <Text style={styles.drawButtonText}>Sortear Times</Text>
            </TouchableOpacity>
          )}
        </KeyboardAvoidingView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#15803d',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  contentWrapper: {
    flex: 1,
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#166534',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#dcfce7',
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#14532d',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#fbbf24',
  },
  inputSection: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: '#166534',
    borderWidth: 2,
    borderColor: '#16a34a',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#fbbf24',
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  error: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: 12,
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    fontWeight: '600',
    textAlign: 'center',
  },
  playersListWrapper: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#dcfce7',
    marginBottom: 12,
    marginTop: 8,
  },
  playerItem: {
    backgroundColor: '#166534',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  playerNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fbbf24',
    marginRight: 12,
    width: 30,
  },
  playerName: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
    flex: 1,
  },
  removeButton: {
    padding: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#bbf7d0',
    textAlign: 'center',
    marginTop: 32,
  },
  drawButton: {
    backgroundColor: '#fbbf24',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  drawButtonText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#14532d',
  },
});
