// ── State ──────────────────────────────────────────────────────────────────
const KEY = { alunos: 'rp_alunos', videos: 'rp_videos', treinos: 'rp_treinos' };

function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
}
function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

let alunos  = load(KEY.alunos);
let videos  = load(KEY.videos);
let treinos = load(KEY.treinos);

// Seed demo data on first load
if (!alunos.length) seedData();

function seedData() {
  alunos = [
    { id: 1, nome: 'Ana Souza',       categoria: 'Avançado',     melhorTempo: '22:14', totalKm: 340 },
    { id: 2, nome: 'Carlos Lima',     categoria: 'Elite',        melhorTempo: '19:48', totalKm: 512 },
    { id: 3, nome: 'Beatriz Melo',    categoria: 'Intermediário', melhorTempo: '27:05', totalKm: 195 },
    { id: 4, nome: 'Diego Rocha',     categoria: 'Iniciante',    melhorTempo: '33:20', totalKm: 88  },
    { id: 5, nome: 'Fernanda Costa',  categoria: 'Avançado',     melhorTempo: '24:37', totalKm: 278 },
    { id: 6, nome: 'Gustavo Alves',   categoria: 'Elite',        melhorTempo: '20:11', totalKm: 490 },
  ];

  videos = [
    { id: 1, titulo: 'Técnica de passada — como melhorar sua eficiência', categoria: 'Técnica',    youtubeId: 'dQw4w9WgXcQ', duracao: '12:34', descricao: 'Aprenda os fundamentos de uma boa passada de corrida.' },
    { id: 2, titulo: 'Treino intervalado para iniciantes',                categoria: 'Treino',     youtubeId: 'dQw4w9WgXcQ', duracao: '18:02', descricao: 'Série de tiros curtos com recuperação ativa.' },
    { id: 3, titulo: 'Alimentação pré e pós corrida',                    categoria: 'Nutrição',   youtubeId: 'dQw4w9WgXcQ', duracao: '09:15', descricao: 'O que comer antes e depois dos treinos.' },
    { id: 4, titulo: 'Recuperação muscular e prevenção de lesões',        categoria: 'Recuperação', youtubeId: 'dQw4w9WgXcQ', duracao: '14:50', descricao: 'Técnicas de recuperação para correr mais e melhor.' },
  ];

  const hoje = new Date();
  treinos = [];
  const tipos = ['Rodagem', 'Intervalado', 'Longão', 'Fartlek', 'Progressivo'];
  alunos.forEach(a => {
    for (let i = 0; i < 6; i++) {
      const d = new Date(hoje);
      d.setDate(d.getDate() - Math.floor(Math.random() * 90));
      const dist = +(4 + Math.random() * 16).toFixed(1);
      const secs = Math.floor(dist * (240 + Math.random() * 100));
      treinos.push({
        id: Date.now() + Math.random(),
        alunoId: a.id,
        data: d.toISOString().slice(0, 10),
        tipo: tipos[Math.floor(Math.random() * tipos.length)],
        distancia: dist,
        tempo: formatSecs(secs),
        pace: calcPace(dist, secs),
      });
    }
  });
  treinos.sort((a, b) => b.data.localeCompare(a.data));

  save(KEY.alunos, alunos);
  save(KEY.videos, videos);
  save(KEY.treinos, treinos);
}

// ── Helpers ────────────────────────────────────────────────────────────────
function formatSecs(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (h > 0) return `${h}h${pad(m)}m`;
  return `${pad(m)}:${pad(sec)}`;
}
function pad(n) { return String(n).padStart(2, '0'); }
function calcPace(km, secs) {
  const paceS = secs / km;
  return `${pad(Math.floor(paceS / 60))}:${pad(Math.floor(paceS % 60))}/km`;
}
function nextId(arr) { return arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1; }
function alunoNome(id) {
  const a = alunos.find(x => x.id === Number(id));
  return a ? a.nome : '—';
}
function timeToSecs(t) {
  const p = t.split(':');
  if (p.length === 2) return +p[0] * 60 + +p[1];
  if (p.length === 3) return +p[0] * 3600 + +p[1] * 60 + +p[2];
  return Infinity;
}

// ── Navigation ─────────────────────────────────────────────────────────────
const sectionTitles = { dashboard: 'Dashboard', rankings: 'Rankings', videos: 'Videoaulas', treinos: 'Monitoramento de Treinos' };
let currentSection = 'dashboard';

function showSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('section-' + id).classList.add('active');
  document.querySelectorAll('.nav-item')[['dashboard','rankings','videos','treinos'].indexOf(id)]?.classList.add('active');
  document.getElementById('pageTitle').textContent = sectionTitles[id] || id;
  currentSection = id;
  if (id === 'rankings') renderRankings();
  if (id === 'videos')   renderVideos();
  if (id === 'treinos')  { populateTreinoFilters(); renderTreinos(); renderChart(); }
  if (id === 'dashboard') renderDashboard();
  closeSidebarOnMobile();
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}
function closeSidebarOnMobile() {
  if (window.innerWidth <= 768) document.getElementById('sidebar').classList.remove('open');
}

// ── Dashboard ──────────────────────────────────────────────────────────────
function renderDashboard() {
  document.getElementById('stat-alunos').textContent = alunos.length;
  document.getElementById('stat-videos').textContent = videos.length;
  document.getElementById('stat-treinos').textContent = treinos.length;

  const best = alunos.slice().sort((a, b) => timeToSecs(a.melhorTempo) - timeToSecs(b.melhorTempo))[0];
  document.getElementById('stat-melhor').textContent = best ? best.melhorTempo : '—';

  const top5 = alunos.slice().sort((a, b) => timeToSecs(a.melhorTempo) - timeToSecs(b.melhorTempo)).slice(0, 5);
  const t5el = document.getElementById('dash-top5');
  if (!top5.length) { t5el.innerHTML = '<div class="empty-state"><p>Nenhum aluno cadastrado</p></div>'; return; }
  t5el.innerHTML = `<table class="table">
    <thead><tr><th>#</th><th>Aluno</th><th>Tempo 5km</th></tr></thead>
    <tbody>
    ${top5.map((a, i) => `<tr>
      <td><span class="rank-badge rank-${i < 3 ? i + 1 : 'n'}">${i + 1}</span></td>
      <td>${a.nome}</td>
      <td><strong>${a.melhorTempo}</strong></td>
    </tr>`).join('')}
    </tbody></table>`;

  const recent = videos.slice(-3).reverse();
  const vel = document.getElementById('dash-videos');
  if (!recent.length) { vel.innerHTML = '<div class="empty-state"><p>Nenhuma videoaula</p></div>'; return; }
  vel.innerHTML = recent.map(v => `
    <div style="display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid rgba(0,0,0,0.07);">
      <div style="width:40px;height:40px;border-radius:8px;background:#E1F5EE;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
        <div style="border-left:10px solid #1D9E75;border-top:6px solid transparent;border-bottom:6px solid transparent;margin-left:3px;"></div>
      </div>
      <div>
        <div style="font-size:13px;font-weight:600;">${v.titulo}</div>
        <div style="font-size:12px;color:#6b6b6b;">${v.categoria} · ${v.duracao}</div>
      </div>
    </div>`).join('');
}

// ── Rankings ───────────────────────────────────────────────────────────────
let rankSort = 'tempo';
function renderRankings(search = '', sort = rankSort) {
  rankSort = sort;
  let data = alunos.slice();
  if (search) data = data.filter(a => a.nome.toLowerCase().includes(search.toLowerCase()));
  if (sort === 'tempo') data.sort((a, b) => timeToSecs(a.melhorTempo) - timeToSecs(b.melhorTempo));
  if (sort === 'nome') data.sort((a, b) => a.nome.localeCompare(b.nome));
  if (sort === 'distancia') data.sort((a, b) => b.totalKm - a.totalKm);

  const tbody = document.getElementById('rankings-body');
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">🏃</div><p>Nenhum aluno encontrado</p></div></td></tr>`;
    return;
  }
  tbody.innerHTML = data.map((a, i) => `
    <tr>
      <td><span class="rank-badge rank-${i < 3 ? i + 1 : 'n'}">${i + 1}</span></td>
      <td><strong>${a.nome}</strong></td>
      <td><span class="category-tag cat-${a.categoria}">${a.categoria}</span></td>
      <td><strong>${a.melhorTempo}</strong></td>
      <td>${a.totalKm} km</td>
      <td>
        <button class="btn-icon" onclick="editAluno(${a.id})" title="Editar">✏️</button>
        <button class="btn-icon btn-del" onclick="deleteAluno(${a.id})" title="Excluir">🗑️</button>
      </td>
    </tr>`).join('');
}

function editAluno(id) {
  const a = alunos.find(x => x.id === id);
  openModal('editAluno', a);
}
function deleteAluno(id) {
  if (!confirm('Excluir este aluno?')) return;
  alunos = alunos.filter(x => x.id !== id);
  treinos = treinos.filter(x => x.alunoId !== id);
  save(KEY.alunos, alunos);
  save(KEY.treinos, treinos);
  renderRankings();
}

// ── Videos ─────────────────────────────────────────────────────────────────
let videoFilterCat = '';
function renderVideos(search = '', cat = videoFilterCat) {
  videoFilterCat = cat;
  let data = videos.slice();
  if (search) data = data.filter(v => v.titulo.toLowerCase().includes(search.toLowerCase()));
  if (cat) data = data.filter(v => v.categoria === cat);

  const grid = document.getElementById('videos-grid');
  if (!data.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">🎬</div><p>Nenhuma videoaula encontrada</p></div>`;
    return;
  }
  grid.innerHTML = data.map(v => `
    <div class="video-card" onclick="playVideo('${v.youtubeId}', '${escHtml(v.titulo)}')">
      <div class="video-thumb">
        <img src="https://img.youtube.com/vi/${v.youtubeId}/mqdefault.jpg" alt="${escHtml(v.titulo)}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none'" />
        <div class="play-overlay"><div class="play-icon"></div></div>
      </div>
      <div class="video-info">
        <div class="video-title">${v.titulo}</div>
        <div class="video-meta">
          <span class="video-tag">${v.categoria}</span>
          <span>${v.duracao}</span>
          <button class="video-delete" onclick="event.stopPropagation();deleteVideo(${v.id})" title="Excluir">🗑️</button>
        </div>
      </div>
    </div>`).join('');
}

function escHtml(s) { return s.replace(/'/g, "&#39;").replace(/"/g, '&quot;'); }

function playVideo(ytId, title) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = `
    <div style="position:relative;padding-bottom:56.25%;height:0;">
      <iframe src="https://www.youtube.com/embed/${ytId}?autoplay=1" 
        style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;border-radius:8px;"
        allow="autoplay; encrypted-media" allowfullscreen></iframe>
    </div>`;
  document.getElementById('modalOverlay').classList.add('open');
}

function deleteVideo(id) {
  if (!confirm('Excluir esta videoaula?')) return;
  videos = videos.filter(v => v.id !== id);
  save(KEY.videos, videos);
  renderVideos();
}

// ── Treinos ────────────────────────────────────────────────────────────────
function populateTreinoFilters() {
  const sel = document.querySelector('#section-treinos .filter-select');
  sel.innerHTML = '<option value="">Todos os alunos</option>' +
    alunos.map(a => `<option value="${a.id}">${a.nome}</option>`).join('');

  const months = [...new Set(treinos.map(t => t.data.slice(0, 7)))].sort().reverse();
  const mSel = document.getElementById('treino-month');
  mSel.innerHTML = '<option value="">Todos os meses</option>' +
    months.map(m => { const [y, mo] = m.split('-'); return `<option value="${m}">${new Date(+y, +mo - 1).toLocaleString('pt-BR', {month:'long', year:'numeric'})}</option>`; }).join('');
}

let treinoAluno = '';
let treinoMonth = '';
function renderTreinos(alunoId = treinoAluno, month = treinoMonth) {
  treinoAluno = alunoId;
  treinoMonth = month;
  let data = treinos.slice().sort((a, b) => b.data.localeCompare(a.data));
  if (alunoId) data = data.filter(t => t.alunoId === Number(alunoId));
  if (month) data = data.filter(t => t.data.startsWith(month));

  const tbody = document.getElementById('treinos-body');
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📋</div><p>Nenhum treino registrado</p></div></td></tr>`;
    return;
  }
  tbody.innerHTML = data.map(t => `
    <tr>
      <td>${formatDate(t.data)}</td>
      <td>${alunoNome(t.alunoId)}</td>
      <td>${t.tipo}</td>
      <td>${t.distancia} km</td>
      <td>${t.tempo}</td>
      <td><span class="pace-chip">${t.pace}</span></td>
      <td>
        <button class="btn-icon btn-del" onclick="deleteTreino('${t.id}')" title="Excluir">🗑️</button>
      </td>
    </tr>`).join('');
}

function formatDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function deleteTreino(id) {
  if (!confirm('Excluir este treino?')) return;
  treinos = treinos.filter(t => String(t.id) !== String(id));
  save(KEY.treinos, treinos);
  renderTreinos();
  renderChart();
}

// ── Chart (canvas, sem dependência externa) ────────────────────────────────
function renderChart() {
  const canvas = document.getElementById('chart-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.offsetWidth || 600;
  canvas.height = 180;

  // Agrupa km por mês
  const monthMap = {};
  treinos.forEach(t => {
    const m = t.data.slice(0, 7);
    monthMap[m] = (monthMap[m] || 0) + t.distancia;
  });
  const labels = Object.keys(monthMap).sort().slice(-6);
  const values = labels.map(l => +monthMap[l].toFixed(1));

  if (!labels.length) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }

  const W = canvas.width, H = canvas.height;
  const pad = { t: 20, r: 20, b: 40, l: 50 };
  const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b;
  const max = Math.max(...values) * 1.15 || 10;

  ctx.clearRect(0, 0, W, H);
  ctx.font = '11px -apple-system, sans-serif';
  ctx.fillStyle = '#888';

  // Y axis lines
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + cH - (i / 4) * cH;
    ctx.strokeStyle = 'rgba(0,0,0,0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + cW, y); ctx.stroke();
    ctx.fillText(Math.round((i / 4) * max), 4, y + 4);
  }

  // Bars
  const barW = Math.min(cW / labels.length * 0.5, 48);
  const step = cW / labels.length;
  labels.forEach((l, i) => {
    const x = pad.l + i * step + step / 2 - barW / 2;
    const bH = (values[i] / max) * cH;
    const y = pad.t + cH - bH;

    // Bar
    ctx.fillStyle = '#1D9E75';
    roundRect(ctx, x, y, barW, bH, 4);
    ctx.fill();

    // Value label
    ctx.fillStyle = '#1D9E75';
    ctx.font = '10px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    if (bH > 18) ctx.fillText(values[i], x + barW / 2, y + 14);

    // Month label
    ctx.fillStyle = '#888';
    const [yr, mo] = l.split('-');
    const label = new Date(+yr, +mo - 1).toLocaleString('pt-BR', { month: 'short' });
    ctx.fillText(label, x + barW / 2, H - pad.b + 16);
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ── Modal ──────────────────────────────────────────────────────────────────
function openModal(type, data = {}) {
  const overlay = document.getElementById('modalOverlay');
  const body = document.getElementById('modal-body');
  const title = document.getElementById('modal-title');

  overlay.classList.add('open');

  if (currentSection === 'rankings' || type === 'editAluno') {
    title.textContent = type === 'editAluno' ? 'Editar aluno' : 'Novo aluno';
    body.innerHTML = `
      <div class="form-group"><label>Nome completo</label><input type="text" id="f-nome" value="${data.nome || ''}" placeholder="Ex: João Silva" /></div>
      <div class="form-group"><label>Categoria</label>
        <select id="f-cat">
          ${['Iniciante','Intermediário','Avançado','Elite'].map(c => `<option ${data.categoria === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Melhor tempo 5km (mm:ss)</label><input type="text" id="f-tempo" value="${data.melhorTempo || ''}" placeholder="25:30" /></div>
        <div class="form-group"><label>Total km acumulados</label><input type="number" id="f-km" value="${data.totalKm || ''}" placeholder="0" /></div>
      </div>
      <div class="modal-actions">
        <button class="btn-secondary" onclick="closeModal()">Cancelar</button>
        <button class="btn-primary" onclick="saveAluno(${data.id || 0})">Salvar</button>
      </div>`;

  } else if (currentSection === 'videos') {
    title.textContent = 'Nova videoaula';
    body.innerHTML = `
      <div class="form-group"><label>Título</label><input type="text" id="f-titulo" placeholder="Ex: Técnica de passada" /></div>
      <div class="form-row">
        <div class="form-group"><label>Categoria</label>
          <select id="f-vcat">
            ${['Técnica','Treino','Nutrição','Recuperação'].map(c => `<option>${c}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>Duração (mm:ss)</label><input type="text" id="f-dur" placeholder="10:00" /></div>
      </div>
      <div class="form-group"><label>Link do YouTube</label><input type="text" id="f-yt" placeholder="https://youtu.be/... ou ID do vídeo" /></div>
      <div class="form-group"><label>Descrição</label><textarea id="f-desc" rows="3" placeholder="Breve descrição da aula..."></textarea></div>
      <div class="modal-actions">
        <button class="btn-secondary" onclick="closeModal()">Cancelar</button>
        <button class="btn-primary" onclick="saveVideo()">Salvar</button>
      </div>`;

  } else if (currentSection === 'treinos') {
    title.textContent = 'Registrar treino';
    body.innerHTML = `
      <div class="form-row">
        <div class="form-group"><label>Aluno</label>
          <select id="f-taluno">
            ${alunos.map(a => `<option value="${a.id}">${a.nome}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>Data</label><input type="date" id="f-tdata" value="${new Date().toISOString().slice(0,10)}" /></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Tipo</label>
          <select id="f-ttipo">
            ${['Rodagem','Intervalado','Longão','Fartlek','Progressivo','Corrida leve','Outro'].map(t => `<option>${t}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>Distância (km)</label><input type="number" step="0.1" id="f-tdist" placeholder="10.5" /></div>
      </div>
      <div class="form-group"><label>Tempo total (hh:mm:ss ou mm:ss)</label><input type="text" id="f-ttempo" placeholder="55:30" /></div>
      <div class="modal-actions">
        <button class="btn-secondary" onclick="closeModal()">Cancelar</button>
        <button class="btn-primary" onclick="saveTreino()">Registrar</button>
      </div>`;
  }
}

function closeModal(e) {
  if (e && e.target !== document.getElementById('modalOverlay')) return;
  document.getElementById('modalOverlay').classList.remove('open');
  document.getElementById('modal-body').innerHTML = '';
}

// ── Save handlers ──────────────────────────────────────────────────────────
function saveAluno(id) {
  const nome = document.getElementById('f-nome').value.trim();
  const cat  = document.getElementById('f-cat').value;
  const tempo = document.getElementById('f-tempo').value.trim();
  const km   = parseFloat(document.getElementById('f-km').value) || 0;
  if (!nome || !tempo) { alert('Preencha nome e tempo.'); return; }

  if (id) {
    const a = alunos.find(x => x.id === id);
    Object.assign(a, { nome, categoria: cat, melhorTempo: tempo, totalKm: km });
  } else {
    alunos.push({ id: nextId(alunos), nome, categoria: cat, melhorTempo: tempo, totalKm: km });
  }
  save(KEY.alunos, alunos);
  closeModal();
  renderRankings();
}

function saveVideo() {
  const titulo = document.getElementById('f-titulo').value.trim();
  const cat    = document.getElementById('f-vcat').value;
  const duracao = document.getElementById('f-dur').value.trim();
  const ytRaw  = document.getElementById('f-yt').value.trim();
  const descricao = document.getElementById('f-desc').value.trim();
  if (!titulo || !ytRaw) { alert('Preencha título e link do YouTube.'); return; }

  // Extract YouTube ID
  let youtubeId = ytRaw;
  const m = ytRaw.match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{11})/);
  if (m) youtubeId = m[1];
  if (youtubeId.length !== 11) { alert('Link do YouTube inválido.'); return; }

  videos.push({ id: nextId(videos), titulo, categoria: cat, youtubeId, duracao: duracao || '—', descricao });
  save(KEY.videos, videos);
  closeModal();
  renderVideos();
}

function saveTreino() {
  const alunoId = Number(document.getElementById('f-taluno').value);
  const data    = document.getElementById('f-tdata').value;
  const tipo    = document.getElementById('f-ttipo').value;
  const dist    = parseFloat(document.getElementById('f-tdist').value);
  const tempo   = document.getElementById('f-ttempo').value.trim();
  if (!data || !dist || !tempo) { alert('Preencha todos os campos.'); return; }

  const secs = timeToSecs(tempo);
  treinos.push({
    id: Date.now(),
    alunoId, data, tipo,
    distancia: +dist.toFixed(1),
    tempo,
    pace: calcPace(dist, secs),
  });
  save(KEY.treinos, treinos);
  closeModal();
  populateTreinoFilters();
  renderTreinos();
  renderChart();
}

// ── Init ───────────────────────────────────────────────────────────────────
renderDashboard();
window.addEventListener('resize', () => { if (currentSection === 'treinos') renderChart(); });
