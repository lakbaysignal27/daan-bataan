const PHT = 'Asia/Manila';
const staleAfterMs = 2 * 60 * 60 * 1000;
const state = { data: null, config: {}, language: 'en', loading: false };
const el = (id) => document.getElementById(id);
const dict = {
  en: {subtitle:'Road reports across Bataan',unknownTitle:'No verified road report is available yet',unknownText:'Unknown is not an all-clear. Check official channels and local conditions before travelling.',reportBtn:'Report a road condition',passable:'Passable reports',slow:'Slow',blocked:'Blocked or hazard',unknown:'Unknown',pilot:'PILOT COVERAGE',routeHeading:'Road status',coverageNote:'Two key corridors plus one local-road summary for each of Bataan’s 12 LGUs. A local summary is not a check of every street.',refresh:'Refresh',filterArea:'Area',filterStatus:'Status',official:'OFFICIAL CHECKS',sourceHeading:'Official sources',sourceNote:'For closures, emergencies and instructions, follow the agency notice itself.',howTitle:'How reports work',how1:'Reports need an observation time and public source link before they can be considered for the board.',how2:'Community reports are unverified until a moderator checks them against a source. Do not use this board as road clearance or emergency advice.',how3:'A report older than two hours is shown as unknown until it is confirmed again.',reportEyebrow:'COMMUNITY SUBMISSION',dialogTitle:'Prepare a road report',dialogIntro:'This creates text for a moderator to review. It does not publish or verify a report.',areaLabel:'Area',routeLabel:'Road or landmark',statusLabel:'What did you observe?',timeLabel:'Observed at (Philippine time)',sourceLabel:'Public source link',detailsLabel:'Short note (no names or personal details)',prepareBtn:'Prepare report text',previewNote:'Copy this unverified submission and send it to a project moderator.',copyBtn:'Copy report',githubIssue:'Open the repository issues',unknownStatus:'Unknown',passableStatus:'Passable',slowStatus:'Slow',blockedStatus:'Blocked',floodedStatus:'Flooded',hazardStatus:'Hazard',noReport:'No verified report available.',staleReport:'Previous report is over two hours old; current condition is unknown.',observed:'Observed',source:'Source',noResults:'No road entries match these filters.',copied:'Copied. Send it to a project moderator for review.',copyManual:'Select and copy the report text.',reportTitle:'UNVERIFIED COMMUNITY ROAD REPORT',note:'Note',time:'Observed at',status:'Reported condition',area:'Area',road:'Road',tagalog:'Tagalog',allAreas:'All Bataan',allStatuses:'All statuses'},
  tl: {subtitle:'Mga ulat sa kalsada sa buong Bataan',unknownTitle:'Wala pang beripikadong ulat sa kalsada',unknownText:'Hindi nangangahulugang ligtas ang daan kapag “hindi alam.” Tingnan ang opisyal na abiso at aktuwal na kondisyon bago bumiyahe.',reportBtn:'Mag-ulat ng kondisyon sa kalsada',passable:'Ulat na madaanan',slow:'Mabagal',blocked:'Sarado o may panganib',unknown:'Hindi alam',pilot:'SAKLAW NG PILOT',routeHeading:'Kondisyon ng kalsada',coverageNote:'Dalawang pangunahing ruta at tig-isang buod ng mga lokal na kalsada para sa 12 LGU ng Bataan. Hindi ito pagsusuri sa bawat kalye.',refresh:'I-refresh',filterArea:'Lugar',filterStatus:'Kondisyon',official:'OPISYAL NA SANGGUNIAN',sourceHeading:'Mga opisyal na sanggunian',sourceNote:'Para sa pagsasara, emerhensiya at tagubilin, sundin ang mismong abiso ng ahensiya.',howTitle:'Paano gumagana ang mga ulat',how1:'Kailangan ang oras ng obserbasyon at pampublikong link bago isaalang-alang ang ulat.',how2:'Hindi beripikado ang ulat ng komunidad hangga’t hindi sinusuri ng moderator laban sa sanggunian. Huwag gamitin ito bilang pahintulot bumiyahe o payo sa emerhensiya.',how3:'Kapag lampas dalawang oras na ang ulat, ipapakita itong hindi alam hangga’t hindi muling nakukumpirma.',reportEyebrow:'ULAT NG KOMUNIDAD',dialogTitle:'Maghanda ng ulat sa kalsada',dialogIntro:'Gagawa ito ng tekstong susuriin ng moderator. Hindi nito awtomatikong inilalathala o bineberipika ang ulat.',areaLabel:'Lugar',routeLabel:'Kalsada o palatandaan',statusLabel:'Ano ang nakita mo?',timeLabel:'Oras ng obserbasyon (oras sa Pilipinas)',sourceLabel:'Pampublikong link ng sanggunian',detailsLabel:'Maikling tala (walang pangalan o personal na detalye)',prepareBtn:'Ihanda ang teksto ng ulat',previewNote:'Kopyahin ang hindi pa beripikadong ulat at ipadala sa moderator.',copyBtn:'Kopyahin ang ulat',githubIssue:'Buksan ang mga isyu sa repository',unknownStatus:'Hindi alam',passableStatus:'Madaanan',slowStatus:'Mabagal',blockedStatus:'Sarado',floodedStatus:'May baha',hazardStatus:'Panganib',noReport:'Walang beripikadong ulat.',staleReport:'Lampas dalawang oras na ang nakaraang ulat; hindi alam ang kasalukuyang kondisyon.',observed:'Naobserbahan',source:'Sanggunian',noResults:'Walang tugmang resulta sa mga filter.',copied:'Nakopya. Ipadala ito sa moderator para masuri.',copyManual:'Piliin at kopyahin ang teksto ng ulat.',reportTitle:'HINDI PA BERIPIKADONG ULAT SA KALSADA',note:'Tala',time:'Oras ng obserbasyon',status:'Iniulat na kondisyon',area:'Lugar',road:'Kalsada',tagalog:'English',allAreas:'Buong Bataan',allStatuses:'Lahat ng kondisyon'}
};
const t = (key) => dict[state.language][key] || dict.en[key] || key;
const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function formatTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(state.language === 'tl' ? 'fil-PH' : 'en-PH', {timeZone:PHT,dateStyle:'medium',timeStyle:'short'}).format(date) + ' PHT';
}
function currentStatus(item) {
  if (!item || item.status === 'unknown' || !item.observedAt || !item.sourceUrl || !item.verifiedBy) return 'unknown';
  const age = Date.now() - new Date(item.observedAt).getTime();
  return !Number.isFinite(age) || age < 0 || age > staleAfterMs ? 'unknown' : item.status;
}
function statusName(status) {
  const key = ({unknown:'unknownStatus',passable:'passableStatus',slow:'slowStatus',blocked:'blockedStatus',flooded:'floodedStatus',hazard:'hazardStatus'})[status] || 'unknownStatus';
  return t(key);
}
function fillAreas() {
  const areas = state.data?.areas || [];
  const areaFilter = el('areaFilter');
  const selected = areaFilter.value || 'all';
  areaFilter.innerHTML = `<option value="all">${safe(t('allAreas'))}</option>` + areas.map((a) => `<option value="${safe(a.id)}">${safe(a.name)}</option>`).join('');
  if ([...areaFilter.options].some((o) => o.value === selected)) areaFilter.value = selected;
  el('reportArea').innerHTML = areas.map((a) => `<option value="${safe(a.name)}">${safe(a.name)}</option>`).join('');
}
function updateCounts(items) {
  const counts = {passable:0,slow:0,blocked:0,unknown:0};
  for (const item of items) {
    const status = currentStatus(item);
    if (status === 'passable') counts.passable++;
    else if (status === 'slow') counts.slow++;
    else if (['blocked','flooded','hazard'].includes(status)) counts.blocked++;
    else counts.unknown++;
  }
  el('countPassable').textContent = counts.passable;
  el('countSlow').textContent = counts.slow;
  el('countBlocked').textContent = counts.blocked;
  el('countUnknown').textContent = counts.unknown;
  el('boardTitle').textContent = counts.unknown === items.length ? t('unknownTitle') : (state.language === 'tl' ? 'May mga ulat sa kalsada' : 'Road reports are available');
}
function render() {
  const items = state.data?.routes || [];
  const area = el('areaFilter').value || 'all';
  const wanted = el('statusFilter').value || 'all';
  const visible = items.filter((item) => {
    const matchArea = area === 'all' || (item.areaIds || []).includes(area);
    const status = currentStatus(item);
    const matchStatus = wanted === 'all' || status === wanted || (wanted === 'blocked' && ['blocked','flooded','hazard'].includes(status));
    return matchArea && matchStatus;
  });
  updateCounts(items);
  const list = el('routeList'); list.innerHTML = '';
  if (!visible.length) { list.innerHTML = `<p class="empty-state">${safe(t('noResults'))}</p>`; return; }
  for (const item of visible) {
    const status = currentStatus(item);
    const expired = item.status !== 'unknown' && status === 'unknown' && item.observedAt;
    const areaNames = (item.areaIds || []).map((id) => state.data.areas.find((a) => a.id === id)?.name).filter(Boolean);
    const card = document.createElement('article'); card.className = 'route-card';
    const sourceHtml = status !== 'unknown' ? `<a class="route-source" href="${safe(item.sourceUrl)}" target="_blank" rel="noopener">${safe(item.sourceLabel || t('source'))} ↗</a>` : '';
    const observed = expired ? `${formatTime(item.observedAt)} · ${state.language === 'tl' ? 'lumang ulat' : 'old report'}` : (item.observedAt && status !== 'unknown' ? `${t('observed')} ${formatTime(item.observedAt)}` : (state.language === 'tl' ? 'Walang oras ng ulat' : 'No timestamp'));
    card.innerHTML = `<div class="route-top"><div><h3>${safe(item.name)}</h3><p class="route-scope">${safe(item.scope || areaNames.join(' · ') || 'Bataan')}</p></div><span class="status-label status-${safe(status)}"><span class="dot" aria-hidden="true"></span>${safe(statusName(status))}</span></div><div class="route-meta"><span>${safe(observed)}</span>${sourceHtml}</div><p class="route-message">${safe(expired ? t('staleReport') : (status === 'unknown' ? t('noReport') : (item.note || '')))}</p></article>`;
    list.appendChild(card);
  }
}
function applyLanguage() {
  document.documentElement.lang = state.language === 'tl' ? 'fil' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((node) => { node.textContent = t(node.dataset.i18n); });
  el('languageToggle').textContent = t('tagalog');
  el('areaFilter').options[0].textContent = t('allAreas');
  el('statusFilter').options[0].textContent = t('allStatuses');
  render();
}
async function refresh(silent = false) {
  if (state.loading) return;
  state.loading = true;
  const button = el('refreshButton');
  if (!silent) { button.disabled = true; button.textContent = state.language === 'tl' ? 'Nag-a-update…' : 'Updating…'; }
  try {
    const [roadsResponse, configResponse] = await Promise.all([
      fetch(`data/roads.json?v=${Date.now()}`, {cache:'no-store'}),
      fetch(`data/site-config.json?v=${Date.now()}`, {cache:'no-store'}).catch(() => null)
    ]);
    if (!roadsResponse.ok) throw new Error(`Road data returned ${roadsResponse.status}`);
    state.data = await roadsResponse.json();
    if (configResponse?.ok) state.config = await configResponse.json();
    fillAreas(); render(); el('loadError').hidden = true;
    const time = new Intl.DateTimeFormat('en-PH', {timeZone:PHT,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true}).format(new Date());
    el('lastSynced').textContent = `${state.language === 'tl' ? 'Tiningnan' : 'Board checked'} ${time} PHT`;
    const repo = state.config?.repositoryUrl;
    const link = el('githubIssueLink');
    if (repo) { link.href = `${repo.replace(/\/$/, '')}/issues`; link.hidden = false; } else link.hidden = true;
    el('routeList').setAttribute('aria-busy','false');
  } catch {
    el('loadError').textContent = state.language === 'tl' ? 'Hindi makuha ang talaan. Ituring na hindi alam ang lahat ng kondisyon.' : 'Could not load the latest board. Treat all conditions as unknown.';
    el('loadError').hidden = false; el('routeList').setAttribute('aria-busy','false');
  } finally {
    state.loading = false; button.disabled = false; button.textContent = t('refresh');
  }
}
function makeReport(form) {
  const fields = new FormData(form);
  const raw = String(fields.get('observedAt') || '');
  const iso = raw ? new Date(`${raw}:00+08:00`).toISOString() : '';
  return `${t('reportTitle')}\n${t('area')}: ${fields.get('area')}\n${t('road')}: ${fields.get('road')}\n${t('status')}: ${fields.get('status')}\n${t('time')}: ${iso} (Asia/Manila)\n${t('source')}: ${fields.get('sourceUrl')}\n${t('note')}: ${fields.get('note') || '—'}\n\nThis is a community submission and is not verified. Please review before publishing.`;
}
el('areaFilter').addEventListener('change', render);
el('statusFilter').addEventListener('change', render);
el('refreshButton').addEventListener('click', () => refresh(false));
el('languageToggle').addEventListener('click', () => { state.language = state.language === 'en' ? 'tl' : 'en'; applyLanguage(); });
el('openReport').addEventListener('click', () => { el('reportPreview').hidden = true; el('reportDialog').showModal(); });
el('closeDialog').addEventListener('click', () => el('reportDialog').close());
el('reportForm').addEventListener('submit', (event) => { event.preventDefault(); const form = event.currentTarget; if (!form.reportValidity()) return; el('reportText').value = makeReport(form); el('reportPreview').hidden = false; el('copyStatus').textContent = ''; });
el('copyReport').addEventListener('click', async () => { try { await navigator.clipboard.writeText(el('reportText').value); el('copyStatus').textContent = t('copied'); } catch { el('reportText').focus(); el('reportText').select(); el('copyStatus').textContent = t('copyManual'); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(true); });
window.addEventListener('online', () => refresh(true));
setInterval(() => { if (!document.hidden) refresh(true); }, 180000);
fillAreas(); refresh(true);

