/* ImportedModels: a handful of external .glb models (public/models/, loaded through
   src/core/AssetLoader.js) mixed into the hand-built city as extra background dressing.
   These are real-world-scanned assets with baked PBR textures - a different visual
   language from the game's painted, flat-shaded film() materials - so they're placed
   deliberately sparingly and well off the road, at a distance where the extra realism
   reads as skyline/traffic richness instead of clashing with what the player sees up
   close. Loaded asynchronously and added well AFTER buildWorld()/placeModels() finish
   (see boot() in game.js): a slow network or a failed fetch never blocks boot, these
   are bonus dressing, not core content. free()/PL/at()/gy() (world.js/road.js) place
   them the same way every hand-built roadside object is placed, so they never land in
   the road, inside a monument's keep-clear circle, or on top of another prop.
   Needs ASSET (AssetLoader.js), free/PL/at (world.js/road.js), rr (core.js),
   SHADE.fix (shade.js - only called at runtime, so load order doesn't matter). */
async function importedModels(scene){
 const added=[];
 /* one off-road spot per model, checked against the same occupancy grid every
    hand-placed prop uses; several tries since a lot of the map is already full */
 const spot=r=>{for(let i=0;i<60;i++){const s=rr(PL),o=(Math.random()<.5?-1:1)*rr(28,46),p=at(s,o);if(free(p.x,p.z,r))return p}return null};
 const fixNode=(n,meters)=>{const g=n.clone(true);g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.set(1,1,1);
  g.rotateX(-Math.PI/2)/* these Sketchfab/FBX exports bake a Z-up->Y-up root transform this file's clone doesn't inherit */;
  ASSET.fit(g,meters);ASSET.ground(g);return g};
 const drop=(g,p,extraRy)=>{g.position.set(p.x,p.y+g.position.y,p.z);g.rotation.y=p.ry+(extraRy||0);
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});scene.add(g);added.push(g)};

 const houseScene=await ASSET.glb('public/models/rome_house.glb');
 if(houseScene){const House=houseScene.getObjectByName('House');
  if(House)for(const h of[14,16]){const p=spot(11);if(!p)continue;drop(fixNode(House,h),p,rr(-.3,.3))}}

 const vScene=await ASSET.glb('public/models/traffic_vehicles.glb');
 if(vScene)for(const[name,len]of[['BodyAmbulance',5.6],['BodyPoliceSedan',4.6]]){
  const n=vScene.getObjectByName(name);if(!n)continue;const p=spot(4);if(!p)continue;
  drop(fixNode(n,len),p,Math.random()<.5?0:Math.PI)}

 if(added.length)SHADE.fix(added)
}
