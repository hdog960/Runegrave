/** Home Screen / offline registration. Updates require an explicit button press. */
export async function preparePwa(prepareUpdate = async () => true) {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    document.documentElement.dataset.displayMode = isStandalone ? 'standalone' : 'browser';
    if (!('serviceWorker' in navigator))
        return;
    const banner = document.getElementById('pwa-update');
    const apply = document.querySelector('#apply-update');
    let controller = navigator.serviceWorker.controller;
    let registration;
    let approvedWorker;
    let reloading = false;
    const reloadIfApproved = () => {
        if (reloading || !approvedWorker || navigator.serviceWorker.controller !== approvedWorker)
            return;
        reloading = true;
        window.location.reload();
    };
    const offerUpdate = (worker) => {
        if (!worker || !banner || !apply)
            return;
        banner.hidden = false;
        apply.onclick = async () => {
            apply.disabled = true;
            try {
                if (!await prepareUpdate() || worker.state === 'redundant')
                    return;
                if (worker.state === 'installed')
                    worker.postMessage({ type: 'ACTIVATE_UPDATE' });
                approvedWorker = worker;
                reloadIfApproved();
            }
            catch (error) {
                console.warn('Runegrave could not apply the update:', error);
            }
            finally {
                if (!approvedWorker)
                    apply.disabled = false;
            }
        };
    };
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        const previous = controller;
        controller = navigator.serviceWorker.controller;
        if (approvedWorker && controller === approvedWorker) {
            reloadIfApproved();
            return;
        }
        // The first controller belongs to the initial installation. A replacement can
        // arrive from another tab before this page sees the waiting worker.
        if (!previous || !controller || controller === previous)
            return;
        if (approvedWorker) {
            approvedWorker = undefined;
            if (apply)
                apply.disabled = false;
        }
        offerUpdate(registration?.waiting ?? controller);
    });
    try {
        const current = await navigator.serviceWorker.register('./sw.js', { scope: './' });
        registration = current;
        if (current.waiting && navigator.serviceWorker.controller)
            offerUpdate(current.waiting);
        current.addEventListener('updatefound', () => {
            const installing = current.installing;
            installing?.addEventListener('statechange', () => {
                if (installing.state === 'installed' && navigator.serviceWorker.controller)
                    offerUpdate(current.waiting);
            });
        });
        // Check for updates on launch, never interrupt a running game.
        void current.update().catch(() => { });
    }
    catch (error) {
        console.warn('Runegrave offline installation unavailable:', error);
    }
}
