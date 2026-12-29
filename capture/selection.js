
(() => {
    'use strict';

    if (document.getElementById('simple-screenshot-selection')) {
        return;
    }

    const overlay = document.createElement('div');
    overlay.id = 'simple-screenshot-selection';

    Object.assign(overlay.style, {
        position: 'fixed',
        inset: '0',
        zIndex: '2147483647',
        cursor: 'crosshair',
        background: 'rgba(0, 0, 0, 0.35)',
        userSelect: 'none',
        touchAction: 'none'
    });

    const selection = document.createElement('div');

    Object.assign(selection.style, {
        position: 'absolute',
        border: '2px dashed #3286ff',
        boxSizing: 'border-box',
        boxShadow: '0 0 0 100vmax rgba(0, 0, 0, 0.45)',
        pointerEvents: 'none',
        display: 'none'
    });

    const dimensions = document.createElement('div');

    Object.assign(dimensions.style, {
        position: 'absolute',
        padding: '4px 8px',
        background: '#2563eb',
        color: '#ffffff',
        font: '12px Arial, sans-serif',
        borderRadius: '3px',
        pointerEvents: 'none',
        display: 'none'
    });

    overlay.append(selection, dimensions);
    document.documentElement.appendChild(overlay);

    let startX = 0;
    let startY = 0;
    let dragging = false;

    function cleanup() {
        overlay.remove();
        document.removeEventListener('keydown', onKeyDown, true);
    }

    function onKeyDown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopImmediatePropagation();
            cleanup();
        }
    }

    function getArea(event) {
        return {
            x: Math.min(startX, event.clientX),
            y: Math.min(startY, event.clientY),
            width: Math.abs(event.clientX - startX),
            height: Math.abs(event.clientY - startY)
        };
    }

    overlay.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;

        event.preventDefault();

        startX = event.clientX;
        startY = event.clientY;
        dragging = true;

        overlay.setPointerCapture(event.pointerId);
        overlay.style.background = 'transparent';
        selection.style.display = 'block';
        dimensions.style.display = 'block';
    });

    overlay.addEventListener('pointermove', event => {
        if (!dragging) return;

        const area = getArea(event);

        Object.assign(selection.style, {
            left: `${area.x}px`,
            top: `${area.y}px`,
            width: `${area.width}px`,
            height: `${area.height}px`
        });

        dimensions.textContent =
            `${Math.round(area.width)} × ${Math.round(area.height)} px`;

        Object.assign(dimensions.style, {
            left: `${area.x}px`,
            top: `${Math.min(
                area.y + area.height + 5,
                window.innerHeight - 24
            )}px`
        });
    });

    overlay.addEventListener('pointerup', event => {
        if (!dragging) return;

        dragging = false;

        const area = getArea(event);

        cleanup();

        if (area.width < 5 || area.height < 5) {
            return;
        }

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                chrome.runtime.sendMessage({
                    type: 'captureSelectedArea',
                    area: {
                        ...area,
                        viewportWidth: window.innerWidth,
                        viewportHeight: window.innerHeight
                    }
                }).catch(error => {
                    console.error('Selected area capture failed:', error);
                });
            });
        });
    });

    overlay.addEventListener('pointercancel', cleanup);

    overlay.addEventListener('wheel', event => {
        event.preventDefault();
    }, { passive: false });

    document.addEventListener('keydown', onKeyDown, true);
})();
