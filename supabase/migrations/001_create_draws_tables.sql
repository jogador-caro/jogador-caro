/*
  # Sorteio de Times - Database Schema

  ## Overview
  This migration creates tables to store team draw configurations and history.

  ## New Tables

  ### `draws`
  Stores each draw session with configuration
  - `id` (uuid, primary key) - Unique identifier
  - `created_at` (timestamptz) - When the draw was created
  - `num_teams` (integer) - Number of teams configured (2-10)
  - `players_per_team` (integer) - Players per team
  - `status` (text) - Draw status: 'configuring', 'registering', 'completed'

  ### `draw_players`
  Stores players in order of arrival
  - `id` (uuid, primary key) - Unique identifier
  - `draw_id` (uuid, foreign key) - Reference to draws table
  - `name` (text) - Player name
  - `arrival_order` (integer) - Order of arrival (1, 2, 3...)
  - `team_number` (integer, nullable) - Assigned team after draw (1-10)
  - `team_color` (text, nullable) - Team color assigned
  - `created_at` (timestamptz) - Registration timestamp

  ## Security
  - Enable RLS on all tables
  - Public access for demo purposes (authenticated users can manage their draws)

  ## Notes
  - Team colors will be: Azul, Vermelho, Verde, Amarelo, Laranja, Roxo, Rosa, Marrom, Preto, Branco
  - Draw status helps track the flow: config → registering → completed
*/

-- Create draws table
CREATE TABLE IF NOT EXISTS draws (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  num_teams integer NOT NULL CHECK (num_teams >= 2 AND num_teams <= 10),
  players_per_team integer NOT NULL CHECK (players_per_team >= 1 AND players_per_team <= 20),
  status text DEFAULT 'configuring' CHECK (status IN ('configuring', 'registering', 'completed')),
  updated_at timestamptz DEFAULT now()
);

-- Create draw_players table
CREATE TABLE IF NOT EXISTS draw_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  draw_id uuid NOT NULL REFERENCES draws(id) ON DELETE CASCADE,
  name text NOT NULL,
  arrival_order integer NOT NULL,
  team_number integer CHECK (team_number >= 1 AND team_number <= 10),
  team_color text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_draw_players_draw_id ON draw_players(draw_id);
CREATE INDEX IF NOT EXISTS idx_draw_players_arrival_order ON draw_players(draw_id, arrival_order);

-- Enable Row Level Security
ALTER TABLE draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE draw_players ENABLE ROW LEVEL SECURITY;

-- RLS Policies for draws table
CREATE POLICY "Anyone can create draws"
  ON draws FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can view draws"
  ON draws FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can update draws"
  ON draws FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete draws"
  ON draws FOR DELETE
  TO anon
  USING (true);

-- RLS Policies for draw_players table
CREATE POLICY "Anyone can create players"
  ON draw_players FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can view players"
  ON draw_players FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can update players"
  ON draw_players FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete players"
  ON draw_players FOR DELETE
  TO anon
  USING (true);
