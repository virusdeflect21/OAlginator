globalThis.Algo = {
  api: globalThis.browser ?? globalThis.chrome,
  stickerCount: 108,
  defaults: { enabled: true, mode: 'all', sites: ['youtube.com'], size: 100, thumbnailPortraitHeight: 64, custom: [] },
  hostname(value) {
    const input = value.trim();
    const url = new URL(input.includes('://') ? input : 'https://' + input);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
        !/^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/i.test(url.hostname)) throw Error('Enter a website hostname or URL.');
    return url.hostname.toLowerCase().replace(/^www\./, '');
  },
  matches(host, sites) {
    return sites.some(site => host === site || host.endsWith('.' + site));
  },
};
