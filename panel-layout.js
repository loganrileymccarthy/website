// Panel deck resizing: drag handles, double-click reset, and arrow-key resizing.
const deck = document.getElementById('panelDeck');

if (deck) {
    const panels = [...deck.querySelectorAll('.panel')];
    const resizers = [...deck.querySelectorAll('.panel-resizer')];
    const defaultGrows = panels.map(panel => panel.style.getPropertyValue('--panel-grow') || '1');
    const MIN_PANEL_WIDTH = 140;

    function updateSizeLabels() {
        const deckWidth = deck.getBoundingClientRect().width;
        if (!deckWidth) return;

        panels.forEach(panel => {
            const label = panel.querySelector('.panel-size');
            if (!label) return;
            const width = panel.getBoundingClientRect().width;
            label.textContent = `${Math.round(width)}px · ${(width / deckWidth * 100).toFixed(1)}%`;
        });
    }

    function resetWidths() {
        panels.forEach((panel, index) => {
            panel.style.setProperty('--panel-grow', defaultGrows[index]);
        });
    }

    function resizePair(left, right, delta) {
        const widths = panels.map(panel => panel.getBoundingClientRect().width);
        const leftIndex = panels.indexOf(left);
        const pairWidth = widths[leftIndex] + widths[leftIndex + 1];
        const minWidth = Math.min(MIN_PANEL_WIDTH, pairWidth / 2);

        panels.forEach((panel, index) => {
            panel.style.setProperty('--panel-grow', widths[index]);
        });

        const nextLeft = Math.min(Math.max(widths[leftIndex] + delta, minWidth), pairWidth - minWidth);
        left.style.setProperty('--panel-grow', nextLeft);
        right.style.setProperty('--panel-grow', pairWidth - nextLeft);
    }

    let dragState = null;

    resizers.forEach(resizer => {
        const left = resizer.previousElementSibling;
        const right = resizer.nextElementSibling;

        resizer.addEventListener('pointerdown', event => {
            if (event.button !== 0 || !left || !right) return;

            const widths = panels.map(panel => panel.getBoundingClientRect().width);
            const leftIndex = panels.indexOf(left);
            const pairWidth = widths[leftIndex] + widths[leftIndex + 1];

            panels.forEach((panel, index) => {
                panel.style.setProperty('--panel-grow', widths[index]);
            });

            dragState = {
                resizer,
                left,
                right,
                pointerId: event.pointerId,
                startX: event.clientX,
                leftWidth: widths[leftIndex],
                pairWidth
            };

            resizer.setPointerCapture(event.pointerId);
            resizer.classList.add('is-dragging');
            document.body.classList.add('is-resizing');
            event.preventDefault();
        });

        resizer.addEventListener('pointermove', event => {
            if (!dragState || dragState.pointerId !== event.pointerId) return;

            const delta = event.clientX - dragState.startX;
            const minWidth = Math.min(MIN_PANEL_WIDTH, dragState.pairWidth / 2);
            const nextLeft = Math.min(
                Math.max(dragState.leftWidth + delta, minWidth),
                dragState.pairWidth - minWidth
            );

            dragState.left.style.setProperty('--panel-grow', nextLeft);
            dragState.right.style.setProperty('--panel-grow', dragState.pairWidth - nextLeft);
        });

        function endDrag(event) {
            if (!dragState || dragState.pointerId !== event.pointerId) return;
            if (resizer.hasPointerCapture(event.pointerId)) {
                resizer.releasePointerCapture(event.pointerId);
            }
            resizer.classList.remove('is-dragging');
            document.body.classList.remove('is-resizing');
            dragState = null;
        }

        resizer.addEventListener('pointerup', endDrag);
        resizer.addEventListener('pointercancel', endDrag);
        resizer.addEventListener('dblclick', resetWidths);

        resizer.addEventListener('keydown', event => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            if (!left || !right) return;
            event.preventDefault();
            resizePair(left, right, event.key === 'ArrowLeft' ? -20 : 20);
        });
    });

    const sizeObserver = new ResizeObserver(updateSizeLabels);
    panels.forEach(panel => sizeObserver.observe(panel));
    updateSizeLabels();
}
