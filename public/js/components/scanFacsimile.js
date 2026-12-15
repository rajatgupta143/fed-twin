import { el } from '../dom.js';

export function renderScanCrop(ext, cropMode) {
  const showTop = cropMode === 'lines' || cropMode === 'page';
  const showBottom = cropMode === 'lines' || cropMode === 'page';

  return el(
    'div',
    { className: 'inset-box' },
    el(
      'div',
      { className: 'scan-sheet' },
      showTop
        ? el(
            'div',
            { className: 'row-between' },
            el('span', { className: 'tone-neutral', textContent: ext.cropHeader }),
            el('span', { className: 'mono', textContent: `p. ${ext.page}` }),
          )
        : null,
      cropMode === 'page'
        ? el('div', { className: 'tone-neutral', textContent: ext.contextBefore })
        : null,
      el(
        'div',
        { className: 'scan-box is-selected' },
        el(
          'div',
          { className: 'row-between' },
          el('strong', { textContent: ext.cropLineLabel }),
          el('span', { className: 'scan-stamp', textContent: ext.stampTag }),
        ),
        el('div', { textContent: ext.cropValue }),
      ),
      showBottom
        ? el('div', { className: 'tone-neutral', textContent: ext.contextAfter })
        : null,
    ),
  );
}

export function renderFullPageFacsimile(pkg, activeExt, zoom, onSelectExtraction) {
  const zoomClass = zoom === '150' ? 'zoom-150' : zoom === '125' ? 'zoom-125' : 'zoom-100';
  const pageExts = pkg.extractions.filter((e) => e.page === activeExt.page);
  const shown = pageExts.length > 0 ? pageExts : [activeExt];

  return el(
    'div',
    { className: 'scan-viewer-frame' },
    el(
      'div',
      { className: `scan-sheet ${zoomClass}` },
      el(
        'div',
        { className: 'row-between' },
        el('strong', { textContent: activeExt.cropHeader }),
        el('span', { className: 'mono', textContent: `Page ${activeExt.page} of ${pkg.totalPages}` }),
      ),
      el('div', { className: 'tone-neutral', textContent: `Contract: ${pkg.contract}` }),
      el('div', { className: 'tone-neutral', textContent: activeExt.contextBefore }),
      ...shown.map((item) =>
        el(
          'button',
          {
            type: 'button',
            className: `scan-box${item.id === activeExt.id ? ' is-selected' : ''}`,
            onClick: () => onSelectExtraction(item.id),
            title: 'Click highlighted scan region to inspect field',
          },
          el(
            'div',
            { className: 'row-between' },
            el('strong', { textContent: item.fieldLabel }),
            el('span', { className: 'scan-stamp', textContent: item.stampTag }),
          ),
          el('div', { textContent: item.cropValue }),
        ),
      ),
      el('div', { className: 'tone-neutral', textContent: activeExt.contextAfter }),
      el(
        'div',
        { className: 'row-between' },
        el('span', { className: 'tone-neutral', textContent: 'Authorized Signatory / QA Stamp On File' }),
        el('span', { className: 'mono', textContent: pkg.handlingLabel }),
      ),
    ),
  );
}
