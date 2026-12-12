/** Home Screen / offline registration. Updates require an explicit button press. */
export async function preparePwa(prepareUpdate:()=>Promise<boolean>=async()=>true) {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  document.documentElement.dataset.displayMode = isStandalone ? 'standalone' : 'browser';
  if (!('serviceWorker' in navigator)) return;
  const banner = document.getElementById('pwa-update');
  const apply = document.querySelector<HTMLButtonElement>('#apply-update');
  let controller=navigator.serviceWorker.controller;
  let registration:ServiceWorkerRegistration|undefined;
  let approvedWorker:ServiceWorker|undefined;
  let reloading=false;
  const reloadIfApproved=()=>{
    if(reloading||!approvedWorker||navigator.serviceWorker.controller!==approvedWorker)return;
    reloading=true;
    window.location.reload();
  };
  const offerUpdate = (worker: ServiceWorker | null) => {
    if (!worker || !banner || !apply) return;
    banner.hidden=false;
    apply.onclick=async()=>{
      apply.disabled=true;
      try{
        if(!await prepareUpdate()||worker.state==='redundant')return;
        if(worker.state==='installed')worker.postMessage({ type:'ACTIVATE_UPDATE' });
        approvedWorker=worker;
        reloadIfApproved();
      }catch(error){
        console.warn('Runegrave could not apply the update:',error);
      }finally{
        if(!approvedWorker)apply.disabled=false;
      }
    };
  };
  const offerWaitingUpdate=(current:ServiceWorkerRegistration)=>{
    const waiting=current.waiting;
    const active=navigator.serviceWorker.controller;
    // A delayed install event can still report the worker that already claimed this page.
    if(active&&waiting!==active)offerUpdate(waiting);
  };
  const refreshUpdateOffer=()=>{
    const previous=controller;
    controller=navigator.serviceWorker.controller;
    if(approvedWorker&&controller===approvedWorker){
      reloadIfApproved();
      return;
    }
    // The first controller belongs to the initial installation. A replacement can
    // arrive from another tab before this page sees the waiting worker.
    if(!previous||!controller||controller===previous){
      if(registration)offerWaitingUpdate(registration);
      return;
    }
    if(approvedWorker){
      approvedWorker=undefined;
      if(apply)apply.disabled=false;
    }
    offerUpdate(registration?.waiting??controller);
  };
  navigator.serviceWorker.addEventListener('controllerchange',refreshUpdateOffer);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)refreshUpdateOffer();
  });
  window.addEventListener('pageshow',event=>{
    if(event.persisted)refreshUpdateOffer();
  });
  try {
    const current = await navigator.serviceWorker.register('./sw.js', { scope:'./' });
    registration=current;
    offerWaitingUpdate(current);
    current.addEventListener('updatefound',()=>{
      const installing=current.installing;
      installing?.addEventListener('statechange',()=>{
        if (installing.state==='installed') offerWaitingUpdate(current);
      });
    });
    // Check for updates on launch, never interrupt a running game.
    void current.update().catch(()=>{});
  } catch (error) {
    console.warn('Runegrave offline installation unavailable:', error);
  }
}
