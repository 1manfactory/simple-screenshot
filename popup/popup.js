document.getElementById('version').textContent =
    `Version ${chrome.runtime.getManifest().version}`;

async function captureScreenshot() {
    const [sourceTab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    const image = await chrome.tabs.captureVisibleTab(
        sourceTab.windowId,
        { format: 'png' }
    );

    return { sourceTab, image };
}

document.getElementById('visible').addEventListener('click', async () => {
    try {
        const { sourceTab, image } = await captureScreenshot();

        await chrome.storage.session.set({
            screenshot: image
        });

        await chrome.tabs.create({
            url: chrome.runtime.getURL('editor/editor.html'),
            index: sourceTab.index + 1,
            openerTabId: sourceTab.id
        });

        window.close();
    } catch (error) {
        console.error('Screenshot capture failed:', error);
    }
});

document.getElementById('copy').addEventListener('click', async () => {
    try {
        const imagePromise = captureScreenshot()
            .then(({ image }) => fetch(image))
            .then(response => response.blob());

        await navigator.clipboard.write([
            new ClipboardItem({
                'image/png': imagePromise
            })
        ]);

        window.close();
    } catch (error) {
        console.error('Screenshot copy failed:', error);
        document.querySelector('#copy .button-title').textContent =
            'Copy failed';
    }
});

document.getElementById('selected').addEventListener('click', async () => {
    try {
        const [sourceTab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        await chrome.scripting.executeScript({
            target: {
                tabId: sourceTab.id
            },
            files: ['/capture/selection.js']
        });

        window.close();
    } catch (error) {
        console.error('Area selection failed:', error);
        document.querySelector('#selected .button-title').textContent =
            'Selection unavailable';
    }
});

document.getElementById('full').addEventListener('click', async () => {
    try {
        const [sourceTab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        await chrome.runtime.sendMessage({
            type: 'captureFullPage',
            tabId: sourceTab.id
        });

        window.close();
    } catch (error) {
        console.error('Full page capture failed:', error);
        document.querySelector('#full .button-title').textContent =
            'Capture failed';
    }
});