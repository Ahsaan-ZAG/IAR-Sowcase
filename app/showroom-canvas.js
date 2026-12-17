'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { cars } from '../lib/cars.mjs';
import { showroom } from '../lib/showroom-store.mjs';

const views = [[5, 2.8, 6], [0, 1.6, 7], [7, 1.6, 0], [0, 1.6, -7], [0, 8, .01]];

function applyCarModel(group, paint, id, asset) {
  const showAsset = id === '458' && !!asset;
  let mesh = group.getObjectByName('downloaded-458');
  if (showAsset && !mesh) {
    mesh = asset.clone(true);
    mesh.name = 'downloaded-458';
    mesh.getObjectByName('body').material = paint;
    group.add(mesh);
  }
  for (const child of group.children) child.visible = child === mesh ? showAsset : !showAsset;
}

async function loadFerrari(T) {
  const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'), import('three/addons/loaders/DRACOLoader.js'),
  ]);
  const draco = new DRACOLoader().setDecoderPath('/draco/');
  try {
    const { scene } = await new GLTFLoader().setDRACOLoader(draco).loadAsync('/models/ferrari-458.glb');
    if (!scene.getObjectByName('body')?.isMesh) throw new Error('Ferrari paint mesh not found');
    const nose = scene.getObjectByName('lights').getWorldPosition(new T.Vector3());
    const rear = scene.getObjectByName('wheel_rr').getWorldPosition(new T.Vector3());
    const front = scene.getObjectByName('wheel_fr').getWorldPosition(new T.Vector3());
    const direction = front.sub(rear);
    if (direction.lengthSq() > .1) scene.rotation.y = -Math.atan2(direction.x, direction.z);
    else if (nose.z < 0) scene.rotation.y = Math.PI;
    const bounds = new T.Box3().setFromObject(scene);
    const size = bounds.getSize(new T.Vector3());
    const center = bounds.getCenter(new T.Vector3());
    const scale = 4.2 / Math.max(size.x, size.z);
    const aligned = new T.Group();
    scene.position.sub(new T.Vector3(center.x, bounds.min.y, center.z));
    aligned.add(scene);
    aligned.scale.setScalar(scale);
    return aligned;
  } finally { draco.dispose(); }
}

function buildStudio(T, onlyCar = false) {
  const scene = new T.Scene();
  scene.background = new T.Color('#0b101a');
  const camera = new T.PerspectiveCamera(34, 1, .1, 80);
  const car = new T.Group();
  scene.add(car);
  const paint = new T.MeshStandardMaterial({ roughness: .28 });
  const dark = new T.MeshStandardMaterial({ color: '#111620', roughness: .55 });
  const glass = new T.MeshStandardMaterial({ color: '#26374b', roughness: .15, metalness: .45 });
  const silver = new T.MeshStandardMaterial({ color: '#aabacb', metalness: .6 });
  const panel = new T.MeshBasicMaterial({ color: '#287acd' });
  const lamps = new T.MeshBasicMaterial({ color: '#c5e9ff' });
  const tails = new T.MeshBasicMaterial({ color: '#f23448' });
  function box(parent, material, w, h, d, x, y, z) {
    const mesh = new T.Mesh(new T.BoxGeometry(w,h,d), material);
    mesh.position.set(x,y,z); parent.add(mesh); return mesh;
  }
  // Merge cross-sections into a low-poly shell; positive Z is the nose.
  function shell(material, sections) {
    const positions = sections.flatMap(([z,w,b,t,s]) => [-w,b,z,w,b,z,w,t-.12,z,w*s,t,z,-w*s,t,z,-w,t-.12,z]);
    const faces = [];
    for (let row=0; row<sections.length-1; row++) for (let j=0;j<6;j++) {
      const a=row*6+j, b=row*6+(j+1)%6;
      faces.push(a,a+6,b,b,a+6,b+6);
    }
    const end=(sections.length-1)*6;
    for(let j=1;j<5;j++) faces.push(0,j,j+1,end,end+j+1,end+j);
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions,3));
    geometry.setIndex(faces); geometry.computeVertexNormals();
    material.side=T.DoubleSide;
    car.add(new T.Mesh(geometry,material));
  }
  shell(paint,[[-2.1,.82,.31,.66,.86],[-1.6,1,.29,.81,.8],[-.55,.94,.28,.8,.85],[.85,.96,.28,.71,.86],[1.65,.98,.28,.62,.87],[2.08,.8,.33,.46,.9]]);
  shell(glass,[[-1.45,.62,.66,.77,.93],[-.72,.73,.72,1.19,.72],[.27,.69,.7,1.18,.73],[.96,.62,.58,.71,.9]]);
  box(car,paint,.94,.05,.91,0,1.18,-.2);
  for (const x of [-1,1]) {
    for (const z of [-1.36,1.36]) {
      for (const [r,w,m,offset] of [[.35,.27,dark,0],[.23,.032,silver,.146],[.1,.04,dark,.169]]) {
        const wheel = new T.Mesh(new T.CylinderGeometry(r,r,w,24),m);
        wheel.rotation.z=Math.PI/2; wheel.position.set(x*(.88+offset),.35,z); car.add(wheel);
      }
    }
    box(car,lamps,.43,.07,.065,x*.53,.45,2.07);
    box(car,tails,.44,.058,.065,x*.52,.59,-2.1);
  }
  box(car,dark,1.12,.12,.07,0,.34,2.08);
  if (onlyCar) return { car, paint };
  box(scene,new T.MeshStandardMaterial({color:'#151e2c',roughness:.48}),30,.1,30,0,-.06,0);
  box(scene,panel,11,4,.1,0,1.95,-4.3);
  for(let i=-5;i<=5;i++) box(scene,dark,.04,4,.08,i,1.95,-4.22);
  scene.add(new T.HemisphereLight('#eff6ff','#45536c',2.5));
  const key=new T.DirectionalLight('#ffffff',3); key.position.set(2,5,3); scene.add(key);
  const fill=new T.DirectionalLight('#a5c9ff',1.6); fill.position.set(-3,2,-4); scene.add(fill);
  return { scene, camera, car, paint, panel };
}

export default function ShowroomCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const pane = document.querySelector('[data-webgl-pane="studio"]');
    const exterior = document.querySelector('[data-webgl-pane="forecourt"]');
    const interior = document.querySelector('[data-webgl-pane="hall"]');
    if (!pane) return;
    let disposed = false;
    let cleanup = () => {};
    const start = async () => {
      const T = await import('three');
      if (disposed) return;
      let renderer;
      try { renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
      catch { return; }
      let asset;
      loadFerrari(T).then((value) => {
        if (disposed) value.traverse((node) => { node.geometry?.dispose(); node.material?.dispose(); });
        else asset = value;
      }).catch((error) => console.warn('Ferrari model unavailable; using the placeholder.', error));
      const room = buildStudio(T);
      const outside = buildShowroom(T, false);
      const inside = buildShowroom(T, true);
      const extra = ['race', 'collection', 'booking', 'wind'].flatMap((kind) => {
        const element = document.querySelector(`[data-webgl-pane="${kind}"]`);
        return element ? [[element, { build: () => kind === 'wind' ? buildTunnel(T) : buildTrack(T, kind) }]] : [];
      });
      const panes = [[exterior, outside], [interior, inside], [pane, room]].filter(([element]) => element).concat(extra);
      let openedAt = null;
      let enterTimer;
      let lastTime = 0;
      let yaw = 0;
      let dragX = null;
      const dragStart = (event) => {
        if (event.button !== 0 || event.target.closest('a, button') || openedAt !== null) return;
        dragX = event.clientX;
        exterior.setPointerCapture(event.pointerId);
      };
      const dragMove = (event) => {
        if (dragX === null) return;
        yaw = Math.max(-.28, Math.min(.28, yaw + (event.clientX-dragX)*.002));
        dragX = event.clientX;
      };
      const dragEnd = () => { dragX = null; };
      exterior?.addEventListener('pointerdown', dragStart);
      exterior?.addEventListener('pointermove', dragMove);
      exterior?.addEventListener('lostpointercapture', dragEnd);
      const enter = document.querySelector('[data-enter-showroom]');
      const open = (event) => {
        if (canvas.hidden || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || motion.matches) return;
        event.preventDefault();
        if (openedAt !== null) return;
        openedAt = lastTime;
        enter.setAttribute('aria-busy', 'true');
        enterTimer = setTimeout(() => {
          enter.removeAttribute('aria-busy');
          document.querySelector('#hall-title')?.focus({ preventScroll: true });
          location.hash = 'hall';
        }, 2900);
      };
      enter?.addEventListener('click', open);
      const motion = matchMedia('(prefers-reduced-motion: reduce)');
      const pointer = matchMedia('(pointer: coarse)');
      const target = new T.Vector3();
      const current = new T.Spherical(), next = new T.Spherical();
      const paintColor = new T.Color(), panelColor = new T.Color();
      room.camera.position.fromArray(views[0]);
      let width=0, height=0, ratio=0, visible=false;
      const draw = (time, delta) => {
        lastTime = time;
        const bounds = panes.map(([element]) => element.getBoundingClientRect());
        const w=window.innerWidth, h=window.innerHeight;
        const nextRatio=Math.min(window.devicePixelRatio || 1,pointer.matches?1.5:2);
        if(w!==width || h!==height || nextRatio!==ratio) {
          renderer.setPixelRatio(nextRatio); renderer.setSize(w,h,false);
          width=w;height=h;ratio=nextRatio;
        }
        if (!visible && !bounds.some((rect)=>rect.bottom>0 && rect.top<h)) return;
        renderer.setScissorTest(false); renderer.clear();
        visible=false;
        for (let i=0;i<panes.length;i++) {
          const [element] = panes[i];
          const rect = bounds[i];
          const left=Math.max(0,rect.left), top=Math.max(0,rect.top);
          const right=Math.min(w,rect.right), bottom=Math.min(h,rect.bottom);
          if (right<=left || bottom<=top) continue;
          const active = panes[i][1].build ? (panes[i][1] = panes[i][1].build()) : panes[i][1];
          if(active.update) active.update(rect.width/rect.height, motion.matches || openedAt===null ? 0 : time-openedAt, yaw, motion.matches ? 1 : 1-Math.exp(-Math.min(delta,50)/140), element, motion.matches ? 0 : time, asset);
          else {
        const state=showroom.getSnapshot();
        const index=cars.findIndex((entry)=>entry.id===state.carId);
        const entry=cars[index];
        const selected=entry.paints[state.paints[entry.id] ?? 0];
        applyCarModel(room.car, room.paint, entry.id, asset);
        const blend=motion.matches ? 1 : 1-Math.exp(-Math.min(delta,50)/100);
        room.paint.color.lerp(paintColor.set(selected.color),blend);
        room.paint.metalness=selected.metal;
        room.panel.color.lerp(panelColor.set(selected.light).multiplyScalar(.45),blend);
        room.car.scale.set(1+index*.013,1+(index%3)*.055,1-(index%4)*.025);
        room.camera.aspect=rect.width/rect.height;
        target.fromArray(views[Number(pane.dataset.view)] ?? views[0]);
        target.multiplyScalar(Math.max(1,1.15/room.camera.aspect));
        // Interpolate directions on a sphere so switching opposite views cannot cut through the car.
        current.setFromVector3(room.camera.position);
        next.setFromVector3(target);
        current.theta+=Math.atan2(Math.sin(next.theta-current.theta),Math.cos(next.theta-current.theta))*blend;
        current.phi=T.MathUtils.lerp(current.phi,next.phi,blend);
        current.radius=T.MathUtils.lerp(current.radius,next.radius,blend);
        room.camera.position.setFromSpherical(current);
        room.camera.lookAt(0,.53,0); room.camera.updateProjectionMatrix();
          }
        renderer.setViewport(rect.left,h-rect.bottom,rect.width,rect.height);
        renderer.setScissor(left,h-bottom,right-left,bottom-top); renderer.setScissorTest(true);
        renderer.render(active.scene,active.camera);
        visible=true;
        }
        if (visible) document.documentElement.dataset.showroom3d = 'ready';
      };
      const lost = (event) => { event.preventDefault(); canvas.hidden=true; delete document.documentElement.dataset.showroom3d; gsap.ticker.remove(draw); };
      const restored = () => { canvas.hidden=false; width=0; gsap.ticker.add(draw); };
      canvas.addEventListener('webglcontextlost',lost);
      canvas.addEventListener('webglcontextrestored',restored);
      gsap.ticker.add(draw);
      cleanup = () => {
        gsap.ticker.remove(draw);
        canvas.removeEventListener('webglcontextlost',lost);
        canvas.removeEventListener('webglcontextrestored',restored);
        clearTimeout(enterTimer);
        enter?.removeEventListener('click',open);
        exterior?.removeEventListener('pointerdown',dragStart);
        exterior?.removeEventListener('pointermove',dragMove);
        exterior?.removeEventListener('lostpointercapture',dragEnd);
        delete document.documentElement.dataset.showroom3d;
        for (const [, {scene}] of panes) scene?.traverse((node) => { node.geometry?.dispose(); node.material?.dispose(); });
        asset?.traverse((node) => { node.geometry?.dispose(); node.material?.dispose(); });
        renderer.dispose();
      };
    };
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      start().catch(() => {});
    }, { rootMargin: '600px' });
    document.querySelectorAll('[data-webgl-pane]').forEach((element) => observer.observe(element));
    return () => { disposed=true; observer.disconnect(); cleanup(); };
  }, []);
  return <canvas ref={ref} className="showroom-canvas" style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} aria-hidden="true" />;
}

function buildShowroom(T, indoors) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, 1, .1, 170);
  scene.background = new T.Color('#060e1c');
  scene.fog = new T.FogExp2('#060e1c', .017);
  const metal = new T.MeshStandardMaterial({ color: '#303a48', metalness: .35, roughness: .57 });
  const roof = new T.MeshStandardMaterial({ color: '#161e2b', roughness: .68 });
  const floor = new T.MeshStandardMaterial({color:'#222d3a',roughness:.3,transparent:true,opacity:.83});
  const neon = new T.MeshBasicMaterial({ color: '#d6eaff' });
  const glass = new T.MeshStandardMaterial({color:'#778da6',transparent:true,opacity:.23,roughness:.18,metalness:.2});
  const box = (material,w,h,d,x,y,z) => {
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z); scene.add(mesh); return mesh;
  };
  const beam = (material, x1,y1,x2,y2,z,thickness) => {
    const mesh=box(material, Math.hypot(x2-x1,y2-y1),thickness,thickness,(x1+x2)/2,(y1+y2)/2,z);
    mesh.rotation.z=Math.atan2(y2-y1,x2-x1); return mesh;
  };
  box(floor,130,.01,130,0,-.005,0);
  const rows=[];
  const blades=[];
  if (!indoors) {
    for (const side of [-1,1]) {
      box(roof,11,.32,6,side*13,3.6,-7);
      box(glass,11,3.4,.15,side*13,1.75,-4);
      box(neon,11,.07,.12,side*13,3.43,-3.92);
      for(let i=0;i<7;i++) box(metal,.09,3.45,.2,side*13-5+i*1.65,1.72,-3.93);
      box(new T.MeshBasicMaterial({color:'#253c5a'}),10,3.2,.15,side*13,1.67,-9.8);
      beam(neon,side*7.5,5.2,0,9.4,-3.85,.09);
      box(neon,.08,5.1,.1,side*7.5,2.6,-3.85);
    }
    for(let i=0;i<42;i++) {
      const x=(i-20.5)*.35, h=9.16-Math.abs(x)*.56;
      const mesh=box(i%2 ? metal : roof,.322,h,.13,x,h/2,-4);
      blades.push({mesh,x});
    }
    box(new T.MeshBasicMaterial({color:'#576f8b'}),14,.14,1,0,.08,-5);
  } else {
    for(let i=0;i<9;i++) {
      const z=4-i*5.4;
      for(const side of [-1,1]) {
        beam(neon,side*8,5,0,9,z,.062);
        box(neon,.06,5,.06,side*8,2.5,z);
      }
    }
    box(roof,.3,6,52,-8.2,3,-17);box(roof,.3,6,52,8.2,3,-17);
    box(roof,17,8,.35,0,4,-42);
  }
  for (let i=0;i<cars.length;i++) {
    const model=buildStudio(T,true);
    const side=i%2 ? 1 : -1;
    const x=indoors?side*5.6:(i-3)*3.5;
    const z=indoors?-i*4.9:1.4+Math.abs(i-3)*.22;
    model.car.position.set(x,.012,z);
    model.car.rotation.y=indoors?-side*.95:(i-3)*-.08;
    model.car.scale.set(1+i*.014,1+(i%3)*.05,.95+(i%4)*.035);
    scene.add(model.car);
    const reflection=model.car.clone();
    reflection.scale.y*=-1;
    reflection.position.y=-.017;
    scene.add(reflection);
    const panel=indoors ? box(new T.MeshBasicMaterial(),.06,3.8,4.2,side*8,1.95,z):null;
    rows.push({ ...model, reflection, panel, x, z });
  }
  scene.add(new T.HemisphereLight('#bcd6ff','#536075',2.15));
  const light=new T.DirectionalLight('#dbeaff',3.4);light.position.set(1,7,8);scene.add(light);
  const rim=new T.DirectionalLight('#7aabff',2);rim.position.set(-4,5,-6);scene.add(rim);
  let bay = 0;
  return {scene,camera,update(aspect,time,yaw,blend,_element,_clock,asset) {
    const state=showroom.getSnapshot();
    const chosen=cars.findIndex(({id})=>id===state.carId);
    camera.aspect=aspect;
    for (const [index,row] of rows.entries()) {
      const selection=cars[index].paints[state.paints[cars[index].id]??0];
      applyCarModel(row.car,row.paint,cars[index].id,asset);
      applyCarModel(row.reflection,row.paint,cars[index].id,asset);
      row.paint.color.set(selection.color);row.paint.metalness=selection.metal;
      if(row.panel) row.panel.material.color.set(selection.light).multiplyScalar(index === chosen ? .8 : .36);
      if(!indoors) {
        const p=T.MathUtils.clamp((time-.15-index*.055)/1.7,0,1);
        row.car.position.set(row.x+(index-3)*p*p*1.6,.012,row.z+p*p*37);
        row.reflection.position.x=row.car.position.x;row.reflection.position.z=row.car.position.z;
      }
    }
    if(indoors) {
      bay=T.MathUtils.lerp(bay,chosen,blend);
      const stop=Math.floor(bay);
      const x=T.MathUtils.lerp(rows[stop].x,rows[Math.min(6,stop+1)].x,bay-stop);
      camera.position.set(0,2.45,8.3-bay*4.9);
      camera.lookAt(x*.46,1.7,-7-bay*4.9);
    } else {
      for(const {mesh,x} of blades) {
        const turn=T.MathUtils.smoothstep(time-Math.abs(x)*.075,.25,1.26);
        const slide=T.MathUtils.smoothstep(time-Math.abs(x)*.035,1.05,2.38);
        mesh.rotation.y=turn*Math.PI/2;
        mesh.position.x=x+Math.sign(x)*slide*(8-Math.abs(x)*.44);
      }
      const approach=T.MathUtils.smoothstep(time,1.62,2.9);
      const distance=Math.max(25,30/Math.max(aspect,.6));
      camera.position.set(Math.sin(yaw)*distance*(1-approach),3.8-approach*1.55,Math.cos(yaw)*distance*(1-approach)+approach*-3.55);
      camera.lookAt(0,3.05-approach*1.3,-5.3-approach*5);
    }
    camera.updateProjectionMatrix();
  }};
}

function buildTrack(T, kind) {
  const race = kind === 'race', booking = kind === 'booking';
  const scene = new T.Scene();
  scene.background = new T.Color(race ? '#dfe8f2' : '#101823');
  const camera = new T.PerspectiveCamera(40, 1, .1, 180);
  const addBox = (material,w,h,d,x,y,z) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z); scene.add(mesh); return mesh;
  };
  addBox(new T.MeshStandardMaterial({color:race?'#687a91':'#1c2a39',roughness:.65}),90,.1,145,0,-.065,28);
  const white = new T.MeshBasicMaterial({color:race?'#dbe5ef':'#8297b2'});
  const paintWall = new T.MeshBasicMaterial({color:'#4098ef'});
  if (booking) {
    addBox(paintWall,13,3.7,.2,0,1.83,-3.4);
    for (let i=-6;i<=6;i++) addBox(white,.023,3.7,.03,i,1.83,-3.28);
  }
  const stripes=[];
  if (!booking) for (let i=0;i<8;i++) {
    const x=(i-3.5)*2.65;
    if (race) for (let j=0;j<13;j++) stripes.push({mesh:addBox(white,.05,.015,1.6,x,0,j*4-19),j});
    else addBox(white,.035,.015,5,x,0,0);
  }
  const models = (booking ? [cars[0]] : cars).map((_, i) => {
    const model=buildStudio(T,true);
    model.car.position.x=booking?0:(i-3)*2.65;
    model.car.rotation.y=booking?.42:0;
    scene.add(model.car);
    return model;
  });
  scene.add(new T.HemisphereLight('#e9f2ff','#606f83',2.35));
  const key = new T.DirectionalLight('#ffffff',3);key.position.set(-2,8,7);scene.add(key);
  return {scene,camera,update(aspect,_,__,___,element,_clock,asset) {
    const time = Number(element.dataset.raceTime ?? 0);
    const state = showroom.getSnapshot();
    models.forEach(({car,paint},i) => {
      const entry=booking?cars.find(({id})=>id===state.carId):cars[i];
      const selected=entry.paints[state.paints[entry.id]??0];
      applyCarModel(car,paint,entry.id,asset);
      paint.color.set(selected.color);paint.metalness=selected.metal;
      if(booking) paintWall.color.set(selected.light).multiplyScalar(.49);
      if(race) {
        const p=Math.min(1,time/entry.sprint);
        car.position.z=(p*p*(3-p))*2.8;
      }
    });
    for(const {mesh,j} of stripes) mesh.position.z=((j*4-time*time*2.3)%52+52)%52-20;
    const distance=Math.max(1, (booking ? 1.2 : 2.3)/aspect);
    camera.aspect=aspect;
    if(booking) camera.position.set(5*distance,2.65*distance,7.8*distance);
    else if(race) camera.position.set(0,12*distance,14*distance);
    else camera.position.set(0,15*distance,.01);
    camera.lookAt(0,.2,race?2.5:0);camera.updateProjectionMatrix();
  }};
}

function buildTunnel(T) {
  const {scene,camera,car,paint,panel}=buildStudio(T);
  scene.background.set('#060d21');
  panel.color.set('#101e41');
  const lines = new T.Group(); scene.add(lines);
  const flowMaterial = new T.LineBasicMaterial({color:'#7db6ff',transparent:true,opacity:.28});
  const pulsePoints = new Float32Array(96*3);
  const pulseGeometry = new T.BufferGeometry();
  pulseGeometry.setAttribute('position',new T.BufferAttribute(pulsePoints,3));
  const particles = new T.Points(pulseGeometry,new T.PointsMaterial({color:'#b5e5ff',size:.045,transparent:true,opacity:.83}));
  particles.frustumCulled=false;lines.add(particles);
  const point = (i,z) => {
    const x=(i%16-7.5)*.175;
    const y=.23+Math.floor(i/16)*.175;
    const deflect=Math.exp(-((z/2.25)**2));
    return [x+Math.sign(x)*deflect*(1-Math.abs(x)/1.7)*.7,y+deflect*(1-Math.abs(x)/1.75)*.69,z];
  };
  for(let i=0;i<96;i++) {
    const positions=Array.from({length:50},(_,j)=>point(i,-7+j*14/49)).flat();
    const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    lines.add(new T.Line(geometry,flowMaterial));
  }
  return {scene,camera,update(aspect,_,__,___,element,time,asset) {
    const entry=cars.find(candidate=>candidate.id===element.dataset.tunnelCar)??cars[0];
    const selected=entry.paints[showroom.getSnapshot().paints[entry.id]??0];
    applyCarModel(car,paint,entry.id,asset);
    paint.color.set(selected.color);paint.metalness=selected.metal;
    car.scale.y=1+(cars.indexOf(entry)%3)*.06;
    lines.visible=element.dataset.flow==='true';
    if(lines.visible) {
      for(let i=0;i<96;i++) pulsePoints.set(point(i,7-(i*.317+time*3.2)%14),i*3);
      pulseGeometry.attributes.position.needsUpdate=true;
    }
    const distance=Math.max(1,1.45/aspect);
    camera.aspect=aspect;camera.position.set(7.4*distance,2.1*distance,4.1*distance);
    camera.lookAt(0,.46,0);camera.updateProjectionMatrix();
  }};
}
