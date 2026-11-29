/**
 * TBT Tooltip — Divi Hacks legacy bridge.
 *
 * About 80 older lessons still use the Divi Hacks tooltip markup:
 *
 *   <span class="tooltip-trigger-1"><strong>word</strong></span>
 *   …and a separate Divi Text module with the CSS class tooltip-content-1
 *
 * Divi Hacks turned each pair into a jQuery Tooltipster popup. This file
 * converts the same pairs into native TBT tooltips instead, so the old
 * lessons keep working after Divi Hacks is removed:
 *
 *   trigger  → gets .tbt-tooltip-trigger
 *   content  → copied into a .tbt-tooltip-bubble inside the trigger
 *
 * The existing tbt-tooltip.css/js then handle hover, tablet tap and
 * viewport-edge repositioning exactly as for new tooltips.
 *
 * Safety switches:
 *  - Does nothing while Divi Hacks is still active (its body classes are
 *    present), so the two systems never show double tooltips.
 *  - Does nothing inside the Divi Visual Builder, so the source modules
 *    stay editable.
 *  - Only class tokens that START with "tooltip-trigger-" count. Our own
 *    .tbt-tooltip-trigger-text must never be picked up (Divi Hacks'
 *    [class*=…] selector did exactly that by mistake).
 */
(function () {
    'use strict';

    var TRIGGER_RE = /^tooltip-trigger-(.+)$/;

    function legacyPluginActive() {
        return /(^|\s)divi-hacks-/.test(document.body.className);
    }

    function inVisualBuilder() {
        return document.body.classList.contains('et-fb') ||
            /[?&]et_fb=1/.test(window.location.search);
    }

    function suffixOf(el) {
        for (var i = 0; i < el.classList.length; i++) {
            var match = TRIGGER_RE.exec(el.classList[i]);
            if (match) {
                return match[1];
            }
        }
        return null;
    }

    function findSource(suffix) {
        var cls = 'tooltip-content-' + suffix;
        var candidates = document.getElementsByClassName(cls);
        return candidates.length ? candidates[0] : null;
    }

    /**
     * Divi wraps the text in <p> tags; a bubble is a single inline span,
     * so paragraphs become line breaks.
     */
    function bubbleHtml(source) {
        var inner = source.querySelector('.et_pb_text_inner') || source;
        return inner.innerHTML
            .replace(/<\/p>\s*<p[^>]*>/gi, '<br>')
            .replace(/<\/?p[^>]*>/gi, '')
            .trim();
    }

    function convert() {
        if (legacyPluginActive() || inVisualBuilder()) {
            return;
        }

        var triggers = document.querySelectorAll('[class*="tooltip-trigger-"]');
        for (var i = 0; i < triggers.length; i++) {
            var trigger = triggers[i];

            if (trigger.classList.contains('tbt-tooltip-trigger') ||
                trigger.querySelector('.tbt-tooltip-bubble')) {
                continue; // Already a native TBT tooltip.
            }

            var suffix = suffixOf(trigger);
            if (!suffix) {
                continue;
            }

            var source = findSource(suffix);
            if (!source) {
                continue;
            }

            var html = bubbleHtml(source);
            if (!html) {
                continue;
            }

            var bubble = document.createElement('span');
            bubble.className = 'tbt-tooltip-bubble';
            bubble.setAttribute('role', 'tooltip');
            bubble.innerHTML = html;

            trigger.classList.add('tbt-tooltip-trigger', 'tbt-tooltip-legacy');
            trigger.appendChild(bubble);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', convert);
    } else {
        convert();
    }
})();
