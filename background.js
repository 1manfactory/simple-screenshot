
'use strict';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'captureFullPage') {
        captureFullPage(message.tabId).catch(error => {
            console.error('Full page capture failed:', error);
        });

        sendResponse({ success: true });
        return false;
    }

    if (message.type === 'captureSelectedArea') {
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
    }

    return false;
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

    const screenshot = await blobToDataURL(blob);

    await chrome.storage.session.set({ screenshot });

    await chrome.tabs.create({
        url: chrome.runtime.getURL('editor/editor.html'),
        index: sourceTab.index + 1,
        openerTabId: sourceTab.id
    });
}

async function blobToDataURL(blob) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';

    for (let i = 0; i < bytes.length; i += 8192) {
        binary += String.fromCodePoint(
            ...bytes.subarray(i, i + 8192)
        );
    }

    return `data:${blob.type};base64,${btoa(binary)}`;
}


let fullPageCaptureRunning = false;

async function captureFullPage(tabId) {
    if (fullPageCaptureRunning) {
        throw new Error('A capture is already running');
    }

    fullPageCaptureRunning = true;

    let injected = false;
    let screenshot;

    try {
        const sourceTab = await chrome.tabs.get(tabId);

        await chrome.scripting.executeScript({
            target: { tabId },
            files: ['/capture/fullpage.js']
        });

        injected = true;

        const page = await chrome.tabs.sendMessage(tabId, {
            type: 'fullPageInfo'
        });

        const maxPixels = 64000000;
        const maxDimension = 16384;

        let canvas;
        let ctx;
        let scaleX;
        let scaleY;

        const totalCaptures =
            Math.ceil(page.width / page.viewportWidth) *
            Math.ceil(page.height / page.viewportHeight);

        let completedCaptures = 0;

        await chrome.action.setBadgeBackgroundColor({
            color: '#2563eb',
            tabId
        });

        await chrome.action.setBadgeText({
            text: '0%',
            tabId
        });

        for (let y = 0; y < page.height; y += page.viewportHeight) {
            for (let x = 0; x < page.width; x += page.viewportWidth) {

                const position = await chrome.tabs.sendMessage(tabId, {
                    type: 'fullPageScroll',
                    x,
                    y
                });

                if (position.error) {
                    throw new Error(position.error);
                }

                // Allow rendering and respect capture rate limits.
                await new Promise(resolve => setTimeout(resolve, 600));

                const currentTab = await chrome.tabs.get(tabId);

                if (!currentTab.active) {
                    throw new Error('Source tab is no longer active');
                }

                const state = await chrome.tabs.sendMessage(tabId, {
                    type: 'fullPageProgressVisibility',
                    visible: false
                });

                const image = await chrome.tabs.captureVisibleTab(
                    sourceTab.windowId,
                    { format: 'png' }
                );

                const response = await fetch(image);
                const bitmap = await createImageBitmap(
                    await response.blob()
                );

                try {
                    if (!canvas) {
                        scaleX = bitmap.width / page.viewportWidth;
                        scaleY = bitmap.height / page.viewportHeight;

                        const width = Math.round(page.width * scaleX);
                        const height = Math.round(page.height * scaleY);

                        if (
                            width > maxDimension ||
                            height > maxDimension ||
                            width * height > maxPixels
                        ) {
                            throw new Error(
                                `Page is too large to capture: ${width} × ${height} px ` +
                                `(${(width * height / 1000000).toFixed(2)} MP), ` +
                                `scale: ${scaleX.toFixed(2)} × ${scaleY.toFixed(2)}`
                            );
                        }

                        canvas = new OffscreenCanvas(width, height);
                        ctx = canvas.getContext('2d');
                    }

                    const targetX = Math.round(x * scaleX);
                    const targetY = Math.round(y * scaleY);

                    const sourceX = Math.round(
                        (x - position.scrollX) * scaleX
                    );

                    const sourceY = Math.round(
                        (y - position.scrollY) * scaleY
                    );

                    const width = Math.min(
                        bitmap.width - sourceX,
                        canvas.width - targetX
                    );

                    const height = Math.min(
                        bitmap.height - sourceY,
                        canvas.height - targetY
                    );

                    if (width > 0 && height > 0) {
                        ctx.drawImage(
                            bitmap,
                            sourceX,
                            sourceY,
                            width,
                            height,
                            targetX,
                            targetY,
                            width,
                            height
                        );
                    }
                } finally {
                    bitmap.close();
                }
                if (x === 0 && y === 0) {
                    await chrome.tabs.sendMessage(tabId, {
                        type: 'fullPageHideFixed'
                    });
                }
                completedCaptures++;

                const progress = Math.round(
                    completedCaptures / totalCaptures * 100
                );

                await chrome.action.setBadgeText({
                    text: `${progress}%`,
                    tabId
                });

            }
        }

        if (!canvas) {
            throw new Error('No screenshot captured');
        }

        const blob = await canvas.convertToBlob({
            type: 'image/png'
        });

        screenshot = await blobToDataURL(blob);

    } finally {
        if (injected) {
            try {
                await chrome.tabs.sendMessage(tabId, {
                    type: 'fullPageCleanup'
                });
            } catch (error) {
                console.error('Page cleanup failed:', error);
            }
        }

        try {
            await chrome.action.setBadgeText({
                text: '',
                tabId
            });
        } catch (error) {
            console.error('Badge cleanup failed:', error);
        }

        fullPageCaptureRunning = false;
    }

    const sourceTab = await chrome.tabs.get(tabId);

    await chrome.storage.session.set({ screenshot });

    await chrome.tabs.create({
        url: chrome.runtime.getURL('editor/editor.html'),
        index: sourceTab.index + 1,
        openerTabId: sourceTab.id
    });
}
