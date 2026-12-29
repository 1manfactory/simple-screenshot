'use strict';



function updateProgress(state) {
    if (!state) {
        return;
    }

    if (state.error) {
        document.getElementById('status').textContent =
            state.error;

        document.getElementById('progress').style.display =
            'none';

        document.getElementById('details').style.display =
            'none';

        const button = document.getElementById('cancel');

        button.textContent = 'Close';
        button.disabled = false;
        button.dataset.mode = 'close';

        return;
    }

    const { completed, total } = state;

    const percent = total > 0
        ? Math.round(completed / total * 100)
        : 0;

    document.getElementById('progress').value = percent;

    document.getElementById('counter').textContent =
        `Screenshot ${completed} of ${total}`;

    document.getElementById('percent').textContent =
        `${percent}%`;

    document.getElementById('status').textContent =
        completed === total && total > 0
            ? 'Processing screenshot…'
            : 'Capturing full page…';
}

chrome.storage.onChanged.addListener((changes, area) => {

    if (area === 'session' && changes.fullPageProgress) {
        updateProgress(changes.fullPageProgress.newValue);
    }
});

chrome.storage.session.get('fullPageProgress')
    .then(result => {
        updateProgress(result.fullPageProgress);
    })
    .catch(error => {
        document.getElementById('status').textContent =
            error.message;
    });

async function cancelCapture() {
    if (document.getElementById('cancel').dataset.mode === 'close') {
        window.close();
        return;
    }

    document.getElementById('cancel').disabled = true;

    document.getElementById('status').textContent =
        'Cancelling…';

    await chrome.runtime.sendMessage({
        type: 'cancelFullPageCapture'
    });
}

document.getElementById('cancel').addEventListener(
    'click',
    cancelCapture
);

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        event.preventDefault();
        cancelCapture();
    }
});

window.addEventListener('blur', async () => {
    const button = document.getElementById('cancel');

    if (button.dataset.mode === 'close') {
        window.close();
        return;
    }

    try {
        const currentWindow = await chrome.windows.getCurrent();

        await chrome.windows.update(currentWindow.id, {
            focused: true
        });
    } catch (error) {
        console.error('Progress window focus failed:', error);
    }
});