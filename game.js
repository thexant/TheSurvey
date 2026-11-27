/* The Survey — a self-contained, offline-friendly exploration game. */
(() => {
  'use strict';

  const SAVE_KEY = 'the-survey-save-v1';
  const MAP_ID_MAX = 511;
  const MAX_WORLDS = 500;
  const $ = id => document.getElementById(id);
  const BIOMES = [
    {id:'moor_baseplanet',name:'Lowland Grasslands',group:'temperate',color:'#bdc89b',mat:3,data:1,fuel:1,harsh:1,desc:'Broad grasses and sheltered valleys make this an inviting world for new settlements.'},
    {id:'moor_tundra',name:'Frost Heath',group:'cold',color:'#a4bac1',mat:2,data:2,fuel:1,harsh:2,desc:'Wind-scoured plateaus and hardy ground cover survive long frozen seasons.'},
    {id:'arctic_glacier_base',name:'Glacial Shelf',group:'cold',color:'#a7d9e3',mat:1,data:3,fuel:1,harsh:4,desc:'Immense ice shelves preserve a long geological record. Habitation takes considerable work.'},
    {id:'arctic_glacier_coldrocky',name:'Coldstone Ridge',group:'cold',color:'#9fbacb',mat:3,data:2,fuel:1,harsh:3,desc:'Jagged stone and blue ice reveal plentiful exposed mineral layers.'},
    {id:'moor_arid',name:'Sunbaked Uplands',group:'arid',color:'#cb9b79',mat:2,data:2,fuel:2,harsh:3,desc:'Wide, heat-split highlands reward careful site selection and dependable power systems.'},
    {id:'moor_red',name:'Ferric Steppe',group:'arid',color:'#bc818d',mat:2,data:4,fuel:1,harsh:3,desc:'Iron-rich red terrain and unusual electrical storms attract scientific teams.'},
    {id:'sandy_base',name:'Windblown Dunes',group:'arid',color:'#d8b780',mat:2,data:1,fuel:3,harsh:3,desc:'Moving dune fields cover an ancient basin with strong potential for energy production.'},
    {id:'sandy_acid',name:'Corrosive Flats',group:'arid',color:'#b7af7f',mat:4,data:2,fuel:1,harsh:4,desc:'Chemically harsh plains conceal rich deposits beneath an unforgiving surface.'},
    {id:'sandy_mineral',name:'Saltstone Desert',group:'arid',color:'#d0ab93',mat:4,data:1,fuel:1,harsh:3,desc:'Mineral ridges rise above long salt flats, providing a strong foundation for industry.'},
    {id:'sandy_spiky',name:'Stone Spires',group:'arid',color:'#b69783',mat:4,data:2,fuel:1,harsh:3,desc:'Tall rock columns and narrow passes expose old and valuable ore seams.'},
    {id:'sandy_moon',name:'Barren Satellite',group:'cold',color:'#a3aab4',mat:3,data:3,fuel:1,harsh:4,desc:'Silent craters and powdery plains make field research rewarding but life difficult.'},
    {id:'swamp_base',name:'Floodplain Marsh',group:'lush',color:'#78a995',mat:2,data:3,fuel:2,harsh:2,desc:'Broad wetlands and inland seas support rich and varied life.'},
    {id:'swamp_haunted',name:'Shadow Fen',group:'lush',color:'#769ea4',mat:2,data:4,fuel:2,harsh:3,desc:'Low light and persistent mist conceal an intricate ecosystem.'},
    {id:'deciduous_base',name:'Seasonal Woodlands',group:'lush',color:'#88bb79',mat:3,data:2,fuel:1,harsh:1,desc:'Gentle woodland, changing seasons and fertile soil suit growing communities.'},
    {id:'deciduous_autumn',name:'Copperwood',group:'lush',color:'#d6aa75',mat:2,data:3,fuel:1,harsh:1,desc:'Copper and gold canopies surround sheltered rivers and productive lowlands.'},
    {id:'deciduous_fall',name:'Russet Woods',group:'lush',color:'#b88761',mat:3,data:2,fuel:1,harsh:2,desc:'Ochre and red-leaved groves spread across shallow streams, rocky hills and thick carpets of fallen leaves.'},
    {id:'oasis_base',name:'Oasis Scrublands',group:'arid',color:'#d2b383',mat:2,data:2,fuel:3,harsh:2,desc:'Rare freshwater pockets interrupt a mostly dry landscape, inviting careful settlement.'},
    {id:'primordial_base',name:'Primeval Canopy',group:'lush',color:'#77c3a2',mat:3,data:4,fuel:1,harsh:3,desc:'Towering vegetation and old ecosystems offer an extraordinary field laboratory.'},
    {id:'primordial_blue',name:'Charged Rainforest',group:'lush',color:'#79b9cf',mat:2,data:5,fuel:1,harsh:4,desc:'Luminous vegetation and frequent atmospheric discharges complicate exploration.'},
    {id:'primordial_purple',name:'Thermal Rainforest',group:'lush',color:'#b18aac',mat:4,data:3,fuel:2,harsh:4,desc:'Dense vegetation grows among warm vents and mineral-rich volcanic ground.'},
    {id:'primordial_dead',name:'Dry Fossil Wastes',group:'arid',color:'#9a98a8',mat:4,data:3,fuel:1,harsh:4,desc:'An old and mostly lifeless surface holds recoverable material and geological history.'}
  ];
  const BIOME_BY_ID = new Map(BIOMES.map(b=>[b.id,b]));
  const SECTORS = ['Altus','Barnard','Cancri','Cantolus','Orion','Idun','Kelvin','Iptus','Celeste','Gothmar','Ferris','Hydra','Rigel','Ursa','Arturion','Sagan'];
  // Internal map-sector identifiers stay stable for file compatibility.
  // Each one receives a fresh player-facing display name per voyage.
  // Only sectors with real planets can receive name overrides. The catalogue's
  // placeholder sector is not a renameable region in exported maps.
  const MAP_SECTOR_IDS = ['Akira','Alstrad','Altus','Andromeda','Arturion','Barnard','Borgus','Cancri','Cantolus','Celeste','Draco','Falstaff','Farsight','Ferris','Gallux','Gellert','Gothmar','Guang','Hanzo','Hawking','Hydra','Idun','Iptus','Jin Xi','Kelvin','Korpus',"L'estrade",'Lacaille','Leo','Marspira','Meridian','Mirin','Morgon','Nanos','Omega','Orion','Quintus','Rictus','Rigel','Sagan','Saleria','Severin','Sol','Sten','Talus','Tanis','Tarragon','Theseus','Trigon','Umlaut','Ursa','Valdis','Xi Tauri','Xzar','Ymir'];
  const SECTOR_ROOTS = ['Darsen','Veytan','Orlov','Rovska','Tovren','Kesra','Caldan','Tavira','Norev','Sairin','Valdra','Jasen','Borev','Talvik','Vaskai','Peren','Ansel','Odran','Kovar','Reshan','Davren','Hadran','Eshara','Pavik','Kouran','Marvek','Senova','Lairen','Kestov','Orvan','Veska','Nimara','Heskin','Tarian','Kalov','Tenkai','Rastin','Havora','Delvan','Parren','Sorika','Ivara','Neldan','Torvek','Asavin','Oskan','Mavrin','Ralen','Dovria','Yasen','Iskara','Korlan','Sevar','Marovi','Vordun','Belara','Tervan','Yurin'];
  const SECTOR_DESCRIPTORS = ['Reach','Basin','Track','Passage','Belt','Traverse','Spur','Fields','Circuit','Chain','Arm','Corridor','Span','March','Cluster','Rim','Approach','Drift','Tract','Run'];
  const POIS = [
    {key:'industry',type:'frv-factory',title:'Fabrication Works',defaultName:'Fabrication Works',desc:'Manufacturing and fabrication. +4 supplies per cycle.',mat:24,data:6,yield:{mat:4,data:0,fuel:0}},
    {key:'research',type:'research-facility',title:'Research Station',defaultName:'Research Station',desc:'Field laboratories and archives. +3 knowledge per cycle.',mat:19,data:10,yield:{mat:0,data:3,fuel:0}},
    {key:'fuel',type:'e710-refinery',title:'Refinery',defaultName:'Surface Refinery',desc:'Fuel processing complex. +4 fuel per cycle.',mat:26,data:8,yield:{mat:0,data:0,fuel:4}},
    {key:'logistics',type:'logistics-hub',title:'Transport Hub',defaultName:'Transit Junction',desc:'Trade and freight transfer. +2 supplies and +2 fuel per cycle.',mat:22,data:8,yield:{mat:2,data:0,fuel:2}},
    {key:'heritage',type:'ancient-ruins',title:'Heritage Preserve',defaultName:'Heritage Preserve',desc:'Protect a site of scientific or cultural interest. +1 knowledge per cycle.',mat:12,data:5,yield:{mat:0,data:1,fuel:0}},
    {key:'memorial',type:'liberty-memorial',title:'Public Monument',defaultName:'Founders Memorial',desc:'A landmark for future generations. +1 knowledge per cycle.',mat:13,data:5,yield:{mat:0,data:1,fuel:0}}
  ];
  const POI_BY_KEY = new Map(POIS.map(p=>[p.key,p]));
  const FINDINGS = [
    {name:'Underground ocean',text:'An ocean beneath the surface suggests a far richer world than the first scans indicated.',data:8,mat:0,fuel:0},
    {name:'Mineral seam',text:'An unusually accessible deposit promises useful construction supplies.',data:0,mat:14,fuel:0},
    {name:'Atmospheric current',text:'Survey teams identify an efficient energy-harvesting corridor.',data:0,mat:0,fuel:10},
    {name:'Fossil record',text:'A buried ecosystem reveals several chapters of this planet’s distant past.',data:13,mat:0,fuel:0},
    {name:'Quiet horizon',text:'A peaceful world with no extraordinary anomalies, just another piece of the unknown.',data:4,mat:0,fuel:0},
    {name:'Subsurface caverns',text:'Deep hollows offer a promising foundation for subterranean settlements.',data:5,mat:9,fuel:0},
    {name:'Ring system',text:'The planet’s unusual ring system offers a rare opportunity for orbital study.',data:11,mat:0,fuel:0},
    {name:'Geothermal vents',text:'Heat from below the crust could support future industrial projects.',data:4,mat:0,fuel:8}
  ];
  const SURVEY_MODES = [
    {key:'orbital',title:'Orbital pass',hint:'Fast and inexpensive. Record the discovery with a modest research return.'},
    {key:'field',title:'Field study',hint:'A balanced landing mission, with access to the finding’s useful resources.'},
    {key:'deep',title:'Deep expedition',hint:'Commit more supplies for thorough research, especially on promising worlds.'}
  ];
  const BRIEF_TYPES = {
    charts:{title:'Extend the chart',detail:'Discover new worlds along the frontier.',target:3,unit:'worlds charted'},
    surveys:{title:'Complete the field notes',detail:'Study newly charted worlds using any survey approach.',target:2,unit:'surveys completed'},
    analysis:{title:'Read the signals',detail:'Analyze unidentified signals before sending probes.',target:2,unit:'signals analyzed'},
    deep:{title:'Study the unusual',detail:'Carry out a deep expedition on a world of your choice.',target:1,unit:'deep expeditions'}
  };
  const NAME_A = ['Nara','Calo','Oren','Tar','Vela','Etri','Davan','Lysa','Koro','Bery','Talen','Mara','Eslan','Voro','Kavi','Dels','Soren','Pali','Iona','Lorin','Ruvo','Hesi','Tir','Mek','Avar','Sen','Vendra','Tor','Pera','Zalin','Astu','Ralen','Yorin','Kesh','Ostra','Valo','Uma','Pavor','Neris','Arka'];
  const NAME_B = ['is','on','a','eth','os','ar','en','ia','in','al','ora','ea','inor','ev','us','ara','oska','une','ion','ast'];
  const INDEX_POOL = [...Array.from({length:237},(_,i)=>275+i),...Array.from({length:274},(_,i)=>i+1).filter(i=>![212,227,260,263].includes(i))];

  let game = null, activeTab = 'world', selected = {kind:'world',id:0};
  let pan = {x:0,y:0}, zoom = 1, pointerDown = null, screenHits = [];
  let toastTimeout = null, canvas = $('galaxyCanvas'), ctx = canvas.getContext('2d');

  const escapeHtml = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const sanitized = value => String(value||'').replace(/[;_\x00-\x1f\x7f-\uffff]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
  const fmt = n => n >= 10000 ? (n / 1000).toFixed(n % 1000 < 100 ? 0 : 1) + 'k' : Math.floor(n).toLocaleString('en');
  const clamp = (n,a,b)=>Math.min(b,Math.max(a,n));
  const randInt = (rng,n)=>Math.floor(rng()*n);
  const dist = (a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function seeded(seed) {let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
  function entropySeed(){try{return crypto.getRandomValues(new Uint32Array(1))[0];}catch{return Math.floor(Math.random()*4294967295);}}
  function sectorFor(x,y) {if(Math.hypot(x,y)<.17)return 'Sol';return SECTORS[Math.floor((((Math.atan2(y,x)+Math.PI*2)%(Math.PI*2))/(Math.PI*2))*SECTORS.length)%SECTORS.length];}
  function makeSectorNames(seed){
    const rng=seeded(seed^0x57a6d4e3),names={},used=new Set(MAP_SECTOR_IDS.map(s=>s.toLowerCase()));
    for(const sector of MAP_SECTOR_IDS){
      let name='';
      for(let attempts=0;attempts<600;attempts++){
        const root=SECTOR_ROOTS[randInt(rng,SECTOR_ROOTS.length)],style=randInt(rng,5);
        const descriptor=SECTOR_DESCRIPTORS[randInt(rng,SECTOR_DESCRIPTORS.length)];
        if(style===0)name=root;
        else if(style===1||style===2)name=`${root} ${descriptor}`;
        else if(style===3)name=`The ${root} ${descriptor}`;
        else name=`${root}'s ${descriptor}`;
        if(name.length<=40&&!used.has(name.toLowerCase()))break;
      }
      if(used.has(name.toLowerCase()))throw new Error('Could not allocate unique sector names.');
      names[sector]=name;used.add(name.toLowerCase());
    }
    return names;
  }
  function displaySector(sector){return game?.sectorNames?.[sector]||'Unnamed Region';}

  // A branching, distance-constrained galaxy: generated from a fresh random seed,
  // with no coordinates, names, routes or terrain read from the vanilla map.
  function makeCandidates(limit, seed, existing=[]) {
    const rng = seeded(seed ^ 0x9e3779b9 ^ (existing.length ? 0x84aab317 : 0));
    const points=[{serial:0,x:0,y:0},...existing.map(c=>({serial:c.serial,x:c.x,y:c.y}))];
    const candidates=existing.slice();
    for(let i=candidates.length+1;i<limit;i++){
      // Space early discoveries generously, regardless of the 500-world ceiling.
      // Gradually reduce the minimum separation as the chart becomes crowded.
      // This lets a 25–80-world voyage occupy the wider galaxy instead of
      // packing those first worlds into a tiny cluster around the origin.
      const spacing=clamp(.185*Math.sqrt(28/(i+27)),.039,.145);
      const stride=clamp(.245*Math.sqrt(42/(i+40)),.087,.255);
      const outwardBias=.54-.17*Math.min(i/130,1);
      let choice=null;
      for(let attempts=0;attempts<850;attempts++){
        let anchor;
        if(rng()<outwardBias){const sorted=points.slice().sort((a,b)=>Math.hypot(b.x,b.y)-Math.hypot(a.x,a.y));anchor=sorted[randInt(rng,Math.max(1,Math.ceil(sorted.length*.33)))];}
        else anchor=points[randInt(rng,points.length)];
        const angle=rng()*Math.PI*2;
        // Every branch stays in range of a base survey ship. No campaign
        // can become inaccessible just because it rolled a long first hop.
        const step=Math.min(stride*(.7+rng()*.77),.29);
        const x=anchor.x+Math.cos(angle)*step, y=anchor.y+Math.sin(angle)*step;
        if(Math.hypot(x,y)>.94)continue;
        if(points.some(p=>Math.hypot(p.x-x,p.y-y)<spacing*(attempts>640?.76:1)))continue;
        choice={serial:i,x:+x.toFixed(5),y:+y.toFixed(5),parent:anchor.serial};break;
      }
      if(!choice){
        // Very crowded charts: find the best-spaced available point while
        // retaining a link to a previously generated world.
        let best=null;
        for(let j=0;j<1800;j++){
          const r=Math.sqrt(rng())*.92,a=rng()*Math.PI*2,x=Math.cos(a)*r,y=Math.sin(a)*r;
          const nearest=points.reduce((acc,p)=>{const d=Math.hypot(p.x-x,p.y-y);return d<acc.d?{p,d}:acc;},{p:points[0],d:Infinity});
          if(!best||nearest.d>best.score)best={x,y,parent:nearest.p.serial,score:nearest.d};
        }
        choice={serial:i,x:+best.x.toFixed(5),y:+best.y.toFixed(5),parent:best.parent};
      }
      const biome=BIOMES[randInt(rng,BIOMES.length)];
      const name=`${NAME_A[randInt(rng,NAME_A.length)]}${NAME_B[randInt(rng,NAME_B.length)]}`;
      const finding=randInt(rng,FINDINGS.length);
      const level=randInt(rng,100);
      const c={...choice,name,biome:biome.id,finding,level,sector:sectorFor(choice.x,choice.y)};
      candidates.push(c);points.push(choice);
    }
    return candidates;
  }

  // Upgrade old, tightly packed voyages without replacing their planets,
  // route topology, names, biomes, cities, landmarks or discoveries. Scaling
  // the charted worlds preserves all their relative distances and bearings;
  // undiscovered signals are then arranged around their original parent nodes.
  function respreadSavedVoyage(saved){
    const charted=saved.worlds;
    const bySerial=new Map(charted.map(w=>[w.serial,w]));
    const radius=Math.max(0,...charted.map(w=>Math.hypot(w.x,w.y)));
    const longestLink=Math.max(0,...saved.links.map(([a,b])=>{
      const p=bySerial.get(a),q=bySerial.get(b);
      return p&&q?Math.hypot(p.x-q.x,p.y-q.y):0;
    }));
    const scale=Math.min(3.8,radius>0?.88/radius:1,longestLink>0?.29/longestLink:3.8);
    if(scale<=1.02){saved.layoutVersion=2;return;}
    const round=n=>Math.round(n*100000)/100000;
    for(const world of charted){if(world.serial===0)continue;world.x=round(world.x*scale);world.y=round(world.y*scale);}
    const placed=new Map(charted.map(w=>[w.serial,{x:w.x,y:w.y}]));
    const points=[...placed.values()];
    const rng=seeded(saved.seed^0x45c178b9);
    for(const c of [...saved.candidates].sort((a,b)=>a.serial-b.serial)){
      if(placed.has(c.serial)){
        const p=placed.get(c.serial);c.x=p.x;c.y=p.y;continue;
      }
      const parent=placed.get(c.parent)||placed.get(0);
      const spacing=clamp(.185*Math.sqrt(28/(c.serial+27)),.039,.145);
      const stride=clamp(.245*Math.sqrt(42/(c.serial+40)),.087,.255);
      let choice=null,best=null;
      for(let attempt=0;attempt<500;attempt++){
        const angle=rng()*Math.PI*2,step=Math.min(.29,stride*(.7+rng()*.77));
        const x=parent.x+Math.cos(angle)*step,y=parent.y+Math.sin(angle)*step;
        if(Math.hypot(x,y)>.94)continue;
        const nearest=points.reduce((d,p)=>Math.min(d,Math.hypot(p.x-x,p.y-y)),Infinity);
        if(!best||nearest>best.distance)best={x,y,distance:nearest};
        if(nearest>=spacing*(attempt>380?.78:1)){choice={x,y};break;}
      }
      choice??=best||{x:c.x,y:c.y};
      c.x=round(choice.x);c.y=round(choice.y);
      const p={x:c.x,y:c.y};placed.set(c.serial,p);points.push(p);
    }
    saved.layoutVersion=2;
  }

  function getWorld(id){return game?.worlds.find(w=>w.serial===Number(id));}
  function candidate(id){return game?.candidates.find(c=>c.serial===Number(id));}
  function signalCode(c){return((Math.imul(c.serial,7919)+(game?.seed||0))>>>0).toString(36).toUpperCase().slice(-3).padStart(3,'0');}
  function biomeOf(world){return BIOME_BY_ID.get(world.biome)||BIOMES[0];}
  function nearestWorld(c){return game.worlds.reduce((best,w)=>dist(c,w)<best.distance?{world:w,distance:dist(c,w)}:best,{world:game.worlds[0],distance:Infinity});}
  function getFrontier(){
    if(!game)return[];
    const known=new Set(game.worlds.map(w=>w.serial)),range=.32+game.tech.navigation*.08;
    return game.candidates.filter(c=>!known.has(c.serial)&&(known.has(c.parent)||game.tech.navigation>0&&nearestWorld(c).distance<=range))
      // Keep the intended branching discovery order. Sorting by distance here
      // exposed late-generated filler planets near home before wider routes.
      .sort((a,b)=>a.serial-b.serial).slice(0,4+game.tech.navigation*4);
  }
  function chartCost(c){return Math.max(1,4-game.tech.drives+(nearestWorld(c).distance>.24?1:0)-(game.analyzed?.[c.serial]?1:0));}
  function cityCost(world){const b=biomeOf(world),n=world.cities.length,discount=1-game.tech.habitats*.12;return {mat:Math.ceil((19+b.harsh*6+n*11)*discount),data:Math.ceil((3+b.harsh*3+n*2)*discount)};}
  function megacityCost(){const disc=1-game.tech.habitats*.12;return {mat:Math.ceil(45*disc),data:Math.ceil(17*disc)};}
  function totalCities(){return game.worlds.reduce((n,w)=>n+w.cities.length,0);}
  function totalPois(){return game.worlds.reduce((n,w)=>n+w.pois.length,0);}
  function surveyedCount(){return game.worlds.filter(w=>w.surveyed).length;}
  function surveyedGroups(){return new Set(game.worlds.filter(w=>w.surveyed).map(w=>biomeOf(w).group)).size;}
  function surveyCost(world,mode){
    const harsh=biomeOf(world).harsh,level=game.tech.fieldwork||0;
    if(mode==='orbital')return{fuel:1};
    if(mode==='deep')return{fuel:Math.max(2,3+Math.ceil(harsh/2)-Math.floor(level/2)),mat:Math.max(3,6+harsh*3-level*3)};
    return{fuel:Math.max(1,2-Math.floor(level/2)),mat:Math.max(1,harsh+1-level)};
  }
  function surveyReward(world,mode){
    const b=biomeOf(world),f=FINDINGS[world.finding],level=game.tech.fieldwork||0;
    if(mode==='orbital')return{data:3+b.data+level,mat:0,fuel:0};
    if(mode==='deep')return{data:8+b.data*3+f.data+Math.floor(world.level/12)+(world.level>=75?8:0)+level*3,mat:f.mat+(world.level>=70?5:0),fuel:f.fuel+(world.level>=70?3:0)};
    return{data:4+b.data*2+f.data+level*2,mat:f.mat,fuel:f.fuel};
  }
  function createBrief(state=game){
    const done=state.briefsDone||0;
    const order=['charts','surveys','analysis','deep'];
    const kind=done===0?'charts':order[(done+Math.floor(seeded(state.seed^0x9f752a1e)()*4))%order.length];
    const spec=BRIEF_TYPES[kind];
    return{kind,start:state.activity[kind]||0,target:done===0?2:spec.target};
  }
  function briefProgress(){return Math.min(game.brief.target,Math.max(0,(game.activity[game.brief.kind]||0)-game.brief.start));}
  function checkBrief(){
    if(!game.brief||briefProgress()<game.brief.target)return;
    const spec=BRIEF_TYPES[game.brief.kind],done=game.briefsDone||0;
    const reward={mat:Math.min(34,10+done*2),data:Math.min(42,12+done*3),fuel:Math.min(26,8+done)};
    game.mat+=reward.mat;game.data+=reward.data;game.fuel+=reward.fuel;
    game.briefsDone=done+1;
    logEvent(`<b>Field assignment complete: ${escapeHtml(spec.title)}.</b> The expedition gains ${reward.mat} supplies, ${reward.data} knowledge and ${reward.fuel} fuel.`);
    game.brief=createBrief();
  }
  function renderBrief(){
    const spec=BRIEF_TYPES[game.brief.kind],progress=briefProgress();
    return `<div class="directive-card"><div class="directive-top"><span>OPTIONAL FIELD ASSIGNMENT</span><strong>${progress} / ${game.brief.target}</strong></div><b>${escapeHtml(spec.title)}</b><p>${escapeHtml(spec.detail)} Assignments reward exploration, not construction.</p><div class="directive-track"><span style="width:${100*progress/game.brief.target}%"></span></div><small>${escapeHtml(spec.unit)} · ${game.briefsDone||0} completed so far</small></div>`;
  }
  function afford(cost){return (!cost.mat||game.mat>=cost.mat)&&(!cost.data||game.data>=cost.data)&&(!cost.fuel||game.fuel>=cost.fuel);}
  function pay(cost){game.mat-=(cost.mat||0);game.data-=(cost.data||0);game.fuel-=(cost.fuel||0);}
  function incomes(){const income={mat:4,data:2,fuel:3};if(!game)return income;for(const w of game.worlds){const b=biomeOf(w);for(const city of w.cities){const scale=city.kind==='megacity'?2:1;income.mat+=Math.max(1,b.mat+1-b.harsh*.3)*scale;income.data+=Math.max(1,b.data*.5)*scale;income.fuel+=Math.max(0,b.fuel*.45)*scale;}for(const p of w.pois){const cfg=POI_BY_KEY.get(p.key);if(cfg){income.mat+=cfg.yield.mat;income.data+=cfg.yield.data;income.fuel+=cfg.yield.fuel;}}}income.mat=Math.floor(income.mat);income.data=Math.floor(income.data);income.fuel=Math.floor(income.fuel);return income;}
  function advanceTime(idle=false){game.turn++;const income=incomes(),rate=idle?0.5:1;game.mat+=Math.floor(income.mat*rate);game.data+=Math.floor(income.data*rate);game.fuel+=Math.floor(income.fuel*rate);checkMilestones();checkBrief();}
  function logEvent(message){game.log.unshift({turn:game.turn,message});game.log=game.log.slice(0,90);}
  function toast(text){const el=$('toast');el.textContent=text;el.classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>el.classList.remove('show'),3100);}
  function persist(){if(!game)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(game));}catch(e){console.warn('Could not autosave',e);}}
  function update(){persist();render();draw();}

  function startNew(){
    const home=sanitized($('homeName').value)||'Aster';
    const capital=sanitized($('capitalName').value)||'First Landing';
    const limit=MAX_WORLDS;
    const charter=$('charter').value, seed=entropySeed(),rng=seeded(seed^0x1234aa11);
    const biome=BIOMES[randInt(rng,BIOMES.length)];
    const initial=charter==='science'?{mat:42,data:38,fuel:22}:charter==='settlement'?{mat:83,data:17,fuel:14}:{mat:60,data:26,fuel:17};
    const homeWorld={serial:0,index:0,name:home,x:0,y:0,biome:biome.id,sector:'Sol',finding:4,level:0,surveyed:true,created:1,cities:[{name:capital,kind:'megacity'}],pois:[]};
    game={version:1,layoutVersion:2,seed,limit,charter,turn:1,mat:initial.mat,data:initial.data,fuel:initial.fuel,tech:{navigation:0,habitats:0,drives:0,fieldwork:0},activity:{charts:0,surveys:0,analysis:0,deep:0},briefsDone:0,analyzed:{},sectorNames:makeSectorNames(seed),worlds:[homeWorld],candidates:makeCandidates(limit,seed),links:[],nextPoi:1,achievements:[],log:[{turn:1,message:`The expedition begins on <b>${escapeHtml(home)}</b>. The first survey vessels launch from ${escapeHtml(capital)}.`}],finished:false};
    game.brief=createBrief();
    selected={kind:'world',id:0};activeTab='world';pan={x:0,y:0};zoom=1;
    $('startOverlay').classList.add('hidden');$('finishOverlay').classList.add('hidden');
    toast(`${biome.name} is the home world's terrain. The wider galaxy awaits.`);
    update();
  }

  function chart(serial){
    const c=candidate(serial);if(!c||getWorld(serial))return;
    if(!getFrontier().some(x=>x.serial===c.serial)){toast('This signal is not within the current survey range.');return;}
    const cost={fuel:chartCost(c)};if(!afford(cost)){toast('Not enough fuel. Advance a cycle to replenish stores.');return;}
    pay(cost);
    const used=new Set(game.worlds.map(w=>w.name.toLowerCase()));
    let name=c.name,iteration=2;while(used.has(name.toLowerCase()))name=`${c.name} ${iteration++}`;
    const world={serial:c.serial,index:INDEX_POOL[c.serial-1],name,x:c.x,y:c.y,sector:sectorFor(c.x,c.y),biome:c.biome,finding:c.finding,level:c.level,created:game.turn,cities:[],pois:[],surveyed:false};
    const connection=nearestWorld(c).world.serial;
    game.worlds.push(world);game.links.push([connection,c.serial]);
    game.data+=3+Math.floor(biomeOf(world).data*.8);
    game.activity.charts++;
    selected={kind:'world',id:c.serial};activeTab='world';
    logEvent(`The survey vessel charts <b>${escapeHtml(world.name)}</b>, a ${biomeOf(world).name.toLowerCase()} world.`);
    advanceTime();
    if(game.worlds.length>=game.limit){game.finished=true;logEvent('The final signal is charted. The survey is complete.');}
    update();if(game.finished)showFinish();
  }

  function analyzeSignal(serial){
    const c=candidate(serial);
    if(!c||getWorld(serial)||game.analyzed[c.serial]||!getFrontier().some(f=>f.serial===c.serial))return;
    const cost={data:6};if(!afford(cost)){toast('Signal analysis requires 6 knowledge.');return;}
    pay(cost);game.analyzed[c.serial]=true;game.activity.analysis++;
    logEvent(`A spectral analysis of <b>Signal ${signalCode(c)}</b> narrows its scientific potential and improves the approach route.`);
    advanceTime();update();
  }

  function survey(serial,mode='field'){
    const world=getWorld(serial);if(!world||world.surveyed)return;
    if(!SURVEY_MODES.some(m=>m.key===mode))return;
    const cost=surveyCost(world,mode);if(!afford(cost)){toast('Not enough resources for that survey approach.');return;}
    pay(cost);world.surveyed=true;world.surveyMode=mode;
    const finding=FINDINGS[world.finding],reward=surveyReward(world,mode);
    game.data+=reward.data;game.mat+=reward.mat;game.fuel+=reward.fuel;
    game.activity.surveys++;if(mode==='deep')game.activity.deep++;
    logEvent(`${escapeHtml(SURVEY_MODES.find(m=>m.key===mode).title)} on <b>${escapeHtml(world.name)}</b>: ${escapeHtml(finding.name)}. +${reward.data} knowledge${reward.mat?`, +${reward.mat} supplies`:''}${reward.fuel?`, +${reward.fuel} fuel`:''}.`);
    advanceTime();toast(`${finding.name} discovered.`);update();
  }

  function buildCity(serial){
    const world=getWorld(serial);if(!world)return;
    if(world.cities.length>=7){toast('This world has reached its seven-region limit.');return;}
    if(totalCities()>=500){toast('The galactic region allocation is full.');return;}
    const cost=cityCost(world);if(!afford(cost)){toast('Not enough resources to establish a settlement.');return;}
    const proposed=sanitized($('cityName')?.value)||`Settlement ${world.cities.length+1}`;
    pay(cost);world.cities.push({name:proposed,kind:'city'});
    logEvent(`<b>${escapeHtml(proposed)}</b> is founded on ${escapeHtml(world.name)}.`);
    advanceTime();update();
  }

  function upgradeCity(serial,position){
    const world=getWorld(serial),city=world?.cities[position];if(!city||city.kind==='megacity')return;
    const cost=megacityCost();if(!afford(cost)){toast('Not enough resources for a metropolitan expansion.');return;}
    pay(cost);city.kind='megacity';
    logEvent(`<b>${escapeHtml(city.name)}</b> grows into a major city on ${escapeHtml(world.name)}.`);
    advanceTime();update();
  }

  function buildPoi(serial){
    const world=getWorld(serial);if(!world)return;
    const cfg=POI_BY_KEY.get($('poiType')?.value||'research');if(!cfg)return;
    if(world.pois.length>=32){toast('This planet has reached its POI limit.');return;}
    if(!afford(cfg)){toast('Not enough resources to establish that site.');return;}
    const name=sanitized($('poiName')?.value)||cfg.defaultName;
    pay(cfg);world.pois.push({id:game.nextPoi++,key:cfg.key,name});
    logEvent(`<b>${escapeHtml(name)}</b> opens on ${escapeHtml(world.name)}.`);
    advanceTime();update();
  }

  function renameWorld(serial){const world=getWorld(serial);if(!world)return;const name=sanitized($('renameWorld')?.value);if(!name){toast('Enter a planet name.');return;}if(game.worlds.some(w=>w.serial!==serial&&w.name.toLowerCase()===name.toLowerCase())){toast('Planet names must be unique.');return;}world.name=name;logEvent(`The world at chart position ${serial} is officially named <b>${escapeHtml(name)}</b>.`);update();}
  function renameFeature(serial,type,position){const world=getWorld(serial);if(!world)return;const obj=(type==='city'?world.cities:world.pois)[position];if(!obj)return;const name=sanitized(prompt(`Rename ${type}:`,obj.name));if(!name)return;obj.name=name;toast('Name updated.');update();}
  function deleteFeature(serial,type,position){const world=getWorld(serial);if(!world)return;const list=type==='city'?world.cities:world.pois;const obj=list[position];if(!obj)return;if(!confirm(`Remove ${obj.name} from ${world.name}? This cannot be undone.`))return;list.splice(position,1);logEvent(`${escapeHtml(obj.name)} is retired on ${escapeHtml(world.name)}.`);update();}

  function rerollCount(percent){return Math.round(game.worlds.length*percent/100);}
  function setRerollPercent(value){
    const percent=clamp(Math.round(Number(value)||0),0,100);
    $('rerollPercent').value=percent;$('rerollRange').value=percent;
    const count=rerollCount(percent);
    $('rerollPreview').textContent=`${count} of ${game.worlds.length} charted worlds will receive new terrain. Uncharted signals stay as they are.`;
    $('rerollButton').disabled=count===0;
  }
  function rerollBiomes(){
    if(!game)return;
    const percent=clamp(Number($('rerollPercent').value)||0,0,100),count=rerollCount(percent);
    if(!count){toast('Choose a higher percentage to re-roll at least one world.');return;}
    if(!confirm(`Re-roll the biomes of ${count} charted worlds? Their names, cities, sites and locations remain unchanged. Save a voyage backup first if you may want to undo this.`))return;
    // A fresh source of randomness each time: selection without replacement,
    // then a different biome for each chosen world. Future signals are untouched.
    const rng=seeded(entropySeed()),order=game.worlds.slice();
    for(let i=order.length-1;i>0;i--){const j=randInt(rng,i+1);[order[i],order[j]]=[order[j],order[i]];}
    const bySerial=new Map(game.candidates.map(c=>[c.serial,c]));
    for(const world of order.slice(0,count)){
      const oldIndex=BIOMES.findIndex(b=>b.id===world.biome);
      let next=randInt(rng,BIOMES.length-1);
      if(oldIndex>=0&&next>=oldIndex)next++;
      world.biome=BIOMES[next].id;
      const signal=bySerial.get(world.serial);if(signal)signal.biome=world.biome;
    }
    logEvent(`<b>Terrain reassessment:</b> new biomes assigned to ${count} charted worlds (${percent}% requested).`);
    $('settingsOverlay').classList.add('hidden');
    update();toast(`${count} planet biome${count===1?'':'s'} re-rolled.`);
  }

  const MILESTONES=[
    {id:'first_three',title:'A foothold in the stars',detail:'Chart 3 worlds',test:()=>game.worlds.length>=3,reward:{mat:12,data:9,fuel:9}},
    {id:'first_five',title:'The first constellation',detail:'Chart 5 worlds',test:()=>game.worlds.length>=5,reward:{mat:18,data:16,fuel:12}},
    {id:'fieldwork',title:'The long field notebook',detail:'Survey 5 planets',test:()=>surveyedCount()>=5,reward:{mat:10,data:24,fuel:10}},
    {id:'terrain_variety',title:'A varied universe',detail:'Survey worlds from 3 terrain families',test:()=>surveyedGroups()>=3,reward:{mat:14,data:28,fuel:14}},
    {id:'deep_study',title:'Beneath the surface',detail:'Complete a deep expedition',test:()=>game.activity.deep>=1,reward:{mat:16,data:20,fuel:10}},
    {id:'reach_twenty',title:'An established frontier',detail:'Chart 20 worlds',test:()=>game.worlds.length>=20,reward:{mat:50,data:40,fuel:30}},
    {id:'ten_studies',title:'A living atlas',detail:'Survey 10 worlds',test:()=>surveyedCount()>=10,reward:{mat:35,data:55,fuel:24}},
    {id:'reach_fifty',title:'The larger picture',detail:'Chart 50 worlds',test:()=>game.worlds.length>=50,reward:{mat:120,data:70,fuel:50}}
  ];
  function checkMilestones(){for(const m of MILESTONES){if(game.achievements.includes(m.id)||!m.test())continue;game.achievements.push(m.id);game.mat+=m.reward.mat;game.data+=m.reward.data;game.fuel+=m.reward.fuel;logEvent(`<b>Milestone: ${escapeHtml(m.title)}.</b> The expedition receives new resources.`);}}

  const TECH=[
    {key:'navigation',name:'Long-range Sensors',max:3,cost:24,desc:'See more signals at once, including worlds beyond the nearest survey route. Each level expands sensor reach.'},
    {key:'drives',name:'Efficient Drives',max:3,cost:20,desc:'Reduce the fuel needed to chart a new world by 1 per level.'},
    {key:'fieldwork',name:'Field Equipment',max:3,cost:22,desc:'Reduce the cost of surface expeditions and increase the knowledge earned from them.'},
    {key:'habitats',name:'Modular Habitats',max:3,cost:26,desc:'Cut city and megacity construction costs by 12% per level.'}
  ];
  function buyTech(key){const tech=TECH.find(t=>t.key===key);if(!tech)return;const level=game.tech[key];if(level>=tech.max)return;const cost=tech.cost*(level+1);if(game.data<cost){toast(`Requires ${cost} knowledge.`);return;}game.data-=cost;game.tech[key]++;logEvent(`<b>${escapeHtml(tech.name)}</b> reaches level ${game.tech[key]}.`);advanceTime();update();}

  function download(data,name,format='application/json'){const blob=new Blob([data],{type:format});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);}
  function safeFilename(s){return (s||'survey').toLowerCase().replace(/[^a-z0-9_-]/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,28)||'survey';}
  // The receiving game's map labels use uppercase. Preserve the player's
  // original spelling in their editable voyage and capitalize only on export.
  const exportName=name=>String(name).toUpperCase();
  function exportMap(){
    if(!game)return;
    const usedPackaged=new Set(game.worlds.map(w=>w.index).filter(n=>n<=274));
    // The destination galaxy renderer's vertical axis is reversed compared
    // with this chart. Mirror Y only in the exported map, never in the voyage.
    const added=game.worlds.filter(w=>w.index>=275).map(w=>({index:w.index,name:exportName(w.name),sector:sectorFor(w.x,w.y),x:w.x,y:-w.y,biome:w.biome,maxHealth:1000000}));
    const removed=[];for(let i=1;i<=274;i++)if(i!==263&&!usedPackaged.has(i))removed.push(i);
    // Planet 0 is protected by the receiving map importer. It already exists
    // at the expedition origin and must never appear in the moved list.
    const moved=game.worlds.filter(w=>w.index>0&&w.index<=274).map(w=>({index:w.index,x:w.x,y:-w.y}));
    const environments=game.worlds.filter(w=>w.cities.length>0||w.index<=274).map(w=>({planet:w.index,surface:'original',biome:w.biome,regions:w.cities.map((c,i)=>({slot:i,profile:c.kind}))}));
    const planets=game.worlds.filter(w=>w.index<=274).map(w=>({planet:w.index,name:exportName(w.name),locked:true}));
    const regions=game.worlds.flatMap(w=>w.cities.map((c,i)=>({planet:w.index,region:i,name:exportName(c.name),locked:true})));
    const pois=game.worlds.flatMap(w=>w.pois.map(p=>({id:p.id,planet:w.index,type:POI_BY_KEY.get(p.key)?.type||'ancient-ruins',origin:1,manual:true,name:exportName(p.name),note:null})));
    const links=game.links.map(pair=>pair.map(serial=>getWorld(serial).index));
    const sectors=MAP_SECTOR_IDS.map(sector=>({sector,name:exportName(game.sectorNames[sector]),locked:true}));
    const payload={kind:'map',schema:1,map:{schemaVersion:51,galaxy:{added,removed,moved},environments,names:{enabled:true,planets,regions,sectors},links,playerLinks:[],pois,poiNext:Math.max(game.nextPoi,...pois.map(p=>p.id+1),1),poiGenerations:0,celestial:[]}};
    // Imported map labels are limited to 32 filename characters.
    const name=`${safeFilename(game.worlds[0].name).slice(0,20)}-survey-map.json`;
    download(JSON.stringify(payload,null,2),name);toast(`Map exported: ${game.worlds.length} worlds, ${regions.length} city regions, ${pois.length} points of interest.`);
  }

  function saveGame(){if(!game)return;download(JSON.stringify({format:'the-survey-save',version:1,game},null,2),`${safeFilename(game.worlds[0].name)}-voyage.json`);toast('Voyage saved to a file.');}
  function migrateSave(loaded){
    // Save migration preserves every planet and discovered route. Old voyages
    // gain sector names deterministically from their existing campaign seed.
    if(!loaded.sectorNames||MAP_SECTOR_IDS.some(s=>!loaded.sectorNames[s]))loaded.sectorNames={...makeSectorNames(loaded.seed),...(loaded.sectorNames||{})};
    if(loaded.limit<MAX_WORLDS){
      loaded.candidates=makeCandidates(MAX_WORLDS,loaded.seed,loaded.candidates);
      loaded.limit=MAX_WORLDS;
      if(loaded.worlds.length<MAX_WORLDS)loaded.finished=false;
    }
    if((loaded.layoutVersion||0)<2)respreadSavedVoyage(loaded);
    // Old voyages stored sector IDs before we widened the map. Both the
    // charted worlds and future signals must follow their final positions,
    // including worlds that leave the inner home-sector boundary.
    for(const body of [...loaded.worlds,...loaded.candidates])body.sector=sectorFor(body.x,body.y);
    loaded.tech.fieldwork??=0;
    loaded.activity??={charts:0,surveys:0,analysis:0,deep:0};
    for(const key of Object.keys(BRIEF_TYPES))loaded.activity[key]??=0;
    loaded.briefsDone??=0;
    loaded.analyzed??={};
    loaded.brief??=createBrief(loaded);
    return loaded;
  }
  function loadGameFromObject(raw){
    let loaded=raw?.format==='the-survey-save'?raw.game:raw;
    if(!loaded||loaded.version!==1||!Array.isArray(loaded.worlds)||!Array.isArray(loaded.candidates)||!Array.isArray(loaded.links)||!loaded.tech||loaded.worlds.length<1||loaded.worlds.length>500||loaded.candidates.length!==loaded.limit-1||loaded.limit>500||loaded.limit<2)throw new Error('This is not a valid The Survey save.');
    for(const w of loaded.worlds)if(!Number.isInteger(w.index)||w.index<0||w.index>MAP_ID_MAX||!BIOME_BY_ID.has(w.biome)||!Array.isArray(w.cities)||!Array.isArray(w.pois))throw new Error('Invalid world data.');
    const widened=(loaded.layoutVersion||0)<2;
    game=migrateSave(loaded);selected={kind:'world',id:game.worlds[game.worlds.length-1].serial};activeTab='world';pan={x:0,y:0};zoom=1;
    $('startOverlay').classList.add('hidden');$('finishOverlay').classList.add('hidden');
    update();toast(widened?'Voyage restored with wider spacing. Names, cities and landmarks are preserved.':'Voyage restored. Welcome back.');
  }

  function showFinish(){if(!game)return;const natural=game.worlds.length>=game.limit;$('finishTitle').textContent=natural?'The survey is complete.':'Your little galaxy.';$('finishText').textContent=natural?'The last signal has been charted. What began as a single world has become a connected galaxy, explored on your terms.':`After ${game.turn} expedition cycles, you've decided that the story of this galaxy is ready to stand on its own. You can return later or download its map now.`;
    $('finishStats').innerHTML=`<div><b>${game.worlds.length}</b><small>WORLDS</small></div><div><b>${surveyedCount()}</b><small>FIELD STUDIES</small></div><div><b>${game.briefsDone||0}</b><small>ASSIGNMENTS</small></div>`;
    $('finishOverlay').classList.remove('hidden');}

  function render(){
    if(!game)return;
    const income=incomes();
    $('matValue').textContent=fmt(game.mat);$('dataValue').textContent=fmt(game.data);$('fuelValue').textContent=fmt(game.fuel);
    $('cycleValue').textContent=String(game.turn).padStart(2,'0');
    $('worldValue').textContent=String(game.worlds.length);
    $('settlementValue').textContent=fmt(surveyedCount());
    $('progressFill').style.width=`${100*game.worlds.length/game.limit}%`;
    $('incomePreview').textContent=`+${fmt(Math.floor(income.mat/2))} ◈ · +${fmt(Math.floor(income.data/2))} ◇ · +${fmt(Math.floor(income.fuel/2))} ✦`;
    $('mapId').textContent=`SURVEY // ${String(game.seed%1000000).padStart(6,'0')}`;
    $('mapTitle').textContent=game.worlds.length===1?'The uncharted expanse':`${game.worlds.length} worlds, one frontier`;
    $('mapSubtitle').textContent=game.worlds.length===1?'Tap a signal below the map to begin.':`${surveyedCount()} field studies · ${game.briefsDone||0} assignments complete · export your discoveries.`;
    document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===activeTab));
    const frontier=getFrontier();
    $('signalCount').textContent=frontier.length;
    $('signalList').innerHTML=frontier.length?frontier.map(c=>`<button class="signal-chip ${selected.kind==='signal'&&selected.id===c.serial?'selected':''}" data-action="selectSignal" data-id="${c.serial}"><span class="signal-mark">⌁</span><span><strong>Signal ${signalCode(c)}</strong><small>${game.analyzed[c.serial]?'ANALYZED':'UNCHARTED'} · ${chartCost(c)} FUEL</small></span></button>`).join(''):(game.worlds.length===game.limit?'<span class="muted">Every signal has been charted.</span>':'<span class="muted">No signals nearby. Improve sensors to reach farther.</span>');
    if(activeTab==='world')$('sideBody').innerHTML=selected.kind==='signal'?renderSignal(selected.id):renderWorld(selected.id);
    else if(activeTab==='research')$('sideBody').innerHTML=renderResearch();
    else $('sideBody').innerHTML=renderJournal();
  }

  function renderSignal(serial){
    const c=candidate(serial);if(!c)return`<p class="empty-note">Select a signal on the chart to investigate it.</p>`;
    const parent=nearestWorld(c).world,cost=chartCost(c),ready=getFrontier().some(f=>f.serial===c.serial);
    const analyzed=!!game.analyzed[c.serial],potential=c.level>=70?'HIGH':c.level>=35?'MODERATE':'LOW';
    return `${game.worlds.length===1?'<div class="guide-card"><span>FIRST VOYAGE · STEP 1 OF 3</span><b>Dispatch a probe to discover your first planet.</b><p>The terrain is a surprise. Choose Chart this world below.</p></div>':''}${renderBrief()}<div class="section-kicker">UNIDENTIFIED SIGNAL / ${signalCode(c)}</div>
      <h2 class="signal-title">A distant signal.</h2><div class="world-sub">Near ${escapeHtml(parent?.name||'charted space')} · Unexplored</div>
      <div class="signal-orb" aria-hidden="true"><span>?</span></div><div class="signal-number">UNKNOWN TERRAIN · UNKNOWN RESOURCES</div>
      <p class="signal-description">An orbital signature marks a potential world on the edge of your chart. Its biome, geography and opportunities will only be known once a probe arrives.</p>
      ${analyzed?`<div class="notice"><b>SPECTRAL ANALYSIS COMPLETE</b> · ${potential} scientific potential. Approach route optimized: −1 fuel to chart. Terrain remains unknown until discovery.</div>`:
      `<div class="action-card secondary-action"><header><b>Analyze this signal</b><span class="cost">6 ◇ KNOWLEDGE</span></header><p>Optional reconnaissance. Learn whether the world has promising research potential and save 1 fuel on the approach. Its biome stays hidden.</p><button data-action="analyze" data-id="${serial}" ${!ready||game.data<6?'disabled':''}>Analyze signal ↗</button></div>`}
      <div class="action-card"><header><b>Dispatch survey probe</b><span class="cost">${cost} ✦ FUEL</span></header><p>Reveal the planet, add it to your chart and establish a new supply connection. Your expedition earns a little knowledge on discovery.</p><button data-action="chart" data-id="${serial}" ${!ready||!afford({fuel:cost})?'disabled':''}>Chart this world ↗</button></div>
      <div class="notice">Its terrain is already determined by the voyage seed. You cannot choose or reroll its biome.</div>`;
  }

  function renderGuide(){
    if(game.worlds.length===1){const first=getFrontier()[0];return first?`<div class="guide-card"><span>FIRST VOYAGE · STEP 1 OF 3</span><b>Find a new planet</b><p>Tap a signal below the galaxy map, or use this button to choose one. Then press Chart this world.</p><button data-action="selectSignal" data-id="${first.serial}">Choose a signal →</button></div>`:'';}
    const firstDiscovered=game.worlds.find(w=>w.serial!==0);
    if(surveyedCount()===1)return`<div class="guide-card"><span>FIRST VOYAGE · STEP 2 OF 3</span><b>Survey your discovery</b><p>After charting a world, send field teams to learn about it and earn resources.</p><button data-action="selectWorld" data-id="${firstDiscovered.serial}">Go to ${escapeHtml(firstDiscovered.name)} →</button></div>`;
    if(game.worlds.length<=3&&game.briefsDone===0){const next=getFrontier()[0];return next?`<div class="guide-card"><span>FIRST VOYAGE · STEP 3 OF 3</span><b>Choose your next lead</b><p>Chart another world or analyze a signal first. You can build cities and landmarks later—or leave most planets untouched.</p><button data-action="selectSignal" data-id="${next.serial}">Inspect a new signal →</button></div>`:'';}
    return'';
  }

  function renderSurveyChoices(world){
    return `<div class="survey-options">${SURVEY_MODES.map(mode=>{
      const cost=surveyCost(world,mode.key),reward=surveyReward(world,mode.key);
      return `<div class="survey-choice"><div class="survey-choice-body"><b>${escapeHtml(mode.title)}</b><p>${escapeHtml(mode.hint)}</p><small>COST ${cost.fuel||0} ✦${cost.mat?` · ${cost.mat} ◈`:''} · EXPECT ${reward.data} ◇ + potential findings</small></div><button data-action="survey" data-mode="${mode.key}" data-id="${world.serial}" ${!afford(cost)?'disabled':''}>Launch ↗</button></div>`;
    }).join('')}</div><p class="form-hint">Choose one approach per world. Harsher biomes cost more to investigate; thorough surveys yield more scientific knowledge.</p>`;
  }

  function renderWorld(serial){
    const world=getWorld(serial);if(!world)return'<p class="empty-note">Select a charted world to inspect it.</p>';
    const b=biomeOf(world),cost=cityCost(world),megacost=megacityCost();
    const canBuildCity=world.cities.length<7&&totalCities()<500;
    const totalYield=world.cities.reduce((acc,c)=>acc+(c.kind==='megacity'?2:1),0);
    const cityCards=world.cities.length?world.cities.map((c,i)=>`<div class="feature-card"><div class="feature-meta"><strong>${escapeHtml(c.name)}</strong><small>${c.kind==='megacity'?'MAJOR CITY':'SETTLEMENT'} · REGION ${i+1}</small></div><div class="action-row"><button title="Rename city" data-action="renameFeature" data-type="city" data-position="${i}" data-id="${serial}">✎</button>${c.kind==='city'?`<button class="up" title="Upgrade to major city · ${megacost.mat} supplies and ${megacost.data} knowledge" data-action="upgradeCity" data-position="${i}" data-id="${serial}" ${!afford(megacost)?'disabled':''}>↑</button>`:''}<button title="Remove city" data-action="deleteFeature" data-position="${i}" data-type="city" data-id="${serial}">×</button></div></div>`).join(''):'<p class="empty-note">No settlement here. Most worlds can remain undeveloped.</p>';
    const poiCards=world.pois.length?world.pois.map((p,i)=>{const cfg=POI_BY_KEY.get(p.key);return`<div class="feature-card"><div class="feature-meta"><strong>${escapeHtml(p.name)}</strong><small>${escapeHtml(cfg?.title||'Point of interest')}</small></div><div class="action-row"><button title="Rename landmark" data-action="renameFeature" data-type="poi" data-position="${i}" data-id="${serial}">✎</button><button title="Remove landmark" data-action="deleteFeature" data-type="poi" data-position="${i}" data-id="${serial}">×</button></div></div>`;}).join(''):'<p class="empty-note">No landmarks. Their placement is entirely optional.</p>';
    return `${renderGuide()}${renderBrief()}<div class="section-kicker">${world.serial===0?'HOME WORLD':'CHARTED WORLD'} / ${String(game.worlds.indexOf(world)).padStart(3,'0')}</div>
      <h2 class="world-title">${escapeHtml(world.name)}</h2><div class="world-sub"><i style="background:${b.color}"></i> ${escapeHtml(displaySector(world.sector))} sector · ${world.serial===0?'Expedition origin':`Charted cycle ${world.created}`}</div>
      <div class="biome-callout"><span class="biome-label">PLANETARY BIOME</span><div class="biome-name" style="color:${b.color}">${escapeHtml(b.name)}</div><p>${escapeHtml(b.desc)}</p><div class="biome-tags"><span>◈ Materials ${b.mat}/5</span><span>◇ Science ${b.data}/5</span><span>⌂ Habitat ${5-b.harsh}/4</span></div></div>
      <label class="field-label" for="renameWorld">Planet designation</label><div class="edit-row"><input id="renameWorld" maxlength="40" value="${escapeHtml(world.name)}" aria-label="Rename planet"><button data-action="renameWorld" data-id="${serial}">Rename</button></div>
      <div class="section-title"><strong>Explore</strong><small>${world.surveyed?'SURVEY COMPLETE':'CHOOSE A SURVEY'}</small></div>
      ${world.surveyed?`<div class="notice">${world.serial===0?'Home world archives established.':`Survey finding: ${escapeHtml(FINDINGS[world.finding].name)}.`} ${world.serial!==0?escapeHtml(FINDINGS[world.finding].text):''}${world.surveyMode?`<div class="survey-method">METHOD: ${escapeHtml(SURVEY_MODES.find(m=>m.key===world.surveyMode)?.title||'Field study')}</div>`:''}</div>`:renderSurveyChoices(world)}
      <hr class="hr"><div class="section-title"><strong>Optional development</strong><small>${world.cities.length} CITIES · ${world.pois.length} SITES</small></div><p class="form-hint">Invest on worlds that matter to you. There is no construction quota or bonus for filling the map with buildings.</p><div class="section-title development-subhead"><strong>Cities & settlements</strong><small>${world.cities.length} / 7 REGIONS</small></div>
      <div class="feature-list">${cityCards}</div>
      ${canBuildCity?`<div class="build-form"><label class="field-label" for="cityName">Found a settlement</label><input id="cityName" maxlength="40" placeholder="Settlement name" aria-label="New settlement name"><button data-action="buildCity" data-id="${serial}" ${!afford(cost)?'disabled':''}>Establish city · ${cost.mat} ◈ &nbsp; ${cost.data} ◇</button><span class="form-hint">The planet's biome determines its construction cost and resource output. ${totalYield?'Existing cities generate income each cycle.':''}</span></div>`:'<p class="form-hint">No more settlement regions can be placed on this world.</p>'}
      <hr class="hr"><div class="section-title"><strong>Points of interest</strong><small>${world.pois.length} / 32 SITES</small></div><div class="feature-list">${poiCards}</div>
      ${world.pois.length<32?`<div class="build-form"><label class="field-label" for="poiType">Choose a project</label><select id="poiType" aria-label="Point of interest type">${POIS.map(p=>`<option value="${p.key}">${p.title} · ${p.mat} ◈, ${p.data} ◇</option>`).join('')}</select><input id="poiName" maxlength="40" placeholder="Name this landmark (optional)" aria-label="New point of interest name"><button data-action="buildPoi" data-id="${serial}">Establish point of interest ↗</button><span class="form-hint">These landmarks earn resources during your voyage and are included in the exported map.</span></div>`:''}`;
  }

  function renderResearch(){
    return `<div class="section-kicker">THE EXPEDITION / LABORATORY</div><h2 class="world-title">Beyond the horizon.</h2><p class="research-intro">Invest accumulated knowledge in lasting improvements. Research costs increase at each level and apply throughout the expedition.</p>${renderBrief()}
      ${TECH.map(t=>{const level=game.tech[t.key],max=level>=t.max,cost=t.cost*(level+1);return`<div class="upgrade-row ${max?'completed':''}"><header><b>${escapeHtml(t.name)}</b><span>${max?'COMPLETE':`LEVEL ${level} / ${t.max}`}</span></header><p>${escapeHtml(t.desc)}</p><button data-action="tech" data-tech="${t.key}" ${game.data<cost?'disabled':''}>Research · ${cost} ◇</button></div>`;}).join('')}
      <hr class="hr"><div class="section-title"><strong>Expedition milestones</strong></div>
      ${MILESTONES.filter(m=>!['reach_twenty','reach_fifty'].includes(m.id)||game.limit>=20).map(m=>`<div class="objective ${game.achievements.includes(m.id)?'done':''}"><span class="objective-mark">${game.achievements.includes(m.id)?'✓':'○'}</span><div><b>${escapeHtml(m.title)}</b><small>${escapeHtml(m.detail)} · ${game.achievements.includes(m.id)?'Reward received':`Reward: +${m.reward.mat} supplies, +${m.reward.data} knowledge, +${m.reward.fuel} fuel`}</small></div></div>`).join('')}`;
  }

  function renderJournal(){
    const earliest=game.log[game.log.length-1];
    return `<div class="section-kicker">EXPEDITION / SHIP'S LOG</div><h2 class="world-title">A record of places.</h2><p class="journal-intro">From the first departure to the newest finding, every world adds a little history to the voyage.</p>
      <div class="notice">${game.worlds.length} charted worlds · ${surveyedCount()} field surveys · ${game.briefsDone||0} completed assignments · ${totalCities()} settlements · ${totalPois()} landmarks · ${game.achievements.length} milestones</div>
      ${game.log.map(item=>`<div class="log-entry"><time>${String(item.turn).padStart(2,'0')}</time><p>${item.message}</p></div>`).join('')}
      ${earliest?'<p class="form-hint">Your newest entries appear first. The journal keeps the most recent 90 events.</p>':''}`;
  }

  function screenPoint(p,width,height){const scale=Math.min(width,height)*.445*zoom;return{x:width*.5+pan.x+p.x*scale,y:height*.5+pan.y+p.y*scale,scale};}
  function resizeCanvas(){const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);if(!rect.width||!rect.height)return{width:0,height:0};const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}ctx.setTransform(dpr,0,0,dpr,0,0);return{width:rect.width,height:rect.height};}
  function draw(){
    const {width:w,height:h}=resizeCanvas();if(!w||!h)return;
    ctx.clearRect(0,0,w,h);
    const rng=seeded((game?.seed||224714) ^ 0x197ac);
    for(let i=0;i<185;i++){const x=rng()*w,y=rng()*h,alpha=.13+rng()*.37;ctx.fillStyle=`rgba(191,217,224,${alpha})`;ctx.beginPath();ctx.arc(x,y,rng()<.07?1.1:.55,0,Math.PI*2);ctx.fill();}
    const origin=screenPoint({x:0,y:0},w,h),R=origin.scale;
    ctx.save();ctx.translate(origin.x,origin.y);
    for(const size of [.25,.5,.75,1]){ctx.beginPath();ctx.arc(0,0,R*size,0,Math.PI*2);ctx.strokeStyle=size===1?'rgba(120,170,182,.24)':'rgba(103,152,174,.11)';ctx.lineWidth=size===1?1.3:.8;ctx.setLineDash(size===1?[4,8]:[2,6]);ctx.stroke();}
    ctx.setLineDash([]);
    for(let a=0;a<12;a++){const angle=a*Math.PI/6;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(angle)*R,Math.sin(angle)*R);ctx.strokeStyle='rgba(109,156,171,.085)';ctx.stroke();}
    ctx.fillStyle='rgba(113,172,185,.07)';ctx.beginPath();ctx.arc(0,0,R*.21,0,Math.PI*2);ctx.fill();
    ctx.restore();
    screenHits=[];
    if(!game)return;
    const known=new Map(game.worlds.map(w=>[w.serial,w]));
    ctx.lineWidth=1.15;
    for(const [from,to] of game.links){const a=known.get(from),b=known.get(to);if(!a||!b)continue;const p=screenPoint(a,w,h),q=screenPoint(b,w,h);ctx.strokeStyle='rgba(103,172,176,.35)';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
    const frontier=getFrontier();
    for(const c of frontier){const p=screenPoint(c,w,h);if(p.x<-20||p.x>w+20||p.y<-20||p.y>h+20)continue;const isSelected=selected.kind==='signal'&&selected.id===c.serial;ctx.save();ctx.translate(p.x,p.y);ctx.strokeStyle=isSelected?'#f0cb9d':'rgba(139,197,198,.7)';ctx.lineWidth=isSelected?2:1;ctx.setLineDash([2,3]);ctx.beginPath();ctx.arc(0,0,isSelected?11:8,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle=isSelected?'#f3c994':'#9ac0c4';ctx.beginPath();ctx.arc(0,0,2.25,0,Math.PI*2);ctx.fill();ctx.restore();screenHits.push({kind:'signal',id:c.serial,x:p.x,y:p.y,r:15});}
    for(const world of game.worlds){const b=biomeOf(world),p=screenPoint(world,w,h);if(p.x<-30||p.x>w+30||p.y<-30||p.y>h+30)continue;const selectedWorld=selected.kind==='world'&&selected.id===world.serial;const base=world.serial===0?8:world.cities.length?6.2:4.9;const rad=base*clamp(.7+zoom*.3,.85,1.5);
      if(selectedWorld){ctx.beginPath();ctx.arc(p.x,p.y,rad+10,0,Math.PI*2);ctx.strokeStyle='rgba(243,202,151,.8)';ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,rad+15,-1.4,-.65);ctx.strokeStyle='#ebbf8b';ctx.lineWidth=2;ctx.stroke();}
      const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,rad*3.3);glow.addColorStop(0,`${b.color}77`);glow.addColorStop(1,'#00000000');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,rad*3.3,0,Math.PI*2);ctx.fill();
      const planet=ctx.createRadialGradient(p.x-rad*.4,p.y-rad*.6,0,p.x,p.y,rad*1.5);planet.addColorStop(0,'#e1e6de');planet.addColorStop(.17,b.color);planet.addColorStop(.7,b.color);planet.addColorStop(1,'#26353e');ctx.fillStyle=planet;ctx.beginPath();ctx.arc(p.x,p.y,rad,0,Math.PI*2);ctx.fill();
      if(world.cities.length){ctx.strokeStyle='#f1ca93';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(p.x,p.y,rad+3,0,Math.PI*2);ctx.stroke();}
      if((game.worlds.length<=65||zoom>1.37||selectedWorld||world.serial===0)&&p.x>-20&&p.x<w+20){ctx.font=selectedWorld?'600 12px Inter, sans-serif':'11px Inter, sans-serif';ctx.textAlign='center';ctx.fillStyle=selectedWorld?'#f6e6cc':'#aec8cb';ctx.fillText(world.name,p.x,p.y+rad+17);}
      screenHits.push({kind:'world',id:world.serial,x:p.x,y:p.y,r:Math.max(12,rad+6)});
    }
  }

  function screenHit(x,y){let match=null,best=Infinity;for(const hit of screenHits){const d=Math.hypot(x-hit.x,y-hit.y);if(d<hit.r&&d<best){match=hit;best=d;}}return match;}
  function revealPanelOnPhone(){if(window.innerWidth<=830)requestAnimationFrame(()=>$('sideBody').scrollIntoView({behavior:'smooth',block:'start'}));}
  function eventCanvasPoint(event){const rect=canvas.getBoundingClientRect();return{x:event.clientX-rect.left,y:event.clientY-rect.top};}
  canvas.addEventListener('pointerdown',event=>{if(!game)return;const p=eventCanvasPoint(event);pointerDown={pointerId:event.pointerId,x:p.x,y:p.y,startX:p.x,startY:p.y,dragged:false};canvas.setPointerCapture(event.pointerId);});
  canvas.addEventListener('pointermove',event=>{if(!pointerDown||pointerDown.pointerId!==event.pointerId)return;const p=eventCanvasPoint(event);if(Math.hypot(p.x-pointerDown.startX,p.y-pointerDown.startY)>5)pointerDown.dragged=true;if(pointerDown.dragged){pan.x+=p.x-pointerDown.x;pan.y+=p.y-pointerDown.y;draw();}pointerDown.x=p.x;pointerDown.y=p.y;});
  canvas.addEventListener('pointerup',event=>{if(!pointerDown||pointerDown.pointerId!==event.pointerId)return;const p=eventCanvasPoint(event);if(!pointerDown.dragged){const hit=screenHit(p.x,p.y);if(hit){selected={kind:hit.kind,id:hit.id};activeTab='world';render();draw();revealPanelOnPhone();}}pointerDown=null;});
  canvas.addEventListener('pointercancel',()=>{pointerDown=null;});
  canvas.addEventListener('wheel',event=>{if(!game)return;event.preventDefault();zoom=clamp(zoom*(event.deltaY>0?.9:1.1),.6,3.5);draw();},{passive:false});
  window.addEventListener('resize',draw);
  new ResizeObserver(draw).observe(canvas);

  document.addEventListener('click',event=>{
    const tab=event.target.closest('[data-tab]');if(tab&&game){activeTab=tab.dataset.tab;render();return;}
    const button=event.target.closest('[data-action]');if(!button)return;
    const action=button.dataset.action,serial=Number(button.dataset.id||0),position=Number(button.dataset.position||0);
    if(action==='closeHelp'){$('helpOverlay').classList.add('hidden');return;}
    if(action==='help'){$('helpOverlay').classList.remove('hidden');return;}
    if(action==='closeSettings'){$('settingsOverlay').classList.add('hidden');return;}
    if(action==='settings'){if(game){setRerollPercent($('rerollPercent').value);$('settingsOverlay').classList.remove('hidden');}return;}
    if(action==='new'){if(!game||confirm('Start a new voyage? Your current expedition will remain in this browser until you begin a new one. Download a save first if you want to keep it.')){$('continueButton').hidden=!game;$('startOverlay').classList.remove('hidden');}return;}
    if(action==='continue'){$('finishOverlay').classList.add('hidden');return;}
    if(action==='load'){$('loadInput').click();return;}
    if(!game)return;
    switch(action){
      case 'save':saveGame();break;
      case 'export':exportMap();break;
      case 'rerollBiomes':rerollBiomes();break;
      case 'finish':showFinish();break;
      case 'zoomIn':zoom=clamp(zoom*1.25,.6,3.5);draw();break;
      case 'zoomOut':zoom=clamp(zoom*.8,.6,3.5);draw();break;
      case 'recenter':pan={x:0,y:0};zoom=1;draw();break;
      case 'advance':advanceTime(true);logEvent('A quiet cycle passes. The expedition receives a smaller resupply shipment while waiting in port.');update();break;
      case 'selectSignal':selected={kind:'signal',id:serial};activeTab='world';render();draw();revealPanelOnPhone();break;
      case 'selectWorld':selected={kind:'world',id:serial};activeTab='world';render();draw();break;
      case 'focusCity':$('cityName')?.scrollIntoView({behavior:'smooth',block:'center'});$('cityName')?.focus();break;
      case 'chart':chart(serial);break;
      case 'analyze':analyzeSignal(serial);break;
      case 'survey':survey(serial,button.dataset.mode||'field');break;
      case 'buildCity':buildCity(serial);break;
      case 'upgradeCity':upgradeCity(serial,position);break;
      case 'buildPoi':buildPoi(serial);break;
      case 'renameWorld':renameWorld(serial);break;
      case 'renameFeature':renameFeature(serial,button.dataset.type,position);break;
      case 'deleteFeature':deleteFeature(serial,button.dataset.type,position);break;
      case 'tech':buyTech(button.dataset.tech);break;
    }
  });

  $('startButton').addEventListener('click',startNew);
  $('rerollRange').addEventListener('input',event=>setRerollPercent(event.target.value));
  $('rerollPercent').addEventListener('input',event=>setRerollPercent(event.target.value));
  $('continueButton').addEventListener('click',()=>{$('startOverlay').classList.add('hidden');render();draw();});
  $('loadInput').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{const raw=JSON.parse(await file.text());loadGameFromObject(raw);}catch(e){toast(e?.message||'Could not read this expedition save.');}event.target.value='';});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){$('helpOverlay').classList.add('hidden');$('finishOverlay').classList.add('hidden');$('settingsOverlay').classList.add('hidden');}});

  // An existing save is deliberately not resumed without a user choice.
  try{const prior=JSON.parse(localStorage.getItem(SAVE_KEY));if(prior?.version===1&&Array.isArray(prior.worlds)&&prior.worlds.length){game=migrateSave(prior);selected={kind:'world',id:0};$('continueButton').hidden=false;persist();}}catch(e){console.warn('Previous save unavailable',e);}
  draw();
})();

