
'use strict';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type !== 'captureSelectedArea') {
        return;
    }

    captureSelectedArea(message.area, sender.tab)
        .then(() => sendResponse({ success: true }))
        .catch(error => {
            console.error('Selected area capture failed:', error);
            sendResponse({
                success: false,
                error: error.message
            });
        });

    return true;
});

async function captureSelectedArea(area, sourceTab) {
    if (!sourceTab) {
        throw new Error('Source tab unavailable');
    }

    const tab = await chrome.tabs.get(sourceTab.id);

    if (!tab.active) {
        throw new Error('Source tab is no longer active');
    }

    const image = await chrome.tabs.captureVisibleTab(
        sourceTab.windowId,
        { format: 'png' }
    );

    const response = await fetch(image);
    const bitmap = await createImageBitmap(await response.blob());

    const scaleX = bitmap.width / area.viewportWidth;
    const scaleY = bitmap.height / area.viewportHeight;

    const x = Math.max(0, Math.round(area.x * scaleX));
    const y = Math.max(0, Math.round(area.y * scaleY));

    const width = Math.min(
        bitmap.width - x,
        Math.round(area.width * scaleX)
    );

    const height = Math.min(
        bitmap.height - y,
        Math.round(area.height * scaleY)
    );

    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');

    ctx.drawImage(
        bitmap,
        x, y, width, height,
        0, 0, width, height
    );

    bitmap.close();

    const blob = await canvas.convertToBlob({
        type: 'image/png'
    });

    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';

    for (let i = 0; i < bytes.length; i += 8192) {
        binary += String.fromCodePoint(...bytes.subarray(i, i + 8192));
    }

    const screenshot = 'data:image/png;base64,' + btoa(binary);

    await chrome.storage.session.set({ screenshot });

    await chrome.tabs.create({
        url: chrome.runtime.getURL('editor/editor.html'),
        index: sourceTab.index + 1,
        openerTabId: sourceTab.id
    });
}
