document.getElementById('visible').addEventListener('click', async () => {
    try {
        const [sourceTab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        const image = await chrome.tabs.captureVisibleTab(
            sourceTab.windowId,
            { format: 'png' }
        );

        await chrome.storage.session.set({
            screenshot: image
        });

        await chrome.tabs.create({
            url: chrome.runtime.getURL('editor/editor.html'),
            index: sourceTab.index + 1
        });

        window.close();
    } catch (error) {
        console.error('Screenshot capture failed:', error);
    }
});