'use strict';



function updateProgress(state) {
    if (!state) {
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