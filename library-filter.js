/**
 * Client-side search + section/status filter for library.html.
 *
 * - Matches title, author and subject (section name), ignoring case and
 *   diacritics ("lefevre" finds "Lefèvre", "philosophy" finds that section).
 * - Keeps state in the URL (?q=…&filter=…) and restores it on load, so a
 *   filtered view can be shared or bookmarked.
 * - Shows a live result count, per-button counts, and a reset control in the
 *   empty state.
 */
(function () {
    'use strict';

    const grid   = document.getElementById('library-grid');
    const search = document.getElementById('lib-search');
    const btns   = Array.from(document.querySelectorAll('.lib-filter-btn'));
    const empty  = document.getElementById('lib-empty');
    const count  = document.getElementById('lib-count');
    const reset  = document.getElementById('lib-reset');

    if (!grid) return;

    const tiles = Array.from(grid.querySelectorAll('.book-tile'));

    function normalize(s) {
        return (s || '')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
    }

    // Pre-compute each tile's searchable text once.
    tiles.forEach(function (tile) {
        const t = tile.querySelector('.tile-title');
        const a = tile.querySelector('.tile-author');
        tile._hay = normalize([
            t ? t.textContent : '', a ? a.textContent : '',
            tile.dataset.category || '', tile.dataset.section || '', tile.dataset.status || ''
        ].join(' '));
    });

    function matchesFilter(tile, filter) {
        return filter === 'all' ||
            tile.dataset.section === filter ||
            (filter === 'reading' && tile.dataset.status === 'reading');
    }

    // Per-button counts, e.g. "Finance (12)".
    btns.forEach(function (btn) {
        const n = tiles.filter(function (t) { return matchesFilter(t, btn.dataset.filter); }).length;
        const label = btn.textContent.trim();
        btn.innerHTML = label + ' <span class="lib-filter-n">' + n + '</span>';
        btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');
    });

    let activeFilter = 'all';
    let searchTimer;

    function writeUrl(q) {
        try {
            const url = new URL(window.location.href);
            if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
            if (activeFilter !== 'all') url.searchParams.set('filter', activeFilter); else url.searchParams.delete('filter');
            window.history.replaceState(null, '', url.pathname + url.search + url.hash);
        } catch (e) { /* file:// or old browser: skip */ }
    }

    function setActive(filter) {
        if (!btns.some(function (b) { return b.dataset.filter === filter; })) filter = 'all';
        activeFilter = filter;
        btns.forEach(function (b) {
            const on = b.dataset.filter === filter;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
    }

    function applyFilters(updateUrl) {
        const raw = search ? search.value.trim() : '';
        const words = normalize(raw).split(' ').filter(Boolean);
        let visible = 0;

        grid.classList.add('is-filtering');
        tiles.forEach(function (tile) {
            const ok = matchesFilter(tile, activeFilter) &&
                words.every(function (w) { return tile._hay.indexOf(w) !== -1; });
            if (ok) { tile.removeAttribute('hidden'); visible++; }
            else tile.setAttribute('hidden', '');
        });

        if (empty) {
            if (visible > 0) empty.setAttribute('hidden', '');
            else empty.removeAttribute('hidden');
        }
        if (count) {
            count.textContent = (visible === tiles.length)
                ? tiles.length + ' volumes'
                : visible + ' of ' + tiles.length + ' volume' + (tiles.length === 1 ? '' : 's');
        }
        if (updateUrl) writeUrl(raw);
        setTimeout(function () { grid.classList.remove('is-filtering'); }, 220);
    }

    btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            setActive(btn.dataset.filter);
            applyFilters(true);
        });
    });

    if (search) {
        search.addEventListener('input', function () {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(function () { applyFilters(true); }, 150);
        });
        search.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                search.value = '';
                applyFilters(true);
                search.blur();
            }
        });
    }

    if (reset) {
        reset.addEventListener('click', function () {
            if (search) search.value = '';
            setActive('all');
            applyFilters(true);
            if (search) search.focus();
        });
    }

    // Restore state from the URL on load.
    try {
        const params = new URLSearchParams(window.location.search);
        if (search && params.get('q')) search.value = params.get('q');
        setActive(params.get('filter') || 'all');
    } catch (e) { /* ignore */ }
    applyFilters(false);
}());
