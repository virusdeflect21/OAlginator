const { api, defaults, hostname } = Algo;
const $ = id => document.getElementById(id);
let state = defaults;
let pending = Promise.resolve();

function render() {
  $('enabled').checked = state.enabled;
  $('mode').value = state.mode;
  $('site-settings').hidden = state.mode !== 'sites';
  $('size').value = state.size;
  $('size-value').textContent = state.size + '%';
  $('thumbnail-size').value = state.thumbnailPortraitHeight;
  $('thumbnail-size-value').textContent = state.thumbnailPortraitHeight + '%';
  $('count').textContent = state.custom.length + ' imported';
  $('clear').disabled = !state.custom.length;
  $('sites').replaceChildren(...state.sites.map(site => {
    const row = document.createElement('li');
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + site);
    remove.onclick = () => change(previous => ({ sites: previous.sites.filter(entry => entry !== site) }));
    row.append(site, remove);
    return row;
  }));
}

function change(update) {
  pending = pending.then(async () => {
    $('status').textContent = '';
    const { settings } = await api.storage.local.get('settings');
    const previous = { ...defaults, ...settings };
    const next = { ...previous, ...await update(previous) };
    await api.storage.local.set({ settings: next });
    state = next;
  }).catch(error => { $('status').textContent = error.message; }).finally(render);
  return pending;
}

function addSite(value) {
  return change(previous => ({ sites: [...new Set([...previous.sites, hostname(value)])] }));
}

async function convert(file) {
  if (file.size > 20 * 1024 * 1024) throw Error(file.name + ' exceeds 20 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 256 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.85);
  } finally { bitmap.close(); }
}

async function initialize() {
  const { settings } = await api.storage.local.get('settings');
  state = { ...defaults, ...settings };
  render();
  $('enabled').onchange = event => { const enabled = event.target.checked; change(() => ({ enabled })); };
  $('mode').onchange = event => { const mode = event.target.value; change(() => ({ mode })); };
  $('size').oninput = event => { $('size-value').textContent = event.target.value + '%'; };
  $('size').onchange = event => { const size = Number(event.target.value); change(() => ({ size })); };
  $('thumbnail-size').oninput = event => { $('thumbnail-size-value').textContent = event.target.value + '%'; };
  $('thumbnail-size').onchange = event => {
    const thumbnailPortraitHeight = Number(event.target.value);
    change(() => ({ thumbnailPortraitHeight }));
  };
  $('add-site').onsubmit = event => {
    event.preventDefault();
    const value = $('site').value;
    try { hostname(value); } catch (error) { $('status').textContent = error.message; return; }
    $('site').value = '';
    addSite(value);
  };
  $('current').onclick = async () => {
    try {
      const [tab] = await api.tabs.query({ active: true, currentWindow: true });
      if (!tab?.url) throw Error('Open a website first.');
      await addSite(tab.url);
    } catch (error) { $('status').textContent = error.message; }
  };
  $('files').onchange = event => {
    const files = Array.from(event.target.files);
    event.target.value = '';
    if (!files.length) return;
    change(async previous => {
      if (previous.custom.length + files.length > 120) throw Error('You can import up to 120 stickers.');
      const custom = [...previous.custom];
      for (const file of files) custom.push(await convert(file));
      if (JSON.stringify(custom).length > 4_000_000) throw Error('Imported stickers exceed 4 MB total.');
      return { custom };
    });
  };
  $('clear').onclick = () => change(() => ({ custom: [] }));
}
initialize().catch(error => { $('status').textContent = error.message; });