/* RUNEGRAVE offline shell v0.40. New builds wait for player-approved refresh. */
const CACHE_NAME = 'runegrave-shell-v0.88.3';
const ASSETS = [
  './', './index.html', './styles.css', './js/main.js',
  './js/core/version.js', './js/core/rng.js', './js/core/ids.js', './js/content/realmCatalog.js', './js/content/relicRegistry.js', './js/content/ashenRelics.js', './js/content/sourceRelics.js', './js/content/elementalRelics.js', './js/content/projectileRelics.js', './js/content/transformations.js', './js/content/challenges.js', './js/content/challengeRelics.js', './js/content/synergyRelics.js', './js/content/bossCatalog.js', './js/content/characters.js', './js/content/deepEnemies.js', './js/content/checkpointEnemies.js', './js/content/muspelEnemies.js', './js/content/jotunEnemies.js', './js/content/helExpansionEnemies.js', './js/content/celestialEnemies.js', './js/content/serpentEnemies.js', './js/content/checkpointBosses.js', './js/content/muspelBosses.js', './js/content/jotunBosses.js', './js/content/celestialBosses.js', './js/content/serpentBosses.js',
  './js/scene/sagaFloorFrieze.js', './js/scene/sagaThresholdReliefs.js', './js/scene/sagaVaultCanopies.js', './js/scene/wayfarerHurtInk.js', './js/scene/wardenUnboundInk.js', './js/scene/sagaRecoveryInk.js', './js/scene/sagaFootfalls.js', './js/scene/woundSigilInk.js', './js/scene/sagaImpactFractures.js', './js/scene/sagaBodyLanguage.js', './js/scene/sagaPillarRelief.js', './js/scene/sagaWeaponAtlas.js', './js/scene/sagaExpression.js', './js/scene/sagaGateArt.js', './js/scene/chronicleFloor.js', './js/scene/kineticInk.js', './js/scene/pixelSpriteAtlas.js', './js/scene/eddicCornice.js', './js/scene/ageStoneArt.js', './js/scene/sagaArtwork.js', './js/scene/stage.js', './js/scene/chamberAmbience.js', './js/scene/vaultDepthArt.js', './js/scene/wayfarerFrameArt.js', './js/scene/heroActionSilhouette.js', './js/enemies/attackPoseFrames.js', './js/enemies/strikeSilhouettes.js', './js/scene/wayfarerProfileArt.js', './js/enemies/hostileProjectileArt.js', './js/enemies/sagaFlightRunes.js', './js/platform/firstRunGuide.js', './js/combat/soulbolts.js', './js/combat/characterTactics.js', './js/combat/elements.js', './js/combat/projectileRules.js', './js/combat/runeBomb.js', './js/health/mortalHearts.js', './js/health/protection.js', './js/health/heartPickups.js', './js/health/emberTrial.js', './js/enemies/encounters.js', './js/enemies/attackLaneInk.js', './js/enemies/ritualWarningInk.js', './js/run/firstSoul.js', './js/run/floorGraph.js', './js/run/floorDoors.js', './js/run/roomGeometry.js', './js/run/encounterSelection.js', './js/scene/chamberScenery.js', './js/scene/midgardArt.js', './js/scene/niflheimArt.js', './js/run/niflheimChambers.js', './js/health/frost.js', './js/health/forgeHazards.js', './js/health/muspelHeat.js', './js/health/jotunHazards.js', './js/scene/svartalfheimArt.js', './js/scene/muspelheimArt.js', './js/scene/jotunheimArt.js', './js/run/svartalfheimChambers.js', './js/scene/forestArt.js', './js/run/forestChambers.js', './js/run/helChambers.js', './js/run/asgardChambers.js', './js/run/specialChambers.js', './js/scene/specialChamberArt.js', './js/content/specialRelics.js', './js/content/sagaRelics.js', './js/content/familiars.js', './js/run/familiarSquad.js', './js/scene/familiarArt.js', './js/content/helRelics.js', './js/content/patronRelics.js', './js/content/rareRelics.js', './js/content/expandedRelics.js', './js/content/muspelRelics.js', './js/content/jotunRelics.js', './js/content/celestialRelics.js', './js/content/serpentRelics.js', './js/content/standardHeroRelics.js', './js/content/deeperOathRelics.js', './js/content/realityRelics.js', './js/content/asgardRelics.js', './js/health/helHazards.js', './js/health/asgardHazards.js', './js/scene/helArt.js', './js/scene/asgardArt.js', './js/scene/serpentArt.js', './js/scene/realityArt.js', './js/health/forestHazards.js', './js/run/wayfinding.js', './js/run/relicImpact.js', './js/run/relicEffects.js', './js/run/relicSynergies.js', './js/run/relicPools.js', './js/run/economy.js', './js/run/patrons.js', './js/run/sacrificeAltar.js', './js/run/artifactQuest.js', './js/run/einherjar.js', './js/run/rareRooms.js', './js/run/checkpointChambers.js', './js/run/muspelChambers.js', './js/run/jotunGate.js', './js/run/helSurety.js', './js/run/deeperOaths.js', './js/run/realityLoom.js', './js/run/celestialSanctuary.js', './js/run/serpentFlow.js', './js/run/serpentChambers.js', './js/run/jotunChambers.js', './js/run/floorConditions.js', './js/run/transformations.js', './js/run/challengeFloor.js', './js/scene/transformationArt.js', './js/platform/floorChart.js', './js/run/loadout.js', './js/run/consumables.js', './js/run/campaign.js', './js/run/routeGraph.js', './js/run/codex.js', './js/platform/sagaCodex.js', './js/run/ashChambers.js', './js/scene/brynjaArt.js', './js/scene/fracturedShieldArt.js', './js/scene/characterArt.js', './js/run/chamberProps.js', './js/scene/destructibleArt.js', './js/scene/loadoutArt.js', './js/run/sagaEarnedRelicSeals.js', './js/run/relicBattleArt.js', './js/scene/relicInk.js', './js/scene/routeArt.js', './js/scene/doorArt.js', './js/scene/familyArt.js', './js/scene/landmarkArt.js', './js/platform/relicDiscovery.js', './js/run/lootArt.js', './js/run/supplies.js', './js/scene/supplyArt.js', './js/run/sagaPlinthArt.js', './js/run/relicCrests.js', './js/enemies/enemyArt.js', './js/enemies/bossArt.js', './js/enemies/deepEnemyArt.js', './js/enemies/checkpointEnemyArt.js', './js/enemies/checkpointBossArt.js', './js/enemies/enemyRanks.js', './js/enemies/enemyTactics.js', './js/enemies/visualMotion.js', './js/enemies/warningClarity.js', './js/health/healthArt.js', './js/combat/sagaImpactCarvings.js', './js/combat/sagaSoulboltRuneInk.js', './js/combat/sagaPracticeCarvings.js', './js/combat/combatArt.js', './js/physics/world.js', './js/physics/fixedStep.js', './js/scene/wayfarerMotion.js', './js/scene/familyTrim.js', './js/scene/familyRelief.js', './js/scene/roomHeraldry.js', './js/scene/roomReliefs.js', './js/scene/threatReadout.js', './js/scene/motionTrails.js', './js/scene/sagaDeathRites.js', './js/scene/sagaVitalRunes.js', './js/enemies/sagaCastWards.js', './js/scene/combatFeedback.js', './js/enemies/gestureArt.js', './js/scene/sagaWayfarerOathstaff.js', './js/scene/sanctuaryArt.js', './js/scene/chamberSetpieces.js', './js/scene/wayfarerEmblems.js', './js/enemies/armorAccents.js', './js/platform/pwa.js', './js/platform/saveController.js', './js/platform/runSaves.js', './js/run/runSnapshot.js', './js/input/vector.js', './js/input/twinStick.js', './js/input/standardGamepad.js',
  './js/content/deepRealmBosses.js', './js/content/deepRealmEnemies.js', './js/content/deepRealmRelics.js', './js/enemies/deepRealmBossArt.js', './js/enemies/deepRealmEnemyArt.js', './js/run/deepRealmChambers.js', './js/run/heroSystems.js', './js/run/foretelling.js', './js/run/runeSalvage.js', './js/run/fracturedHeroes.js', './js/run/fracturedRunes.js', './js/run/fracturedCovenants.js', './js/run/ashRite.js', './js/run/giantHammer.js', './js/run/localCoop.js', './js/content/crownGuardians.js', './js/content/crownRelics.js', './js/run/crownChambers.js', './js/scene/crownArt.js', './js/run/firstThread.js', './js/content/threadGuardians.js', './js/content/threadRelics.js', './js/content/fateboundBosses.js', './js/run/fatebound.js', './js/run/unwrittenChambers.js', './js/content/unwrittenGuardians.js', './js/content/unwrittenRelics.js', './js/scene/unwrittenArt.js', './js/scene/localCoopStage.js', './js/content/fracturedRelics.js',
  './js/content/eliteEnemies.js', './js/content/eliteBosses.js', './js/enemies/eliteEnemyArt.js', './js/enemies/eliteBossArt.js', './js/run/eliteChambers.js',
  './js/content/hoardBosses.js', './js/content/hoardRelics.js', './js/content/brokenFatesRelics.js', './js/run/hoardTrials.js', './js/run/wyrdWell.js',
  './js/content/talismans.js', './js/run/talismanEffects.js',
  './js/content/forgedActives.js', './js/content/forgedRelics.js', './js/content/forgedSynergies.js', './js/content/lastSagaRelics.js', './js/content/lastSagaSynergies.js',
  './js/content/finalEnemies.js', './js/run/finalChambers.js', './js/scene/finalEnemyArt.js', './js/platform/enemyCues.js',
  './js/content/finalGuardians.js', './js/run/guardianSources.js', './js/scene/finalGuardianArt.js',
  './js/run/chamberLibrary.js',
  './js/scene/descentArt.js',
  './js/content/lastTrials.js',
  './art/world-tree.svg', './art/rootvault-cover.webp', './art/realm-stone.webp', './art/realm-wild.webp', './art/realm-floors.webp', './manifest.webmanifest',
  './icons/runegrave-180.png', './icons/runegrave-192.png', './icons/runegrave-512.png'
];
const RELEASE_QUERY = `?build=${CACHE_NAME}`;
const ENTRY_SCRIPT = '<script type="module" src="./js/main.js"></script>';

function releaseUrl(file, scope){
  const url=new URL(file,scope);
  url.search=RELEASE_QUERY;
  return url.href;
}

async function releaseShell(response,scope){
  if(!response.ok||!response.headers.get('Content-Type')?.includes('text/html'))return response;
  const html=await response.clone().text();
  if(!html.includes(ENTRY_SCRIPT))return response;
  // Give every module a release-specific browser URL. A second tab can keep
  // fresh HTTP copies of older dependencies even after its worker has changed.
  const imports=Object.fromEntries(ASSETS.filter(file=>file.startsWith('./js/')).map(file=>[
    new URL(file,scope).href,releaseUrl(file,scope)
  ]));
  const entry=`<script type="importmap">${JSON.stringify({imports})}</script><script type="module" src="${releaseUrl('./js/main.js',scope)}"></script>`;
  const content=html.replace(ENTRY_SCRIPT,entry).replace('href="./styles.css"',`href="${releaseUrl('./styles.css',scope)}"`);
  const headers=new Headers(response.headers);
  for(const name of ['Content-Encoding','Content-Length','ETag','Last-Modified'])headers.delete(name);
  headers.set('Cache-Control','no-store');
  return new Response(content,{headers,status:response.status,statusText:response.statusText});
}

self.addEventListener('install', (event) => {
  // A new worker must fetch the release even while the previous assets are fresh in the HTTP cache.
  const releaseRequest = (file) => new Request(new URL(file, self.registration.scope), { cache:'reload' });
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS.map(releaseRequest))));
  // Intentional: never force an open game tab to reload during a future run.
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('runegrave-shell-') && key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', (event) => {
  if (event.data?.type === 'ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const navigation=req.mode==='navigate';
    let key=req;
    if(url.search===RELEASE_QUERY){url.search='';key=url.href;}
    const cached=await cache.match(key,{ignoreSearch:navigation});
    if(cached)return navigation?releaseShell(cached,scope):cached;
    try {
      const response = await fetch(req);
      if(response.ok&&response.type!=='opaque')await cache.put(key,response.clone());
      return navigation?releaseShell(response,scope):response;
    } catch (error) {
      if(navigation){
        const offline = await cache.match(new URL('./index.html', scope));
        if(offline)return releaseShell(offline,scope);
      }
      throw error;
    }
  })());
});
