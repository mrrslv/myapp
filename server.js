require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;
const BASE_URL = process.env.BASE_URL || 'https://apiv3.apifootball.com/';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function ensureApiKey(req, res, next) {
  if (!API_KEY) return res.status(503).json({ success: false, message: 'API_KEY .env faylida sozlanmagan.' });
  next();
}

const UZBEKISTAN_TIMEZONE = 'Asia/Tashkent';

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

async function footballApi(action, params = {}) {
  const query = new URLSearchParams({ action, APIkey: API_KEY, ...params });
  const { data } = await axios.get(`${BASE_URL}?${query.toString()}`, { timeout: 15000 });
  if (!Array.isArray(data)) {
    const message = data?.message || data?.error || "API ma'lumoti topilmadi";
    const error = new Error(message);
    error.status = 404;
    throw error;
  }
  return data;
}

function apiError(res, label, error) {
  console.error(`${label}:`, error.message);
  res.status(error.status || 500).json({ success: false, message: error.message || `${label} xatosi` });
}

// all.txt bo'yicha BARCHA Ligalar va Jamoalarning to'liq bazasi
const ALL_TXT_DATA = {
  leagues: [
    { league_id: "175", category: "Germaniya (Bundesliga)", league_name: "Bundesliga", country: "Germany" },
    { league_id: "302", category: "Ispaniya (La Liga)", league_name: "La Liga", country: "Spain" },
    { league_id: "168", category: "Fransiya (Liga 1)", league_name: "Ligue 1", country: "France" },
    { league_id: "152", category: "Angliya (APL)", league_name: "Premier League", country: "England" },
    { league_id: "207", category: "Italiya (A Seriya)", league_name: "Serie A", country: "Italy" },
    { league_id: "322", category: "Turkiya (Super Lig)", league_name: "Süper Lig", country: "Turkey" },
    { league_id: "335", category: "O'zbekiston Superligasi", league_name: "Super League", country: "Uzbekistan" }
  ],
  teams_by_league: {
    // 1. Germaniya (Bundesliga)
    "175": [
      { order: 1, team_id: "3932", team_name: "Köln" },
      { order: 2, team_id: "143", team_name: "Bayer Leverkusen" },
      { order: 3, team_id: "72", team_name: "Bayern München" },
      { order: 4, team_id: "92", team_name: "Borussia Dortmund" },
      { order: 5, team_id: "77", team_name: "Borussia M'gladbach" },
      { order: 6, team_id: "3945", team_name: "Eintracht Frankfurt" },
      { order: 7, team_id: "3934", team_name: "Augsburg" },
      { order: 8, team_id: "3939", team_name: "Mainz 05" },
      { order: 9, team_id: "3912", team_name: "Hamburger SV" },
      { order: 10, team_id: "101", team_name: "RB Leipzig" },
      { order: 11, team_id: "3962", team_name: "Freiburg" },
      { order: 12, team_id: "3920", team_name: "Paderborn" },
      { order: 13, team_id: "3931", team_name: "Schalke 04" },
      { order: 14, team_id: "3937", team_name: "Elversberg" },
      { order: 15, team_id: "170", team_name: "Hoffenheim" },
      { order: 16, team_id: "3936", team_name: "Union Berlin" },
      { order: 17, team_id: "3933", team_name: "Stuttgart" },
      { order: 18, team_id: "3930", team_name: "Werder Bremen" }
    ],
    // 2. Ispaniya (La Liga)
    "302": [
      { order: 1, team_id: "7258", team_name: "Athletic Club" },
      { order: 2, team_id: "73", team_name: "Atlético de Madrid" },
      { order: 3, team_id: "7269", team_name: "Osasuna" },
      { order: 4, team_id: "7274", team_name: "Elche" },
      { order: 5, team_id: "7275", team_name: "Alavés" },
      { order: 6, team_id: "7268", team_name: "Espanyol" },
      { order: 7, team_id: "97", team_name: "Barcelona" },
      { order: 8, team_id: "7288", team_name: "Getafe" },
      { order: 9, team_id: "7259", team_name: "Levante" },
      { order: 10, team_id: "7267", team_name: "Málaga" },
      { order: 11, team_id: "7220", team_name: "Racing" },
      { order: 12, team_id: "7264", team_name: "Rayo Vallecano" },
      { order: 13, team_id: "7290", team_name: "Celta de Vigo" },
      { order: 14, team_id: "7200", team_name: "Deportivo" },
      { order: 15, team_id: "7261", team_name: "Real Betis" },
      { order: 16, team_id: "76", team_name: "Real Madrid" },
      { order: 17, team_id: "153", team_name: "Real Sociedad" },
      { order: 18, team_id: "89", team_name: "Sevilla" },
      { order: 19, team_id: "7272", team_name: "Valencia" },
      { order: 20, team_id: "162", team_name: "Villarreal" }
    ],
    // 3. Fransiya (Liga 1)
    "168": [
      { order: 1, team_id: "3797", team_name: "Auxerre" },
      { order: 2, team_id: "3827", team_name: "Angers SCO" },
      { order: 3, team_id: "3823", team_name: "Brest" },
      { order: 4, team_id: "3804", team_name: "Le Havre" },
      { order: 5, team_id: "3884", team_name: "Le Mans" },
      { order: 6, team_id: "3815", team_name: "Olympique Lyonnais" },
      { order: 7, team_id: "160", team_name: "Lille" },
      { order: 8, team_id: "3814", team_name: "Lorient" },
      { order: 9, team_id: "145", team_name: "Nice" },
      { order: 10, team_id: "83", team_name: "Olympique Marseille" },
      { order: 11, team_id: "3817", team_name: "Monaco" },
      { order: 12, team_id: "3821", team_name: "Lens" },
      { order: 13, team_id: "3796", team_name: "Paris FC" },
      { order: 14, team_id: "100", team_name: "PSG" },
      { order: 15, team_id: "3818", team_name: "Strasbourg" },
      { order: 16, team_id: "91", team_name: "Rennes" },
      { order: 17, team_id: "3794", team_name: "Toulouse" },
      { order: 18, team_id: "3792", team_name: "Troyes" }
    ],
    // 4. Angliya (APL)
    "152": [
      { order: 1, team_id: "141", team_name: "Arsenal FC" },
      { order: 2, team_id: "3088", team_name: "Aston Villa" },
      { order: 3, team_id: "3071", team_name: "AFC Bournemouth" },
      { order: 4, team_id: "3086", team_name: "Brentford" },
      { order: 5, team_id: "3079", team_name: "Brighton & Hove Albion" },
      { order: 6, team_id: "88", team_name: "Chelsea" },
      { order: 7, team_id: "3094", team_name: "Coventry City" },
      { order: 8, team_id: "3429", team_name: "Crystal Palace" },
      { order: 9, team_id: "3073", team_name: "Everton" },
      { order: 10, team_id: "3085", team_name: "Fulham" },
      { order: 11, team_id: "3119", team_name: "Hull City" },
      { order: 12, team_id: "3121", team_name: "Ipswich Town" },
      { order: 13, team_id: "3103", team_name: "Leeds United" },
      { order: 14, team_id: "84", team_name: "Liverpool" },
      { order: 15, team_id: "80", team_name: "Manchester City" },
      { order: 16, team_id: "102", team_name: "Manchester United" },
      { order: 17, team_id: "3100", team_name: "Newcastle United" },
      { order: 18, team_id: "3089", team_name: "Nottingham Forest" },
      { order: 19, team_id: "3111", team_name: "Sunderland" }
    ],
    // 5. Italiya (Serie A)
    "207": [
      { order: 1, team_id: "4973", team_name: "Atalanta" },
      { order: 2, team_id: "4995", team_name: "Bologna" },
      { order: 3, team_id: "4991", team_name: "Cagliari" },
      { order: 4, team_id: "4975", team_name: "Fiorentina" },
      { order: 5, team_id: "5013", team_name: "Genoa" },
      { order: 6, team_id: "4972", team_name: "Hellas Verona" },
      { order: 7, team_id: "96", team_name: "Inter" },
      { order: 8, team_id: "71", team_name: "Juventus" },
      { order: 9, team_id: "4988", team_name: "Lazio" },
      { order: 10, team_id: "4998", team_name: "Lecce" },
      { order: 11, team_id: "85", team_name: "Milan" },
      { order: 12, team_id: "4989", team_name: "Monza" },
      { order: 13, team_id: "4987", team_name: "Napoli" },
      { order: 14, team_id: "4992", team_name: "Parma" },
      { order: 15, team_id: "4974", team_name: "Roma" },
      { order: 16, team_id: "5002", team_name: "Torino" },
      { order: 17, team_id: "4990", team_name: "Udinese" },
      { order: 18, team_id: "5008", team_name: "Venezia" },
      { order: 19, team_id: "5003", team_name: "Empoli" },
      { order: 20, team_id: "5018", team_name: "Como" }
    ],
    // 6. Turkiya (Super Lig)
    "322": [
      { order: 1, team_id: "6880", team_name: "Adana Demirspor" },
      { order: 2, team_id: "6863", team_name: "Alanyaspor" },
      { order: 3, team_id: "6872", team_name: "Antalyaspor" },
      { order: 4, team_id: "6871", team_name: "Beşiktaş" },
      { order: 5, team_id: "6881", team_name: "Bodrumspor" },
      { order: 6, team_id: "6859", team_name: "Eyüpspor" },
      { order: 7, team_id: "155", team_name: "Fenerbahçe" },
      { order: 8, team_id: "148", team_name: "Galatasaray" },
      { order: 9, team_id: "6865", team_name: "Gaziantep FK" },
      { order: 10, team_id: "6867", team_name: "Göztepe" },
      { order: 11, team_id: "6878", team_name: "Hatayspor" },
      { order: 12, team_id: "6885", team_name: "İstanbul Başakşehir" },
      { order: 13, team_id: "6868", team_name: "Kasimpasa" },
      { order: 14, team_id: "6874", team_name: "Kayserispor" },
      { order: 15, team_id: "6875", team_name: "Konyaspor" },
      { order: 16, team_id: "6883", team_name: "Rizespor" },
      { order: 17, team_id: "6882", team_name: "Samsunspor" },
      { order: 18, team_id: "6861", team_name: "Sivasspor" },
      { order: 19, team_id: "154", team_name: "Trabzonspor" }
    ],
    // 7. O'zbekiston (Super League)
    "335": [
      { order: 1, team_id: "7048", team_name: "AGMK" },
      { order: 2, team_id: "7049", team_name: "Andijan" },
      { order: 3, team_id: "7050", team_name: "Bunyodkor" },
      { order: 4, team_id: "7051", team_name: "Dinamo Samarqand" },
      { order: 5, team_id: "7052", team_name: "Lokomotiv Tashkent" },
      { order: 6, team_id: "7053", team_name: "Metallurg Bekabad" },
      { order: 7, team_id: "7054", team_name: "Nasaf" },
      { order: 8, team_id: "7055", team_name: "Navbahor" },
      { order: 9, team_id: "7056", team_name: "Neftchi" },
      { order: 10, team_id: "7057", team_name: "Olympic" },
      { order: 11, team_id: "7058", team_name: "Pakhtakor" },
      { order: 12, team_id: "7059", team_name: "Qizilqum" },
      { order: 13, team_id: "7060", team_name: "Sogdiana" },
      { order: 14, team_id: "7061", team_name: "Surkhon" }
    ]
  }
};

// 1. Barcha Ligalar ro'yxatini qaytarish
app.get('/api/leagues', (req, res) => {
  res.json({ success: true, data: ALL_TXT_DATA.leagues });
});

// 2. Muayyan liganing barcha jamoalarini all.txt tartibida qaytarish
app.get('/api/leagues/:leagueId/teams', (req, res) => {
  const { leagueId } = req.params;
  const teams = ALL_TXT_DATA.teams_by_league[leagueId] || [];
  res.json({ success: true, league_id: leagueId, data: teams });
});

// 3. Turnir jadvali (Standings) API - Tuzatilgan variant
app.get('/api/standings/:leagueId', ensureApiKey, async (req, res) => {
  const { leagueId } = req.params;
  try {
    const url = `${BASE_URL}?action=get_standings&league_id=${leagueId}&APIkey=${API_KEY}`;
    const response = await axios.get(url, { timeout: 10000 });

    // Agar API'dan "Standing not found!" yoki xatolik kelsa
    if (!Array.isArray(response.data)) {
      return res.status(404).json({
        success: false,
        message: response.data?.message || response.data?.error || "Jadval topilmadi",
        data: []
      });
    }

    res.json({ success: true, data: response.data });
  } catch (error) {
    console.error("Standings fetch error:", error.message);
    res.status(500).json({ success: false, message: "Error fetching standings", error: error.message });
  }
});

// 4. Bo'lajak o'yinlar (Upcoming Fixtures) API
app.get('/api/fixtures', ensureApiKey, async (req, res) => {
  const { league_id, team_id, days = 30 } = req.query;
  const safeDays = Math.min(Math.max(Number.parseInt(days, 10) || 30, 1), 90);

  const today = new Date();
  const startDate = today.toISOString().split('T')[0];
  
  const endDateObj = new Date();
  endDateObj.setDate(today.getDate() + safeDays);
  const endDate = endDateObj.toISOString().split('T')[0];

  let url = `${BASE_URL}?action=get_events&from=${startDate}&to=${endDate}&timezone=${UZBEKISTAN_TIMEZONE}&APIkey=${API_KEY}`;
  if (league_id) url += `&league_id=${league_id}`;
  if (team_id) url += `&team_id=${team_id}`;

  try {
    const response = await axios.get(url, { timeout: 10000 });
    if (!Array.isArray(response.data)) {
      return res.status(404).json({ success: false, message: response.data?.message || response.data?.error || "O'yinlar topilmadi", data: [] });
    }
    res.json({ success: true, data: response.data });
  } catch (error) {
    console.error("Fixtures fetch error:", error.message);
    res.status(500).json({ success: false, message: "Error fetching fixtures", error: error.message });
  }
});

// Serverni ishga tushirish
app.listen(PORT, () => {
  console.log(`🚀 Server http://localhost:${PORT} manzilida muvaffaqiyatli ishga tushdi`);
});

// Jamoa, futbolchi va o'yin sahifalari uchun real API proxy endpointlari
app.get('/api/teams/:teamId', ensureApiKey, async (req, res) => {
  try {
    const data = await footballApi('get_teams', { team_id: req.params.teamId });
    res.json({ success: true, data: data[0] || null });
  } catch (error) { apiError(res, 'Team fetch error', error); }
});

app.get('/api/teams/:teamId/events', ensureApiKey, async (req, res) => {
  try {
    const data = await footballApi('get_events', {
      from: dateOffset(-365), to: dateOffset(365), team_id: req.params.teamId, timezone: UZBEKISTAN_TIMEZONE
    });
    res.json({ success: true, data });
  } catch (error) { apiError(res, 'Team events fetch error', error); }
});

app.get('/api/players', ensureApiKey, async (req, res) => {
  const name = String(req.query.name || '').trim();
  const id = String(req.query.id || '').trim();
  if (!id && name.length < 2) return res.status(400).json({ success: false, message: 'Qidiruv uchun kamida 2 ta belgi yozing.' });
  try {
    const data = await footballApi('get_players', id ? { player_id: id } : { player_name: name });
    res.json({ success: true, data });
  } catch (error) { apiError(res, 'Player search error', error); }
});

app.get('/api/player-search', ensureApiKey, async (req, res) => {
  const name = String(req.query.name || '').trim();
  const leagueId = String(req.query.league_id || '').trim();
  if (name.length < 2) return res.status(400).json({ success: false, message: 'Qidiruv uchun kamida 2 ta belgi yozing.' });
  try {
    try {
      const direct = await footballApi('get_players', { player_name: name });
      if (direct.length) return res.json({ success: true, data: direct });
    } catch (_) { /* Some subscription plans do not support name search; roster fallback follows. */ }
    if (!leagueId) return res.json({ success: true, data: [] });
    const teams = await footballApi('get_teams', { league_id: leagueId });
    const needle = name.toLocaleLowerCase();
    const players = teams.flatMap(team => (team.players || []).map(player => ({ ...player, team_name: team.team_name, team_key: team.team_key })))
      .filter(player => String(player.player_name || '').toLocaleLowerCase().includes(needle))
      .slice(0, 12);
    res.json({ success: true, data: players });
  } catch (error) { apiError(res, 'Player search error', error); }
});

app.get('/api/matches/:matchId', ensureApiKey, async (req, res) => {
  try {
    const data = await footballApi('get_events', {
      match_id: req.params.matchId, from: dateOffset(-365), to: dateOffset(365), timezone: UZBEKISTAN_TIMEZONE, withPlayerStats: '1'
    });
    res.json({ success: true, data: data[0] || null });
  } catch (error) { apiError(res, 'Match fetch error', error); }
});

app.get('/api/matches/:matchId/statistics', ensureApiKey, async (req, res) => {
  try {
    const data = await footballApi('get_statistics', { match_id: req.params.matchId });
    res.json({ success: true, data });
  } catch (error) { apiError(res, 'Match statistics fetch error', error); }
});

app.get('/api/topscorers/:leagueId', ensureApiKey, async (req, res) => {
  try {
    const data = await footballApi('get_topscorers', { league_id: req.params.leagueId });
    res.json({ success: true, data });
  } catch (error) { apiError(res, 'Topscorers fetch error', error); }
});
