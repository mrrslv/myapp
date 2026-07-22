const API_BASE = '/api';

async function request(path) {
  const response = await fetch(`${API_BASE}${path}`);
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.success) {
    throw new Error(result.message || "API ma'lumotini yuklab bo'lmadi.");
  }
  return result.data;
}

window.FootballApi = {
  leagues: () => request('/leagues'),
  teams: (leagueId) => request(`/leagues/${encodeURIComponent(leagueId)}/teams`),
  standings: (leagueId) => request(`/standings/${encodeURIComponent(leagueId)}`),
  fixtures: (leagueId, days = 30) => request(`/fixtures?league_id=${encodeURIComponent(leagueId)}&days=${encodeURIComponent(days)}`)
};
