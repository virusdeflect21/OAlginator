(() => {
  if (globalThis.__oalginatorLoaded) return;
  globalThis.__oalginatorLoaded = true;
  const { api, defaults, matches, stickerCount } = Algo;
  let settings = defaults;
  let running = false;
  let frame = 0;
  let layer;
  let stage;
  const visible = new Set();
  const overlays = new Map();
  const choices = new WeakMap();
  const thumbnails = 'yt-thumbnail-view-model, ytd-thumbnail a#thumbnail, ytm-thumbnail, ytd-playlist-thumbnail a';
  const youtube = matches(location.hostname, ['youtube.com']);
  const selector = youtube ? 'img,' + thumbnails : 'img';
  const intersection = new IntersectionObserver(entries => {
    if (!running) return;
    for (const entry of entries) {
      if (!observed.has(entry.target)) continue;
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    schedule();
  }, { rootMargin: '320px' });
  const resize = new ResizeObserver(schedule);
  let observed = new WeakSet();

  function targets(root, callback) {
    if (root.nodeType === 1 && root.matches(selector)) callback(root);
    root.querySelectorAll?.(selector).forEach(callback);
  }

  function watch(node) {
    if (node === layer || observed.has(node)) return;
    observed.add(node);
    intersection.observe(node);
    resize.observe(node);
  }

  const mutations = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') {
        targets(record.target, watch);
        continue;
      }
      record.addedNodes.forEach(node => targets(node, watch));
      record.removedNodes.forEach(node => targets(node, target => {
        if (target.isConnected) return;
        intersection.unobserve(target);
        resize.unobserve(target);
        observed.delete(target);
        visible.delete(target);
      }));
    }
    schedule();
  });

  function schedule() {
    if (running && !frame) frame = requestAnimationFrame(draw);
  }

  function draw() {
    frame = 0;
    if (!running) return;
    if (!layer.isConnected) document.documentElement.append(layer);
    const keep = new Set();
    const origin = layer.getBoundingClientRect();
    const fullscreen = document.fullscreenElement;
    const placements = [];
    for (const target of visible) {
      if (!target.isConnected || (fullscreen && !fullscreen.contains(target))) continue;
      if (youtube && target.tagName === 'IMG' && target.closest(thumbnails)) continue;
      if (youtube && target.matches(thumbnails) && target.parentElement?.closest(thumbnails)) continue;
      const rect = target.getBoundingClientRect();
      const style = getComputedStyle(target);
      if (rect.width < 12 || rect.height < 12 || style.visibility !== 'visible' ||
          style.opacity === '0') continue;
      const source = target.currentSrc || target.src || '';
      const thumbnail = youtube && (target.matches(thumbnails) ||
        (target.tagName === 'IMG' && /^https?:\/\/(?:[^/]+\.)?ytimg\.com\/(?:vi|vi_webp|an_webp)\//i.test(source)));
      const anchored = thumbnail && target.tagName !== 'IMG' && style.position !== 'static';
      if (anchored) {
        placements.push({ target, thumbnail, anchored });
        continue;
      }
      const bounds = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
      let viewportPositioned = style.position === 'fixed' || style.position === 'sticky';
      for (let parent = target.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
        const { overflowX, overflowY, position } = getComputedStyle(parent);
        viewportPositioned ||= position === 'fixed' || position === 'sticky';
        if (overflowX === 'visible' && overflowY === 'visible') continue;
        const clip = parent.getBoundingClientRect();
        if (overflowX !== 'visible') {
          bounds.left = Math.max(bounds.left, clip.left + parent.clientLeft);
          bounds.right = Math.min(bounds.right, clip.left + parent.clientLeft + parent.clientWidth);
        }
        if (overflowY !== 'visible') {
          bounds.top = Math.max(bounds.top, clip.top + parent.clientTop);
          bounds.bottom = Math.min(bounds.bottom, clip.top + parent.clientTop + parent.clientHeight);
        }
      }
      if (bounds.right <= bounds.left || bounds.bottom <= bounds.top) continue;
      placements.push({ target, rect, bounds, thumbnail, anchored, viewportPositioned, borderRadius: style.borderRadius });
    }
    for (const { target, rect, bounds, thumbnail, anchored, viewportPositioned, borderRadius } of placements) {
      keep.add(target);
      let overlay = overlays.get(target);
      if (!overlay || overlay.anchored !== anchored || (anchored && overlay.host.parentNode !== target)) {
        overlay?.host.remove();
        const sticker = document.createElement('img');
        sticker.alt = '';
        sticker.draggable = false;
        sticker.style.cssText = 'position:absolute;top:0;left:0;object-fit:contain;pointer-events:none;display:block';
        if (!choices.has(target)) choices.set(target, Math.random());
        let host = sticker;
        if (anchored) {
          host = document.createElement('span');
          host.setAttribute('aria-hidden', 'true');
          host.style.cssText = 'all:initial!important;position:absolute!important;inset:0!important;z-index:1!important;pointer-events:none!important;overflow:hidden!important;border-radius:inherit!important';
          sticker.style.cssText += ';top:auto;left:50%;bottom:0;transform:translateX(-50%)';
          host.attachShadow({ mode: 'closed' }).append(sticker);
          target.append(host);
        } else {
          stage.append(sticker);
        }
        overlay = { host, sticker, anchored };
        overlays.set(target, overlay);
      }
      const { sticker } = overlay;
      const index = Math.floor(choices.get(target) * (stickerCount + settings.custom.length));
      const source = index < stickerCount ? api.runtime.getURL('stickers/' + String(index + 1).padStart(3, '0') + '.webp') : settings.custom[index - stickerCount];
      if (sticker.getAttribute('src') !== source) sticker.src = source;
      const scale = thumbnail ? settings.thumbnailPortraitHeight : settings.size;
      const thumbnailWidth = scale * 0.75;
      sticker.style.objectPosition = thumbnail ? 'center bottom' : 'right bottom';
      if (anchored) {
        sticker.style.width = thumbnailWidth + '%';
        sticker.style.height = scale + '%';
        continue;
      }
      const height = rect.height * scale / 100;
      const width = thumbnail ? rect.width * thumbnailWidth / 100 : Math.min(rect.width, height * 1.4);
      const x = thumbnail ? rect.left + (rect.width - width) / 2 : rect.right - width;
      const y = rect.bottom - height;
      const left = viewportPositioned ? x : x - origin.left;
      const top = viewportPositioned ? y : y - origin.top;
      sticker.style.width = width + 'px';
      sticker.style.height = height + 'px';
      sticker.style.position = viewportPositioned ? 'fixed' : 'absolute';
      sticker.style.transform = 'translate(' + left + 'px,' + top + 'px)';
      sticker.style.clipPath = 'inset(' + [
        Math.max(0, bounds.top - y), Math.max(0, x + width - bounds.right),
        Math.max(0, y + height - bounds.bottom), Math.max(0, bounds.left - x)
      ].map(value => value + 'px').join(' ') + (thumbnail ? ' round ' + borderRadius : '') + ')';
    }
    for (const [node, overlay] of overlays) {
      if (!keep.has(node)) {
        overlay.host.remove();
        overlays.delete(node);
      }
    }
  }

  function reconcile() {
    const active = settings.enabled && (settings.mode === 'all' || matches(location.hostname, settings.sites));
    if (active === running) return schedule();
    running = active;
    if (running) {
      layer = document.createElement('div');
      // Scroll the layer with the document so ordinary images stay aligned between frames.
      layer.style.cssText = 'all:initial!important;position:absolute!important;top:0!important;left:0!important;width:0!important;height:0!important;z-index:2147483646!important;pointer-events:none!important';
      layer.setAttribute('aria-hidden', 'true');
      stage = document.createElement('div');
      layer.attachShadow({ mode: 'closed' }).append(stage);
      document.documentElement.append(layer);
      mutations.observe(document.documentElement, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset', 'sizes'],
      });
      targets(document, watch);
      addEventListener('scroll', schedule, true);
      addEventListener('resize', schedule);
      document.addEventListener('fullscreenchange', schedule);
      schedule();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      mutations.disconnect();
      intersection.disconnect();
      resize.disconnect();
      observed = new WeakSet();
      visible.clear();
      for (const overlay of overlays.values()) overlay.host.remove();
      overlays.clear();
      layer.remove();
      removeEventListener('scroll', schedule, true);
      removeEventListener('resize', schedule);
      document.removeEventListener('fullscreenchange', schedule);
    }
  }

  api.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.settings) {
      settings = { ...defaults, ...changes.settings.newValue };
      reconcile();
    }
  });
  api.storage.local.get('settings').then(data => {
    settings = { ...defaults, ...data.settings };
    reconcile();
  });
})();
