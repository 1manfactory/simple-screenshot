(() => {
    'use strict';

    const root = document.documentElement;
    const scroller = document.scrollingElement || root;

    const originalPosition = {
        x: window.scrollX,
        y: window.scrollY
    };

    const originalStyles = [];

    function overrideStyle(element, property, value) {
        originalStyles.push({
            element,
            property,
            value: element.style.getPropertyValue(property),
            priority: element.style.getPropertyPriority(property)
        });

        element.style.setProperty(property, value, 'important');
    }

    overrideStyle(root, 'scroll-behavior', 'auto');
    overrideStyle(root, 'scroll-snap-type', 'none');
    overrideStyle(root, 'scrollbar-width', 'none');

    if (scroller !== root) {
        overrideStyle(scroller, 'scroll-behavior', 'auto');
        overrideStyle(scroller, 'scroll-snap-type', 'none');
    }

    const fixedElements = [];

    for (const element of document.querySelectorAll('*')) {
        const position = window.getComputedStyle(element).position;

        if (position === 'sticky') {
            overrideStyle(element, 'position', 'relative');
            overrideStyle(element, 'top', 'auto');
            overrideStyle(element, 'bottom', 'auto');
            overrideStyle(element, 'left', 'auto');
            overrideStyle(element, 'right', 'auto');
        }

        if (position === 'fixed') {
            fixedElements.push(element);
        }
    }

    function hideFixedElements() {
        for (const element of fixedElements) {
            overrideStyle(element, 'visibility', 'hidden');
        }
    }


    function getPageInfo() {
        return {
            width: scroller.scrollWidth,
            height: scroller.scrollHeight,
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            devicePixelRatio: window.devicePixelRatio,
            scrollX: window.scrollX,
            scrollY: window.scrollY
        };
    }

    async function scrollToPosition(x, y) {
        window.scrollTo({
            left: x,
            top: y,
            behavior: 'instant'
        });

        await new Promise(resolve => {
            requestAnimationFrame(() => {
                requestAnimationFrame(resolve);
            });
        });

        return getPageInfo();
    }

    function cleanup() {

        window.scrollTo({
            left: originalPosition.x,
            top: originalPosition.y,
            behavior: 'instant'
        });

        for (const style of originalStyles.reverse()) {
            if (style.value) {
                style.element.style.setProperty(
                    style.property,
                    style.value,
                    style.priority
                );
            } else {
                style.element.style.removeProperty(
                    style.property
                );
            }
        }

        chrome.runtime.onMessage.removeListener(onMessage);
    }

    function onMessage(message, sender, sendResponse) {
        switch (message.type) {
            case 'fullPageInfo':
                sendResponse(getPageInfo());
                return false;

            case 'fullPageScroll':
                scrollToPosition(message.x, message.y)
                    .then(sendResponse)
                    .catch(error => {
                        sendResponse({
                            error: error.message
                        });
                    });

                return true;

            case 'fullPageHideFixed':
                hideFixedElements();
                sendResponse({ success: true });
                return false;

            case 'fullPageCleanup':
                cleanup();
                sendResponse({ success: true });
                return false;

            default:
                return false;
        }
    }

    chrome.runtime.onMessage.addListener(onMessage);
})();
