(() => {
    'use strict';

    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const status = document.getElementById('status');
    const color = document.getElementById('color');
    const lineWidth = document.getElementById('lineWidth');
    const fontSize = document.getElementById('fontSize');
    const undoButton = document.getElementById('undo');
    const redoButton = document.getElementById('redo');
    const copyButton = document.getElementById('copy');
    const downloadButton = document.getElementById('download');
    const tools = new Map(['arrow', 'rectangle', 'freehand', 'text']
        .map(id => [id, document.getElementById(id)]));
    const undoHistory = [];
    const redoHistory = [];
    const MAX_UNDO_STEPS = 10;

    let ready = false;
    let copying = false;
    let activeTool = null;
    let gesture = null;
    let activeTextInput = null;
    let statusTimer = null;

    function showStatus(message, error = false) {
        clearTimeout(statusTimer);
        status.textContent = message;
        status.style.color = error ? 'red' : 'green';
        if (!error) {
            statusTimer = setTimeout(() => { status.textContent = ''; }, 1500);
        }
    }

    function updateButtons() {
        const busy = !ready || !!gesture || !!activeTextInput;
        undoButton.disabled = busy || !undoHistory.length;
        redoButton.disabled = busy || !redoHistory.length;
        copyButton.disabled = busy || copying;
        downloadButton.disabled = busy;
        for (const button of tools.values()) button.disabled = !ready || !!gesture;
    }

    function snapshot() {
        return ctx.getImageData(0, 0, canvas.width, canvas.height);
    }

    function saveUndoState(previous = snapshot()) {
        undoHistory.push(previous);
        if (undoHistory.length > MAX_UNDO_STEPS) undoHistory.shift();
        redoHistory.length = 0;
        updateButtons();
    }

    function undo() {
        if (!ready || gesture || activeTextInput || !undoHistory.length) return;
        redoHistory.push(snapshot());
        ctx.putImageData(undoHistory.pop(), 0, 0);
        updateButtons();
    }

    function redo() {
        if (!ready || gesture || activeTextInput || !redoHistory.length) return;
        undoHistory.push(snapshot());
        ctx.putImageData(redoHistory.pop(), 0, 0);
        updateButtons();
    }

    function selectTool(tool) {
        activeTool = tool;
        canvas.style.cursor = tool === null ? 'default' : tool === 'text' ? 'text' : 'crosshair';
        for (const [id, button] of tools) {
            button.classList.toggle('active-tool', id === tool);
            button.setAttribute('aria-pressed', String(id === tool));
        }
    }

    function position(event) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: (event.clientX - rect.left) * canvas.width / rect.width,
            y: (event.clientY - rect.top) * canvas.height / rect.height
        };
    }

    function distance(a, b) {
        return Math.hypot(b.x - a.x, b.y - a.y);
    }

    function draw(g, a, b) {
        ctx.save();
        ctx.strokeStyle = g.color;
        ctx.lineWidth = g.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = g.tool === 'rectangle' ? 'miter' : 'round';
        if (g.tool === 'rectangle') {
            ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
        } else {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            if (g.tool === 'arrow') {
                const angle = Math.atan2(b.y - a.y, b.x - a.x);
                const head = g.width * 5;
                for (const offset of [-Math.PI / 6, Math.PI / 6]) {
                    ctx.moveTo(b.x, b.y);
                    ctx.lineTo(b.x - head * Math.cos(angle + offset),
                        b.y - head * Math.sin(angle + offset));
                }
            }
            ctx.stroke();
        }
        ctx.restore();
    }

    function endGesture(commit, event = null) {
        if (!gesture || (event && event.pointerId !== gesture.id)) return;
        const g = gesture;
        gesture = null;
        if (!commit) {
            ctx.putImageData(g.previous, 0, 0);
        } else {
            const end = position(event);
            if (g.tool === 'freehand') {
                if (distance(g.last, end) > 0) {
                    draw(g, g.last, end);
                    g.changed = true;
                }
            } else {
                ctx.putImageData(g.previous, 0, 0);
                g.changed = distance(g.start, end) > 2;
                if (g.changed) draw(g, g.start, end);
            }
            if (g.changed) saveUndoState(g.previous);
        }
        if (canvas.hasPointerCapture(g.id)) canvas.releasePointerCapture(g.id);
        updateButtons();
    }

    canvas.addEventListener('pointerdown', event => {
        if (!ready || gesture || activeTextInput || event.button !== 0 ||
            !['arrow', 'rectangle', 'freehand'].includes(activeTool)) return;
        const start = position(event);
        gesture = {
            id: event.pointerId, tool: activeTool, start, last: start,
            previous: snapshot(), changed: false,
            color: color.value, width: Number(lineWidth.value)
        };
        canvas.setPointerCapture(event.pointerId);
        updateButtons();
    });

    canvas.addEventListener('pointermove', event => {
        const g = gesture;
        if (!g || event.pointerId !== g.id) return;
        const end = position(event);
        if (g.tool === 'freehand') {
            if (distance(g.last, end) > 0) {
                draw(g, g.last, end);
                g.changed = true;
                g.last = end;
            }
        } else {
            ctx.putImageData(g.previous, 0, 0);
            if (distance(g.start, end) > 2) draw(g, g.start, end);
        }
    });
    canvas.addEventListener('pointerup', event => endGesture(true, event));
    canvas.addEventListener('pointercancel', event => endGesture(false, event));
    canvas.addEventListener('lostpointercapture', event => endGesture(false, event));

    canvas.addEventListener('click', event => {
        if (!ready || activeTool !== 'text' || activeTextInput || gesture) return;
        const point = position(event);
        const rect = canvas.getBoundingClientRect();
        const textColor = color.value;
        const size = Number(fontSize.value);
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = 'Enter text...';
        input.autocomplete = 'off';
        input.spellcheck = false;
        Object.assign(input.style, {
            position: 'fixed', left: `${event.clientX}px`, top: `${event.clientY}px`,
            fontSize: `${size * rect.width / canvas.width}px`,
            fontFamily: 'Arial, sans-serif', color: textColor,
            background: 'rgba(255, 255, 255, 0.9)', border: '1px dashed #888',
            padding: '0', margin: '0', outline: 'none', minWidth: '100px', zIndex: '10000'
        });
        activeTextInput = input;
        document.body.appendChild(input);
        updateButtons();

        function finish(save) {
            if (activeTextInput !== input) return;
            activeTextInput = null;
            const text = input.value;
            input.remove();
            if (save && text.trim()) {
                saveUndoState();
                ctx.save();
                ctx.fillStyle = textColor;
                ctx.font = `${size}px Arial, sans-serif`;
                ctx.textBaseline = 'top';
                ctx.textAlign = 'left';
                ctx.fillText(text, point.x, point.y);
                ctx.restore();
            }
            updateButtons();
        }
        input.addEventListener('keydown', event => {
            if (event.isComposing) return;
            if (event.key === 'Enter' || event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                finish(event.key === 'Enter');
            }
        });
        input.addEventListener('blur', () => finish(true));
        input.focus();
    });

    function createPngBlob() {
        return new Promise((resolve, reject) => {
            canvas.toBlob(result => result ? resolve(result) :
                reject(new Error('PNG generation failed')), 'image/png');
        });
    }

    async function downloadScreenshot() {
        if (!ready || gesture || activeTextInput) return;

        try {
            const blob = await createPngBlob();

            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            const timestamp = new Date().toISOString()
                .replace(/[:.]/g, '-');

            link.href = url;
            link.download = `screenshot-${timestamp}.png`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(url), 1000);

            showStatus('Download started ✓');
        } catch (error) {
            console.error('Download failed:', error);
            showStatus('Download failed', true);
        }
    }

    async function copyScreenshot() {
        if (!ready || copying || gesture || activeTextInput) return;
        copying = true;
        updateButtons();
        try {
            const blob = await createPngBlob();
            await navigator.clipboard.write([
                new ClipboardItem({ 'image/png': blob })
            ]);
            showStatus('Copied to clipboard ✓');
        } catch (error) {
            console.error('Copy failed:', error);
            showStatus('Copy failed', true);
        } finally {
            copying = false;
            updateButtons();
        }
    }

    for (const [id, button] of tools) {
        button.addEventListener('click', () => {
            if (ready && !gesture) selectTool(activeTool === id ? null : id);
        });
    }
    undoButton.addEventListener('click', undo);
    redoButton.addEventListener('click', redo);
    copyButton.addEventListener('click', copyScreenshot);
    downloadButton.addEventListener('click', downloadScreenshot);

    document.addEventListener('keydown', event => {
        if (event.defaultPrevented || event.isComposing) return;
        const target = event.target;
        if (target instanceof HTMLElement &&
            (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) return;
        if (event.key === 'Escape') {
            if (activeTextInput) return;
            endGesture(false);
            selectTool(null);
            return;
        }
        if (!ready || !event.ctrlKey || event.altKey || event.metaKey) return;
        const key = event.key.toLowerCase();
        if (key === 'c' && !event.shiftKey) {
            event.preventDefault();
            void copyScreenshot();
        } else if (key === 'z' && !event.shiftKey) {
            event.preventDefault();
            undo();
        } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
            event.preventDefault();
            redo();
        }
    });

    async function loadScreenshot() {
        try {
            const { screenshot } = await chrome.storage.session.get('screenshot');
            if (!screenshot) {
                showStatus('No screenshot available', true);
                return;
            }
            const image = new Image();
            image.src = screenshot;
            try {
                await image.decode();
            } catch (error) {
                console.error('Image could not be loaded:', error);
                showStatus('Screenshot could not be loaded', true);
                return;
            }
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            ctx.drawImage(image, 0, 0);
            ready = true;
            showStatus('Screenshot captured ✓');
        } catch (error) {
            console.error('Editor error:', error);
            showStatus('Error loading', true);
        } finally {
            updateButtons();
        }
    }

    selectTool(null);
    updateButtons();
    void loadScreenshot();
})();