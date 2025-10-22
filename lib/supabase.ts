import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const isSupabaseConfigured = () => {
  return supabase !== null;
};

export type Draw = {
  id: string;
  created_at: string;
  num_teams: number;
  players_per_team: number;
  status: 'configuring' | 'registering' | 'completed';
  updated_at: string;
};

export type DrawPlayer = {
  id: string;
  draw_id: string;
  name: string;
  arrival_order: number;
  team_number: number | null;
  team_color: string | null;
  created_at: string;
};

export const TEAM_COLORS = [
  { name: 'Azul', emoji: '🟦', color: '#2563eb' },
  { name: 'Vermelho', emoji: '🟥', color: '#dc2626' },
  { name: 'Verde', emoji: '🟩', color: '#16a34a' },
  { name: 'Amarelo', emoji: '🟨', color: '#eab308' },
  { name: 'Laranja', emoji: '🟧', color: '#ea580c' },
  { name: 'Roxo', emoji: '🟪', color: '#9333ea' },
  { name: 'Rosa', emoji: '🌸', color: '#ec4899' },
  { name: 'Marrom', emoji: '🟫', color: '#92400e' },
  { name: 'Preto', emoji: '⬛', color: '#171717' },
  { name: 'Branco', emoji: '⬜', color: '#e5e5e5' },
];
