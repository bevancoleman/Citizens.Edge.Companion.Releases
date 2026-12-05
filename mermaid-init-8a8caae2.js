// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

(() => {
    const darkThemes = ['ayu', 'navy', 'coal'];
    const lightThemes = ['light', 'rust'];

    const classList = document.getElementsByTagName('html')[0].classList;

    let lastThemeWasLight = true;
    for (const cssClass of classList) {
        if (darkThemes.includes(cssClass)) {
            lastThemeWasLight = false;
            break;
        }
    }

    const theme = lastThemeWasLight ? 'default' : 'dark';
    mermaid.initialize({ startOnLoad: false, theme, er: { useMaxWidth: false }, flowchart: { useMaxWidth: false }, sequence: { useMaxWidth: false } });

    // Each rendered diagram gets drag to pan, wheel or pinch to zoom, and +, -, reset and full screen buttons (svg-pan-zoom).
    const button = (label, title, onClick) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.title = title;
        b.addEventListener('click', onClick);
        return b;
    };
    const enhance = (pre) => {
        const svg = pre.querySelector('svg');
        if (!svg) return;
        // Frame height follows the diagram's shape (a wide diagram gets a short frame), at most 70% of the window.
        const [, , vw, vh] = (svg.getAttribute('viewBox') || '0 0 1 1').split(/\s+/).map(Number);
        svg.removeAttribute('style');
        pre.style.setProperty('--diagram-h', Math.round(Math.min(window.innerHeight * 0.7, Math.max(280, (pre.clientWidth * vh) / vw) + 34)) + 'px');
        svg.setAttribute('width', '100%');
        svg.setAttribute('height', '100%');
        pre.classList.add('diagram');
        const zoom = svgPanZoom(svg, { zoomScaleSensitivity: 0.3, minZoom: 0.2, maxZoom: 20, controlIconsEnabled: false, fit: true, center: true });
        const bar = document.createElement('div');
        bar.className = 'diagram-bar';
        bar.append(
            button('+', 'Zoom in', () => zoom.zoomIn()),
            button('\u2212', 'Zoom out', () => zoom.zoomOut()),
            button('Reset', 'Fit the diagram', () => { zoom.resize(); zoom.fit(); zoom.center(); }),
            button('Full screen', 'Fill the window (Esc to leave)', () => {
                pre.classList.toggle('diagram-full');
                zoom.resize(); zoom.fit(); zoom.center();
            }),
        );
        pre.prepend(bar);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && pre.classList.contains('diagram-full')) {
                pre.classList.remove('diagram-full');
                zoom.resize(); zoom.fit(); zoom.center();
            }
        });
    };
    mermaid.run({ querySelector: 'pre.mermaid' }).then(() => document.querySelectorAll('pre.mermaid').forEach(enhance));

    // Simplest way to make mermaid re-render the diagrams in the new theme is via refreshing the page

    for (const darkTheme of darkThemes) {
        document.getElementById('mdbook-theme-' + darkTheme).addEventListener('click', () => {
            if (lastThemeWasLight) {
                window.location.reload();
            }
        });
    }

    for (const lightTheme of lightThemes) {
        document.getElementById('mdbook-theme-' + lightTheme).addEventListener('click', () => {
            if (!lastThemeWasLight) {
                window.location.reload();
            }
        });
    }
})();
