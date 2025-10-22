import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Users, Trophy } from 'lucide-react-native';

export default function ConfigScreen() {
  const router = useRouter();
  const [numTeams, setNumTeams] = useState('2');
  const [playersPerTeam, setPlayersPerTeam] = useState('5');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isSupabaseConfigured()) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>⚠️ Configuração Necessária</Text>
          <Text style={styles.errorMessage}>
            O banco de dados Supabase precisa ser configurado.
          </Text>
          <Text style={styles.errorInstructions}>
            Por favor, siga as instruções no arquivo DATABASE_SETUP.txt
          </Text>
        </View>
      </View>
    );
  }

  const handleStartDraw = async () => {
    const teams = parseInt(numTeams);
    const players = parseInt(playersPerTeam);

    if (isNaN(teams) || teams < 2 || teams > 10) {
      setError('Número de times deve ser entre 2 e 10');
      return;
    }

    if (isNaN(players) || players < 1 || players > 20) {
      setError('Jogadores por time deve ser entre 1 e 20');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const { data, error: dbError } = await supabase!
        .from('draws')
        .insert({
          num_teams: teams,
          players_per_team: players,
          status: 'registering',
        })
        .select()
        .single();

      if (dbError) throw dbError;

      router.push(`/register?drawId=${data.id}`);
    } catch (err) {
      setError('Erro ao criar sorteio. Tente novamente.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Trophy size={64} color="#fff" strokeWidth={2} />
          <Text style={styles.title}>Jogador Caro</Text>
          <Text style={styles.subtitle}>Monte seus times de futebol rapidamente</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Users size={20} color="#fff" /> Quantidade de Times
            </Text>
            <TextInput
              style={styles.input}
              value={numTeams}
              onChangeText={setNumTeams}
              keyboardType="number-pad"
              placeholder="2 a 10 times"
              placeholderTextColor="#94a3b8"
            />
            <Text style={styles.hint}>Mínimo: 2 times | Máximo: 10 times</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Users size={20} color="#fff" /> Jogadores por Time
            </Text>
            <TextInput
              style={styles.input}
              value={playersPerTeam}
              onChangeText={setPlayersPerTeam}
              keyboardType="number-pad"
              placeholder="1 a 20 jogadores"
              placeholderTextColor="#94a3b8"
            />
            <Text style={styles.hint}>
              Total de jogadores: {parseInt(numTeams) * parseInt(playersPerTeam) || 0}
            </Text>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleStartDraw}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? '⚽ Criando...' : '⚽ Iniciar Sorteio'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            🏆 Jogadores chamados por ordem, times sorteados aleatoriamente
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#15803d',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#dcfce7',
    marginTop: 8,
    textAlign: 'center',
  },
  form: {
    backgroundColor: '#166534',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#14532d',
    borderWidth: 2,
    borderColor: '#16a34a',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
  },
  hint: {
    fontSize: 14,
    color: '#bbf7d0',
    marginTop: 8,
  },
  error: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#fbbf24',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#14532d',
  },
  footer: {
    marginTop: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#dcfce7',
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#166534',
    margin: 24,
    marginTop: 100,
    padding: 32,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#fbbf24',
  },
  errorTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fbbf24',
    marginBottom: 16,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
    lineHeight: 27,
  },
  errorInstructions: {
    fontSize: 16,
    color: '#dcfce7',
    textAlign: 'center',
    lineHeight: 24,
  },
});
