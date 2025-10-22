import { DrawPlayer, TEAM_COLORS } from './supabase';

export type TeamAssignment = {
  teamNumber: number;
  teamColor: string;
  teamName: string;
  emoji: string;
  players: DrawPlayer[];
};

export function performDraw(
  players: DrawPlayer[],
  numTeams: number,
  playersPerTeam: number
): DrawPlayer[] {
  const orderedPlayers = [...players].sort((a, b) => a.arrival_order - b.arrival_order);

  const shuffledTeamNumbers = Array.from({ length: players.length }, (_, index) => (index % numTeams) + 1)
    .sort(() => Math.random() - 0.5);

  const updatedPlayers = orderedPlayers.map((player, index) => {
    const teamNumber = shuffledTeamNumbers[index];
    const teamColor = TEAM_COLORS[teamNumber - 1];

    return {
      ...player,
      team_number: teamNumber,
      team_color: teamColor.name,
    };
  });

  return updatedPlayers;
}

export function groupPlayersByTeam(players: DrawPlayer[]): TeamAssignment[] {
  const teams: { [key: number]: DrawPlayer[] } = {};

  players.forEach(player => {
    if (player.team_number) {
      if (!teams[player.team_number]) {
        teams[player.team_number] = [];
      }
      teams[player.team_number].push(player);
    }
  });

  return Object.entries(teams)
    .map(([teamNumber, teamPlayers]) => {
      const teamColorData = TEAM_COLORS[parseInt(teamNumber) - 1];
      return {
        teamNumber: parseInt(teamNumber),
        teamColor: teamColorData.color,
        teamName: teamColorData.name,
        emoji: teamColorData.emoji,
        players: teamPlayers,
      };
    })
    .sort((a, b) => a.teamNumber - b.teamNumber);
}
