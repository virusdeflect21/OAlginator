import { cp, mkdir, writeFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
for (const target of ['chromium', 'firefox']) {
  const out = new URL('dist/' + target + '/', root);
  await mkdir(out, { recursive: true });
  await cp(new URL('src/', root), out, { recursive: true });
  const web = ['http://*/*', 'https://*/*'];
  const manifest = {
    manifest_version: 3,
    name: 'OAlginator',
    version: '1.0.13',
    description: 'Put Mateo O.Algo stickers on YouTube thumbnails and website images.',
    permissions: ['storage', 'activeTab'],
    action: { default_popup: 'popup.html', default_icon: 'icon.png' },
    icons: {128: 'icon.png'},
    content_scripts: [{ matches: web, js: ['settings.js', 'content.js'], run_at: 'document_idle', all_frames: true }],
    web_accessible_resources: [{ resources: ['stickers/*.webp'], matches: web }],
  };
  if (target === 'firefox') manifest.browser_specific_settings = { gecko: {
    id: 'oalginator@oalginator.local', strict_min_version: '140.0',
    data_collection_permissions: { required: ['none'] },
  } };
  await writeFile(new URL('manifest.json', out), JSON.stringify(manifest, null, 2) + '\n');
}
