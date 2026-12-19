// Keep the masthead dateline current. The pages are generated, so the date
// baked in at build time goes stale between rebuilds; this rewrites every
// .js-dateline to today's date in Hong Kong (UTC+8), e.g.
// "Saturday, 19 December 2026, Hong Kong". The baked-in date stays as the
// no-JavaScript fallback.
(function () {
    'use strict';
    var els = document.querySelectorAll('.js-dateline');
    if (!els.length) return;
    try {
        var now = new Date();
        var parts = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Hong_Kong', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        }).formatToParts(now);
        var get = function (t) {
            for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value;
            return '';
        };
        var text = get('weekday') + ', ' + get('day') + ' ' + get('month') + ' ' + get('year') + ', ';
        els.forEach(function (el) {
            el.textContent = text;
            var i = document.createElement('i');
            i.textContent = 'Hong Kong';
            el.appendChild(i);
        });
    } catch (e) { /* keep the baked-in date */ }
}());
