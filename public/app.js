/* Real API interface layer. This file intentionally replaces the old demo data UI. */
const RealApp = (() => {
  const state = { leagueId: '152', leagues: [], standings: [], fixtures: [], scorers: [], loading: false };
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]);
  const api = async (path) => {
    const response = await fetch(`/api${path}`);
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.success) throw new Error(payload.message || "Ma'lumot yuklanmadi.");
    return payload.data;
  };
  const fixtureId = (m) => String(m.match_id || m.event_key || '');
  const finished = (m) => String(m.match_status || '').toLowerCase() === 'finished' || m.match_live === '0' && m.match_hometeam_score !== '';
  const teamRank = (id) => state.standings.find(x => String(x.team_id) === String(id))?.overall_league_position || '—';
  const eventTitle = (m) => `${esc(m.match_hometeam_name)} ${m.match_hometeam_score === '' ? '—' : esc(m.match_hometeam_score)} : ${m.match_awayteam_score === '' ? '—' : esc(m.match_awayteam_score)} ${esc(m.match_awayteam_name)}`;
  const notice = (message) => `<div class="league-banner"><span class="season">${esc(message)}</span></div>`;

  function setTicker() {
    const track = $('tickerTrack');
    const items = state.fixtures.slice(0, 12);
    if (!items.length) { track.innerHTML = '<span class="ticker-item">Yaqin o‘yinlar topilmadi.</span>'; return; }
    const html = items.map(m => `<span class="ticker-item" onclick="openMatchDetails('${fixtureId(m)}')"><b>${esc(m.match_hometeam_name)}</b><span class="ticker-score">${m.match_hometeam_score || '-'} : ${m.match_awayteam_score || '-'}</span><b>${esc(m.match_awayteam_name)}</b><span>(${esc(m.match_date)} ${esc(m.match_time)} UZT)</span></span>`).join('');
    track.innerHTML = html + html;
    requestAnimationFrame(() => {
      const distance = track.scrollWidth / 2;
      track.style.animationDuration = `${Math.max(12, distance / 52)}s`; // fixed 52 pixels/second for every league
    });
  }

  function setLeagues() {
    $('leagueScroll').innerHTML = state.leagues.map(l => `<button class="league-chip ${l.id === state.leagueId ? 'active' : ''}" onclick="changeLeague('${l.id}')"><span>${esc(l.name)}</span></button>`).join('');
  }

  function renderTable() {
    const root = $('view-table');
    if (!state.standings.length) { root.innerHTML = notice('Bu liga uchun turnir jadvali API tomonidan hozir berilmagan.'); return; }
    root.innerHTML = `<div class="league-banner"><h2>${esc(state.leagues.find(l => l.id === state.leagueId)?.name)}</h2><span class="season">Real API jadvali</span></div><div class="table-wrap"><table class="standings"><thead><tr><th>#</th><th>Jamoa</th><th>O'</th><th>G'</th><th>D</th><th>M</th><th>O</th></tr></thead><tbody>${state.standings.map(t => `<tr><td><b>${esc(t.overall_league_position)}</b></td><td><button class="team-cell" onclick="openTeamProfile('${esc(t.team_id)}')"><img src="${esc(t.team_badge)}" width="22" height="22" onerror="this.style.display='none'"><span>${esc(t.team_name)}</span></button></td><td>${esc(t.overall_league_payed)}</td><td>${esc(t.overall_league_W)}</td><td>${esc(t.overall_league_D)}</td><td>${esc(t.overall_league_L)}</td><td class="pts-cell">${esc(t.overall_league_PTS)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  function renderFixtures() {
    $('view-fixtures').innerHTML = `<div class="league-banner"><h2>O‘yinlar</h2><span class="season">Sana va vaqt: O‘zbekiston vaqti (UZT)</span></div>${state.fixtures.length ? state.fixtures.map(m => `<button class="match-card" onclick="openMatchDetails('${fixtureId(m)}')"><div class="match-time"><b>${esc(m.match_date)} · ${esc(m.match_time)} UZT</b><span>${esc(m.league_name)}${m.match_round ? ` · ${esc(m.match_round)}-tur` : ''}</span></div><div class="match-teams"><div class="match-team-row"><span class="name">${esc(m.match_hometeam_name)}</span><span class="score">${m.match_hometeam_score || '-'}</span></div><div class="match-team-row"><span class="name">${esc(m.match_awayteam_name)}</span><span class="score">${m.match_awayteam_score || '-'}</span></div></div></button>`).join('') : notice('O‘yinlar topilmadi.')}`;
  }

  async function renderStats() {
    const root = $('view-stats');
    root.innerHTML = notice('Liga statistikasi yuklanmoqda...');
    try {
      const scorerData = await api(`/topscorers/${state.leagueId}`);
      state.scorers = scorerData.some(p => p.stage_name === 'Current') ? scorerData.filter(p => p.stage_name === 'Current') : scorerData;
      const leader = state.standings[0];
      const totalGoals = state.standings.reduce((n, x) => n + Number(x.overall_league_GF || 0), 0);
      const games = state.standings.reduce((n, x) => n + Number(x.overall_league_payed || 0), 0) / 2;
      root.innerHTML = `<div class="league-banner"><h2>${esc(state.leagues.find(l => l.id === state.leagueId)?.name)} statistikasi</h2></div><div class="table-wrap" style="padding:16px;"><div class="stat-row"><b>Lider</b><span>${esc(leader?.team_name || '—')} (${esc(leader?.overall_league_PTS || '0')} ochko)</span></div><div class="stat-row"><b>O‘rtacha gol</b><span>${games ? (totalGoals / games).toFixed(2) : '—'} / o‘yin</span></div><h3 style="margin:18px 0 8px; font-size:15px;">Eng ko‘p gol urganlar</h3>${state.scorers.slice(0, 10).map(p => `<button class="search-item" onclick="openPlayerProfile('${esc(p.player_key)}','${esc(p.player_name)}')"><span>${esc(p.player_place)}. ${esc(p.player_name)} <small>(${esc(p.team_name)})</small></span><b>${esc(p.goals || 0)} gol</b></button>`).join('')}</div>`;
    } catch (e) { root.innerHTML = notice(e.message); }
  }

  function renderActive() {
    renderTable(); renderFixtures();
    if (document.querySelector('.tab-btn.active')?.dataset.tab === 'stats') renderStats();
  }

  async function loadLeague(id) {
    state.leagueId = id;
    setLeagues();
    $('view-table').innerHTML = notice('Ma‘lumotlar yuklanmoqda...');
    const [standings, fixtures] = await Promise.allSettled([api(`/standings/${id}`), api(`/fixtures?league_id=${id}&days=90`)]);
    state.standings = standings.status === 'fulfilled' ? standings.value : [];
    state.fixtures = fixtures.status === 'fulfilled' ? fixtures.value : [];
    setTicker(); renderActive();
  }

  async function showTeam(id) {
    const overlay = $('mcOverlay'), content = $('mcContent');
    overlay.classList.add('open'); content.innerHTML = notice('Jamoa ma‘lumotlari yuklanmoqda...');
    try {
      const [team, events] = await Promise.all([api(`/teams/${id}`), api(`/teams/${id}/events`)]);
      const badge = team?.team_badge || '';
      const now = new Date();
      const orderedEvents = [...events].sort((a, b) => {
        const aDate = new Date(`${a.match_date}T${a.match_time || '00:00'}+05:00`);
        const bDate = new Date(`${b.match_date}T${b.match_time || '00:00'}+05:00`);
        const aLive = String(a.match_live) === '1', bLive = String(b.match_live) === '1';
        if (aLive !== bLive) return aLive ? -1 : 1;
        const aUpcoming = aDate >= now, bUpcoming = bDate >= now;
        if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
        return aUpcoming ? aDate - bDate : bDate - aDate;
      });
      content.innerHTML = `<div class="mc-header"><div class="mc-teams"><div class="mc-team"><img src="${esc(badge)}" alt=""><div class="mc-team-name">${esc(team?.team_name)}</div></div></div><div class="mc-league-title">${esc(team?.team_country || '')}${team?.venue?.venue_name ? ` · ${esc(team.venue.venue_name)}` : ''}</div></div><div class="timeline-list">${orderedEvents.length ? orderedEvents.map(m => `<button class="timeline-item" onclick="openMatchDetails('${fixtureId(m)}')"><div class="timeline-time">${esc(m.match_date)} ${esc(m.match_time)} UZT</div><div class="timeline-event"><b>${esc(m.league_name)}</b> · ${eventTitle(m)}</div></button>`).join('') : '<div class="timeline-item">O‘yinlar topilmadi.</div>'}</div>`;
    } catch (e) { content.innerHTML = notice(e.message); }
  }

  async function showMatch(id) {
    const overlay = $('mcOverlay'), content = $('mcContent');
    overlay.classList.add('open'); content.innerHTML = notice('O‘yin ma‘lumotlari yuklanmoqda...');
    const fallback = state.fixtures.find(x => fixtureId(x) === String(id));
    try {
      const match = (await api(`/matches/${id}`)) || fallback;
      if (!match) throw new Error('O‘yin topilmadi.');
      const homeRank = teamRank(match.match_hometeam_id), awayRank = teamRank(match.match_awayteam_id);
      const stadium = match.match_stadium ? `<div class="timeline-item">Stadion: <b>${esc(match.match_stadium)}</b></div>` : '';
      const isFinished = finished(match);
      const goals = (match.goalscorer || []).map(g => `<div class="timeline-item"><div class="timeline-time">${esc(g.time)}'</div><div class="timeline-event">⚽ ${esc(g.home_scorer || g.away_scorer)}${g.home_assist || g.away_assist ? ` <small>(assist: ${esc(g.home_assist || g.away_assist)})</small>` : ''}</div></div>`).join('');
      const cards = (match.cards || []).map(c => `<div class="timeline-item"><div class="timeline-time">${esc(c.time)}'</div><div class="timeline-event">${esc(c.card)} · ${esc(c.home_fault || c.away_fault)}</div></div>`).join('');
      const stats = (match.statistics || []).map(s => `<div class="stat-row"><span>${esc(s.home)}</span><b>${esc(s.type)}</b><span>${esc(s.away)}</span></div>`).join('');
      content.innerHTML = `<div class="mc-header"><div class="mc-league-title">${esc(match.league_name)}${match.match_round ? ` · ${esc(match.match_round)}-tur` : ''}</div><div class="mc-teams"><div class="mc-team"><img src="${esc(match.team_home_badge)}" alt=""><div class="mc-team-name">${esc(match.match_hometeam_name)}</div></div><div><div class="mc-score"><span>${match.match_hometeam_score || '-'}</span><span>:</span><span>${match.match_awayteam_score || '-'}</span></div><div class="mc-status">${esc(match.match_date)} · ${esc(match.match_time)} UZT</div></div><div class="mc-team"><img src="${esc(match.team_away_badge)}" alt=""><div class="mc-team-name">${esc(match.match_awayteam_name)}</div></div></div></div>${stadium}${!isFinished ? `<div class="timeline-list"><div class="timeline-item">Turnir jadvalidagi o‘rinlar: <b>${homeRank}</b> — <b>${awayRank}</b></div></div>` : `<div class="mc-subtabs"><button class="mc-subtab active">Voqealar</button><button class="mc-subtab">Statistika</button></div><div class="timeline-list">${goals || '<div class="timeline-item">Gollar API tomonidan berilmagan.</div>'}${cards}</div>${stats ? `<div class="stats-list">${stats}</div>` : ''}`}`;
    } catch (e) {
      if (fallback) { content.innerHTML = `<div class="mc-header"><div class="mc-league-title">${esc(fallback.league_name)}</div><div class="mc-score">${eventTitle(fallback)}</div>${fallback.match_stadium ? `<div>${esc(fallback.match_stadium)}</div>` : ''}</div>`; }
      else content.innerHTML = notice(e.message);
    }
  }

  async function showPlayer(id, name) {
    const content = $('mcContent'); $('mcOverlay').classList.add('open'); content.innerHTML = notice('Futbolchi ma‘lumotlari yuklanmoqda...');
    try {
      const players = await api(`/players?id=${encodeURIComponent(id)}`);
      const p = players[0]; if (!p) throw new Error('Futbolchi topilmadi.');
      content.innerHTML = `<div class="mc-header"><img src="${esc(p.player_image)}" style="width:96px;height:96px;border-radius:50%;object-fit:cover" onerror="this.style.display='none'"><h2>${esc(p.player_name)}</h2><div class="mc-league-title">${esc(p.team_name)} · ${esc(p.player_type)}</div></div><div class="stats-list"><div class="stat-row"><b>Yosh</b><span>${esc(p.player_age || '—')}</span></div><div class="stat-row"><b>O‘yin</b><span>${esc(p.player_match_played || 0)}</span></div><div class="stat-row"><b>Gol / assist</b><span>${esc(p.player_goals || 0)} / ${esc(p.player_assists || 0)}</span></div><div class="stat-row"><b>Reyting</b><span>${esc(p.player_rating || '—')}</span></div><div class="stat-row"><b>Sariq / qizil</b><span>${esc(p.player_yellow_cards || 0)} / ${esc(p.player_red_cards || 0)}</span></div></div>`;
    } catch (e) { content.innerHTML = notice(e.message); }
  }

  function setupSearch() {
    const old = $('searchInput'), replacement = old.cloneNode(true); old.replaceWith(replacement);
    let timer;
    replacement.addEventListener('input', () => { clearTimeout(timer); const q = replacement.value.trim(); if (q.length < 2) return $('searchDropdown').classList.remove('active'); timer = setTimeout(async () => { try { const players = await api(`/player-search?name=${encodeURIComponent(q)}&league_id=${encodeURIComponent(state.leagueId)}`); $('searchDropdown').innerHTML = players.slice(0,8).map(p => `<button class="search-item" onclick="openPlayerProfile('${esc(p.player_key)}','${esc(p.player_name)}')"><img src="${esc(p.player_image)}" width="26" height="26" onerror="this.style.display='none'"><span>${esc(p.player_name)} <small>${esc(p.team_name)}</small></span></button>`).join('') || notice('Natija topilmadi.'); $('searchDropdown').classList.add('active'); } catch(e) { $('searchDropdown').innerHTML = notice(e.message); $('searchDropdown').classList.add('active'); } }, 350); });
  }

  async function start() {
    const data = await api('/leagues');
    state.leagues = data.map(l => ({ id: String(l.league_id), name: l.league_name }));
    setupSearch(); setLeagues(); await loadLeague(state.leagueId);
    document.querySelectorAll('.tab-btn').forEach(b => b.addEventListener('click', () => { if (b.dataset.tab === 'stats') renderStats(); }));
  }
  return { start, loadLeague, showTeam, showMatch, showPlayer, renderActive };
})();

window.changeLeague = (id) => RealApp.loadLeague(id);
window.openTeamProfile = (id) => RealApp.showTeam(id);
window.openMatchDetails = (id) => RealApp.showMatch(id);
window.openPlayerProfile = (id, name) => RealApp.showPlayer(id, name);
window.renderCurrentView = () => RealApp.renderActive();
document.addEventListener('DOMContentLoaded', () => RealApp.start().catch(error => { document.getElementById('view-table').innerHTML = `<div class="league-banner"><h2>Xatolik</h2><span class="season">${error.message}</span></div>`; }));
