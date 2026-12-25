import * as THREE from 'three';
import './style.css';
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) { window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {})); }

const canvas = document.querySelector('#game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07110b);
scene.fog = new THREE.FogExp2(0x07110b, 0.026);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 180);
camera.position.set(0, 4.2, 8);

scene.add(new THREE.HemisphereLight(0x9dbfa2, 0x172018, 1.8));
const moon = new THREE.DirectionalLight(0xc4e8c7, 2.1);
moon.position.set(-8, 16, 8); moon.castShadow = true; moon.shadow.mapSize.set(1024,1024); scene.add(moon);
const greenLight = new THREE.PointLight(0x42c66b, 30, 32); greenLight.position.set(0,7,-8); scene.add(greenLight);

const mat = (color, roughness=.75, metalness=.05)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const groundMat=mat(0x18241b), buildingMat=mat(0x26352a), darkMat=mat(0x080d0a), suitMat=mat(0x101714,.42,.35), skinMat=mat(0xb98c6a), glassMat=new THREE.MeshStandardMaterial({color:0x132a1b,metalness:.8,roughness:.16});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(140,140),groundMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.04;floor.receiveShadow=true;scene.add(floor);
const grid=new THREE.GridHelper(140,70,0x38543d,0x263b2b);grid.position.y=.005;scene.add(grid);

function box(x,y,z,sx,sy,sz,material,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m}
for(let i=0;i<24;i++){const side=i%2?1:-1,z=-i*5-4,w=3+Math.random()*3,h=8+Math.random()*18;box(side*(9+Math.random()*8),h/2,z,w,h,4,buildingMat);for(let row=0;row<Math.floor(h/2);row++)for(let col=0;col<2;col++){const win=box(side*(9+Math.random()*8)+(col?1:-1),row*2+1,z+2.03,.55,.8,.05,Math.random()>.35?glassMat:darkMat,false);win.material=win.material.clone();}}
for(let i=0;i<70;i++){const x=(Math.random()-.5)*32,z=-Math.random()*100;const bar=box(x,Math.random()*8+1,z,.025,Math.random()*8+.5,.025,new THREE.MeshBasicMaterial({color:0x6dd78a,transparent:true,opacity:.25}),false);bar.userData.fall=Math.random()*.04+.02;}

function makeFighter(isPlayer=true){
 const g=new THREE.Group();const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.9,5,8),isPlayer?suitMat:mat(0x171b19));torso.position.y=1.35;torso.castShadow=true;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.29,16,12),skinMat);head.position.y=2.15;head.scale.set(.82,1.05,.9);head.castShadow=true;g.add(head);
 const glasses=new THREE.Mesh(new THREE.BoxGeometry(.42,.1,.12),new THREE.MeshStandardMaterial({color:0x020605,metalness:.8,roughness:.1}));glasses.position.set(0,2.17,.25);g.add(glasses);
 const coat=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.95,4,8),isPlayer?mat(0x080d0b,.55,.25):mat(0x111713));coat.position.set(0,1.22,-.12);coat.scale.set(1.05,1.15,.58);coat.castShadow=true;g.add(coat);
 for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.68,4,8),isPlayer?suitMat:mat(0x171b19));arm.position.set(side*.55,1.45,0);arm.rotation.z=-side*.13;arm.castShadow=true;g.add(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.7,4,8),darkMat);leg.position.set(side*.23,.48,0);leg.castShadow=true;g.add(leg);}
 return g;
}
const player=makeFighter(true);player.position.set(0,0,3);scene.add(player);
const enemies=[];const enemyMat=mat(0x1b2520);
const chapters=[
 {name:'01 — DESPERTAR',title:'A DESCOBERTA',waves:3,base:3,damage:8,hp:3,objective:'Sobreviva aos agentes e encontre a saída da simulação.'},
 {name:'02 — RECARREGADO',title:'A PERSEGUIÇÃO',waves:3,base:4,damage:11,hp:4,objective:'Resista às ondas de agentes na perseguição.'},
 {name:'03 — REVOLUÇÕES',title:'A GUERRA FINAL',waves:3,base:5,damage:13,hp:5,objective:'Enfrente a força final das máquinas.'}
];
let chapterIndex=0,waveIndex=0,unlockedChapter=0;
try{unlockedChapter=Math.min(2,Math.max(0,Number(localStorage.getItem('matrix-unlocked')||0)));}catch{}

function spawnEnemy(x,z,boss=false){const body=makeFighter(false);body.position.set(x,0,z);if(boss){body.scale.setScalar(1.38);body.traverse(o=>{if(o.isMesh)o.material=mat(0x253b2c,.35,.45);});}scene.add(body);const cfg=chapters[chapterIndex];enemies.push({mesh:body,hp:boss?cfg.hp*3:cfg.hp,attackWait:1+Math.random(),hitFlash:0,boss});}
function beginWave(){const cfg=chapters[chapterIndex];const count=cfg.base+waveIndex*2;for(let i=0;i<count;i++)spawnEnemy((Math.random()-.5)*13,-12-Math.random()*19);if(waveIndex===cfg.waves-1)spawnEnemy(0,-25,true);ui.mission.textContent=cfg.name;ui.objective.textContent=cfg.objective+' Onda '+(waveIndex+1)+'/'+cfg.waves;updateHud();}
function completeWave(){waveIndex++;if(waveIndex<chapters[chapterIndex].waves){toast('ONDA '+waveIndex+' CONCLUÍDA');beginWave();return;}running=false;if(chapterIndex<chapters.length-1){unlockedChapter=Math.max(unlockedChapter,chapterIndex+1);try{localStorage.setItem('matrix-unlocked',String(unlockedChapter));}catch{}stopPanel('CAPÍTULO<br>CONCLUÍDO','Capítulo concluído. O próximo capítulo foi desbloqueado. Seu progresso fica salvo neste dispositivo.','PRÓXIMO CAPÍTULO');ui.start.onclick=()=>{chapterIndex++;waveIndex=0;health=100;ui.start.onclick=start;start();};}else{try{localStorage.setItem('matrix-complete','true');}catch{}stopPanel('CAMPANHA<br>CONCLUÍDA','Você concluiu os três capítulos desta campanha inicial.','JOGAR NOVAMENTE');ui.start.onclick=()=>{chapterIndex=0;waveIndex=0;ui.start.onclick=start;start();};}}

for(let i=0;i<5;i++)spawnEnemy((Math.random()-.5)*12,-12-Math.random()*25);

const keys={};let running=false,paused=false,health=100,score=0,bulletTime=false,bulletTimer=0,attackCooldown=0,dodgeTimer=0,invulnerable=0,elapsed=0;
let moveTouch={x:0,y:0};const clock=new THREE.Clock();
const ui={overlay:document.querySelector('#overlay'),start:document.querySelector('#start-button'),pause:document.querySelector('#pause-button'),health:document.querySelector('#health-fill'),count:document.querySelector('#enemy-count'),objective:document.querySelector('#objective'),mission:document.querySelector('#mission-name'),copy:document.querySelector('#panel-copy'),toast:document.querySelector('#toast')};
function toast(s){ui.toast.textContent=s;ui.toast.classList.add('show');setTimeout(()=>ui.toast.classList.remove('show'),1500)}
function updateHud(){ui.health.style.width=health+'%';ui.count.textContent=enemies.length;ui.objective.textContent=enemies.length?'Elimine os agentes hostis.':'Área segura. Missão concluída.'}
function start(){if(health<=0||enemies.length===0){health=100;score=0;for(const e of enemies)scene.remove(e.mesh);enemies.length=0;if(waveIndex===0&&chapterIndex===0){}beginWave();}running=true;paused=false;ui.overlay.classList.add('hidden');updateHud();toast('SIMULAÇÃO INICIADA');}
function stopPanel(title,copy,button){ui.copy.textContent=copy;ui.start.textContent=button;ui.overlay.querySelector('h1').innerHTML=title+'<span>THE GAME</span>';ui.overlay.classList.remove('hidden');}
ui.start.addEventListener('click',start);
ui.pause.addEventListener('click',()=>{if(!running)return;paused=!paused;if(paused)stopPanel('PAUSADO','A simulação está suspensa. Retome quando estiver pronto.','CONTINUAR');else ui.overlay.classList.add('hidden');});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='Space'&&running&&!paused){bulletTime=true;bulletTimer=2.8;}if(e.code==='ShiftLeft'||e.code==='ShiftRight')dodge();if(e.code==='Escape'&&running){paused=!paused;if(paused)stopPanel('PAUSADO','A simulação está suspensa.','CONTINUAR');else ui.overlay.classList.add('hidden');}});
document.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space')bulletTime=false;});
let pointerDown=false,lastX=0;canvas.addEventListener('pointerdown',e=>{pointerDown=true;lastX=e.clientX;canvas.setPointerCapture?.(e.pointerId);if(running&&!paused)attack();});canvas.addEventListener('pointerup',()=>pointerDown=false);canvas.addEventListener('pointermove',e=>{if(pointerDown&&e.pointerType==='mouse'){player.rotation.y-=(e.clientX-lastX)*.004;lastX=e.clientX;}});
function attack(){if(!running||paused||attackCooldown>0)return;attackCooldown=.48;let target=null,best=3.4;for(const e of enemies){const d=e.mesh.position.distanceTo(player.position);const to=e.mesh.position.clone().sub(player.position).normalize();const facing=new THREE.Vector3(0,0,-1).applyQuaternion(player.quaternion);if(d<best&&facing.dot(to)>.05){best=d;target=e;}}if(target){target.hp--;target.hitFlash=.18;target.mesh.position.add(new THREE.Vector3(0,0,-.55).applyQuaternion(player.quaternion));if(target.hp<=0){scene.remove(target.mesh);enemies.splice(enemies.indexOf(target),1);score++;toast('AGENTE NEUTRALIZADO');updateHud();if(!enemies.length){completeWave();}}}else toast('GOLPE NO VAZIO');}
function dodge(){if(dodgeTimer>0||!running||paused)return;dodgeTimer=.42;invulnerable=.55;const dir=new THREE.Vector3(moveTouch.x,0,moveTouch.y);if(dir.length()<.1)dir.set(0,0,1);dir.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y);player.position.addScaledVector(dir,2.6);toast('ESQUIVA');}
document.querySelector('#attack-touch').addEventListener('pointerdown',e=>{e.preventDefault();attack()});document.querySelector('#dodge-touch').addEventListener('pointerdown',e=>{e.preventDefault();dodge()});document.querySelector('#bullet-touch').addEventListener('pointerdown',e=>{e.preventDefault();bulletTime=true;bulletTimer=2.8;toast('BULLET TIME');});
const joystick=document.querySelector('#joystick'),knob=document.querySelector('#stick-knob');let joyId=null;
joystick.addEventListener('pointerdown',e=>{joyId=e.pointerId;joystick.setPointerCapture(e.pointerId);moveStick(e);});joystick.addEventListener('pointermove',e=>{if(e.pointerId===joyId)moveStick(e);});function moveStick(e){const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=r.width*.34,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max;}moveTouch={x:dx/max,y:dy/max};knob.style.transform='translate('+dx+'px,'+dy+'px)';}function resetStick(){joyId=null;moveTouch={x:0,y:0};knob.style.transform='translate(0,0)';}joystick.addEventListener('pointerup',resetStick);joystick.addEventListener('pointercancel',resetStick);joystick.addEventListener('lostpointercapture',resetStick);

function damage(amount){if(invulnerable>0)return;health=Math.max(0,health-amount);invulnerable=.7;updateHud();if(health<=0){running=false;stopPanel('FIM DE JOGO','Sua integridade foi comprometida. Tente novamente.','REINICIAR');}}
function update(dt){elapsed+=dt;attackCooldown=Math.max(0,attackCooldown-dt);dodgeTimer=Math.max(0,dodgeTimer-dt);invulnerable=Math.max(0,invulnerable-dt);bulletTimer=Math.max(0,bulletTimer-dt);if(!bulletTimer)bulletTime=false;
 const speed=bulletTime?.45:1;const step=dt*speed;const forward=(keys.KeyW||keys.ArrowUp?-1:0)+(keys.KeyS||keys.ArrowDown?1:0)+moveTouch.y;const side=(keys.KeyD||keys.ArrowRight?1:0)+(keys.KeyA||keys.ArrowLeft?-1:0)+moveTouch.x;const move=new THREE.Vector3(side,0,forward);if(move.length()>1)move.normalize();if(move.length()>.05){const world=move.clone().applyAxisAngle(new THREE.Vector3(0,1,0),camera.rotation.y);player.position.addScaledVector(world,step*5.2);player.rotation.y=Math.atan2(-world.x,-world.z);}
 player.position.x=THREE.MathUtils.clamp(player.position.x,-10,10);player.position.z=THREE.MathUtils.clamp(player.position.z,-35,8);
 for(const e of enemies){const delta=player.position.clone().sub(e.mesh.position);const dist=delta.length();if(dist>1.65){delta.normalize();e.mesh.position.addScaledVector(delta,step*(bulletTime?0.65:(e.boss?1.25:1.65)));e.mesh.rotation.y=Math.atan2(-delta.x,-delta.z);}else{e.attackWait-=step;if(e.attackWait<=0){damage(chapters[chapterIndex].damage*(e.boss?1.4:1));e.attackWait=e.boss?.85:1.15;}}if(e.hitFlash>0)e.hitFlash-=dt;}
 const targetCam=player.position.clone().add(new THREE.Vector3(0,3.1,7.2).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y));camera.position.lerp(targetCam,.09);camera.lookAt(player.position.x,1.3,player.position.z-1.5);
 for(const child of scene.children){if(child.userData.fall!==undefined){child.position.y-=child.userData.fall*step;if(child.position.y<0)child.position.y=8;}}
 if(bulletTime){renderer.toneMappingExposure=1.35;scene.fog.density=.04;}else{renderer.toneMappingExposure=1.15;scene.fog.density=.026;}
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.25:1.7));}
addEventListener('resize',resize);
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.04);if(running&&!paused)update(dt);renderer.render(scene,camera);}
updateHud();frame();
