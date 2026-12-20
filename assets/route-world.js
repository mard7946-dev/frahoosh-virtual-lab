/* Three-dimensional route world for Farahoosh Virtual Lab.
 * Uses a pinned Three.js global loaded by games.html.
 * All scene assets in this first slice are procedural meshes; no external model files.
 */
(()=> {
  const THREE=window.THREE;
  const host=document.getElementById("routeScene3d");
  if(!host)return;
  if(!THREE){
    host.innerHTML='<div class="route-world-error">بارگذاری موتور سه‌بعدی انجام نشد. اتصال اینترنت را بررسی و صفحه را دوباره بارگذاری کن.</div>';
    window.RouteWorld={ready:false,setRoute:()=>0,setVehicle:()=>{},update:()=>{},getPointAt:()=>({x:0,z:0}),render:()=>{}};
    return;
  }
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x9bc7dc);
  scene.fog=new THREE.Fog(0x9bc7dc,75,260);
  const camera=new THREE.PerspectiveCamera(58,1,.1,600);
  camera.position.set(0,7,13);
  let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});}
  catch(error){
    host.innerHTML='<div class="route-world-error">مرورگر یا دستگاه امکان اجرای گرافیک سه‌بعدی را فراهم نکرد. لطفاً از مرورگر به‌روز استفاده کن.</div>';
    window.RouteWorld={ready:false,setRoute:()=>0,setVehicle:()=>{},update:()=>{},getPointAt:()=>({x:0,z:0}),render:()=>{}};
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  host.appendChild(renderer.domElement);
  const hemi=new THREE.HemisphereLight(0xe5f5ff,0x596a43,2.1);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffedcf,3.0);
  sun.position.set(-35,55,28);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;
  sun.shadow.bias=-.0002;scene.add(sun);
  const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
  const grassMat=mat(0x628c54),roadMat=mat(0x303a40),edgeMat=mat(0xc5c5b9),sidewalkMat=mat(0xaaa99f),lineMat=mat(0xf4e6a8);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),grassMat);
  ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
  const hillMat=mat(0x78966c);
  for(let i=0;i<9;i++){
    const hill=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),hillMat);
    hill.scale.set(18+i%3*8,5+i%4*2,13+i%2*9);
    hill.position.set((i-4)*43,1,-125-(i%3)*20);hill.receiveShadow=true;scene.add(hill);
  }
  const worldRoot=new THREE.Group();scene.add(worldRoot);
  const routeRoot=new THREE.Group();scene.add(routeRoot);
  const propRoot=new THREE.Group();scene.add(propRoot);
  const actorRoot=new THREE.Group();scene.add(actorRoot);
  let curve=null,pathLength=0,actor=null,vehicle="walk",walkRig=null,vehicleRig=null,clock=0;
  let cameraYaw=2.2,cameraDistance=10,dragging=false,lastPointer=null,topDownMode=false,topDownTarget=v(0,0,0),topDownHeight=40;
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  function addMesh(parent,geometry,material,x=0,y=0,z=0,cast=true){
    const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;
  }
  function makeTree(parent,x,z,scale=1){
    const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);
    addMesh(g,new THREE.CylinderGeometry(.13,.2,1.35,8),mat(0x705039),0,.68,0);
    addMesh(g,new THREE.ConeGeometry(.9,2.2,9),mat(0x356b42),0,2.15,0);
    addMesh(g,new THREE.ConeGeometry(.67,1.7,9),mat(0x477f4b),0,2.85,0);
  }
  function makeHouse(parent,x,z,rotation=0){
    const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;parent.add(g);
    const wall=mat([0xd8cbb1,0xc8d7d4,0xe0d5c7][Math.floor(Math.abs(x+z))%3]);
    addMesh(g,new THREE.BoxGeometry(6,3.2,5),wall,0,1.6,0);
    const roof=addMesh(g,new THREE.ConeGeometry(4.5,2.2,4),mat(0x765346),0,4.2,0);
    roof.rotation.y=Math.PI/4;
    for(const wx of [-1.8,1.8]){
      addMesh(g,new THREE.BoxGeometry(.85,1,.08),mat(0x5b9bb1),wx,2,2.54);
      addMesh(g,new THREE.BoxGeometry(.95,.1,.12),mat(0xf1ead9),wx,2,2.6);
    }
    addMesh(g,new THREE.BoxGeometry(1,2,.12),mat(0x614d3c),0,1,2.57);
  }
  function buildEnvironment(){
    while(worldRoot.children.length)worldRoot.remove(worldRoot.children[0]);
  }
  function buildRouteProps(){
    while(propRoot.children.length)propRoot.remove(propRoot.children[0]);
    if(!curve||topDownMode)return;
    const poleMat=mat(0x4c5558),lampMat=mat(0xffe6a1);
    for(let i=1;i<20;i++){
      const t=i/20,p=curve.getPointAt(t),tan=curve.getTangentAt(t).normalize(),n=v(tan.z,0,-tan.x).normalize();
      for(const side of [-1,1]){
        const treePos=p.clone().addScaledVector(n,side*(11.5+(i%3)*1.2));
        if(i%2===0)makeTree(propRoot,treePos.x,treePos.z,.78+(i%4)*.12);
        if(i%6===2){
          const housePos=p.clone().addScaledVector(n,side*25);
          makeHouse(propRoot,housePos.x,housePos.z,Math.atan2(-tan.x,-tan.z));
        }
        if(i%2===1){
          const lx=p.x+n.x*side*8.2,lz=p.z+n.z*side*8.2;
          addMesh(propRoot,new THREE.CylinderGeometry(.065,.1,4.7,8),poleMat,lx,2.35,lz);
          addMesh(propRoot,new THREE.BoxGeometry(.8,.08,.08),poleMat,lx-n.x*side*.35,4.55,lz-n.z*side*.35);
          addMesh(propRoot,new THREE.SphereGeometry(.2,10,8),lampMat,lx-n.x*side*.7,4.48,lz-n.z*side*.7);
        }
      }
    }
  }
  function makeRibbon(points,width,material,parent,height=.025){
    const positions=[],indices=[],uv=[];
    for(let i=0;i<points.length;i++){
      const p=points[i],t=curve.getTangentAt(Math.min(.9999,Math.max(.0001,i/(points.length-1)))).normalize();
      const n=v(t.z,0,-t.x).normalize();
      positions.push(p.x+n.x*width/2,height,p.z+n.z*width/2,p.x-n.x*width/2,height,p.z-n.z*width/2);
      uv.push(0,i/10,1,i/10);
      if(i<points.length-1){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=addMesh(parent,geo,material,0,0,0,false);mesh.material.side=THREE.DoubleSide;return mesh;
  }
  function buildRoad(){
    while(routeRoot.children.length)routeRoot.remove(routeRoot.children[0]);
    if(!curve)return;
    const samples=Array.from({length:181},(_,i)=>curve.getPointAt(i/180));
    makeRibbon(samples,15,sidewalkMat,routeRoot,.018);
    makeRibbon(samples,9,edgeMat,routeRoot,.032);
    makeRibbon(samples,7.4,roadMat,routeRoot,.046);
    for(let i=0;i<90;i+=2){
      const p=curve.getPointAt((i+.5)/90),t=curve.getTangentAt((i+.5)/90);
      const dash=addMesh(routeRoot,new THREE.BoxGeometry(.16,.035,1.45),lineMat,p.x,.075,p.z,false);
      dash.rotation.y=Math.atan2(-t.x,-t.z);
    }
    const start=curve.getPointAt(0),finish=curve.getPointAt(1);
    const markerMat=mat(0x35d5b6);
    addMesh(routeRoot,new THREE.CylinderGeometry(.17,.17,2.4,12),markerMat,start.x,1.2,start.z);
    addMesh(routeRoot,new THREE.SphereGeometry(.42,16,12),mat(0xffd078),finish.x,1.15,finish.z);
    const sign=addMesh(routeRoot,new THREE.BoxGeometry(1.3,.8,.08),mat(0x226b61),finish.x,2.5,finish.z);
    sign.rotation.y=Math.PI;
  }
  function limb(parent,x,y,len,radius,material){
    const pivot=new THREE.Group();pivot.position.set(x,y,0);parent.add(pivot);
    addMesh(pivot,new THREE.CylinderGeometry(radius*.78,radius,len,12),material,0,-len/2,0);
    addMesh(pivot,new THREE.SphereGeometry(radius,12,10),material,0,-len,0);
    return pivot;
  }
  function makeHuman(parent,seated=false){
    // Stylized, fully modelled 3D school student. Face points toward local -Z.
    const g=new THREE.Group();parent.add(g);
    const skin=mat(0xe4b18b,.72),skinShadow=mat(0xc98e6c,.78);
    const shirt=mat(0x247f9b,.72),shirtLight=mat(0x42a3b8,.7);
    const pants=mat(0x243b5a,.82),shoe=mat(0x202832,.78);
    const hair=mat(0x30251f,.92),white=mat(0xf7f5ed,.42);
    const eye=mat(0x201c1a,.35),iris=mat(0x4c3022,.35),bag=mat(0x9a4939,.82);
    // Torso, waist and school shirt details.
    addMesh(g,new THREE.BoxGeometry(.67,.78,.38),shirt,0,1.34,0);
    addMesh(g,new THREE.BoxGeometry(.58,.13,.39),pants,0,.91,0);
    addMesh(g,new THREE.BoxGeometry(.69,.13,.4),shirtLight,0,1.69,0);
    // Shirt collar, placket and buttons.
    const collarL=addMesh(g,new THREE.BoxGeometry(.16,.12,.08),white,-.105,1.72,-.205);collarL.rotation.z=-.28;
    const collarR=addMesh(g,new THREE.BoxGeometry(.16,.12,.08),white,.105,1.72,-.205);collarR.rotation.z=.28;
    addMesh(g,new THREE.BoxGeometry(.045,.36,.025),shirtLight,0,1.43,-.205);
    for(let i=0;i<3;i++)addMesh(g,new THREE.SphereGeometry(.018,8,6),white,0,1.56-i*.105,-.225,false);
    // Neck, head, ears, expressive cartoon face.
    addMesh(g,new THREE.CylinderGeometry(.105,.12,.18,14),skin,0,1.82,0);
    addMesh(g,new THREE.SphereGeometry(.285,24,20),skin,0,2.13,-.015);
    addMesh(g,new THREE.SphereGeometry(.075,12,10),skinShadow,-.28,2.12,0);
    addMesh(g,new THREE.SphereGeometry(.075,12,10),skinShadow,.28,2.12,0);
    // Hair cap and side locks.
    const cap=addMesh(g,new THREE.SphereGeometry(.294,24,16,0,Math.PI*2,0,Math.PI*.58),hair,0,2.19,.005);
    addMesh(g,new THREE.SphereGeometry(.105,14,10),hair,-.22,2.12,.025);
    addMesh(g,new THREE.SphereGeometry(.105,14,10),hair,.22,2.12,.025);
    for(let i=0;i<5;i++){
      const x=(i-2)*.095;
      const tuft=addMesh(g,new THREE.ConeGeometry(.075,.19,9),hair,x,2.38+((i%2)*.025),-.025);
      tuft.rotation.z=(i-2)*-.13;
    }
    // Eyes, pupils, brows, nose and friendly smile on the front plane.
    for(const x of [-.105,.105]){
      addMesh(g,new THREE.SphereGeometry(.052,14,12),white,x,2.15,-.254);
      addMesh(g,new THREE.SphereGeometry(.027,12,10),iris,x,2.15,-.299);
      addMesh(g,new THREE.SphereGeometry(.014,10,8),eye,x,2.15,-.319);
      const brow=addMesh(g,new THREE.BoxGeometry(.105,.025,.025),hair,x,2.235,-.255);brow.rotation.z=x<0?-.12:.12;
    }
    addMesh(g,new THREE.SphereGeometry(.04,12,10),skinShadow,0,2.075,-.29);
    const smileCurve=new THREE.CatmullRomCurve3([v(-.075,2.015,-.274),v(0,1.99,-.292),v(.075,2.015,-.274)]);
    const smile=new THREE.Mesh(new THREE.TubeGeometry(smileCurve,12,.012,6,false),eye);g.add(smile);
    // Backpack visible from rear, with straps and top loop.
    addMesh(g,new THREE.BoxGeometry(.48,.58,.2),bag,0,1.38,.285);
    addMesh(g,new THREE.BoxGeometry(.4,.12,.215),mat(0xb9654c),0,1.13,.3);
    for(const x of [-.255,.255]){
      const strap=addMesh(g,new THREE.BoxGeometry(.075,.57,.055),bag,x,1.4,.205);
      strap.rotation.z=x<0?-.12:.12;
    }
    addMesh(g,new THREE.TorusGeometry(.09,.025,8,14,Math.PI),bag,0,1.72,.31);
    // Articulated arms with rounded hands.
    const arms=[limb(g,-.405,1.59,.48,.105,shirt),limb(g,.405,1.59,.48,.105,shirt)];
    const hands=[];
    arms.forEach((arm,i)=>{
      addMesh(arm,new THREE.SphereGeometry(.095,12,10),skin,0,-.52,-.005);
      hands.push(arm.children[arm.children.length-1]);
      addMesh(arm,new THREE.BoxGeometry(.205,.13,.19),shirtLight,0,-.13,0);
    });
    // Articulated legs and chunky trainers.
    const legs=[limb(g,-.19,.94,.58,.135,pants),limb(g,.19,.94,.58,.135,pants)];
    legs.forEach((leg,i)=>{
      addMesh(leg,new THREE.BoxGeometry(.23,.17,.4),shoe,0,-.61,-.12);
      addMesh(leg,new THREE.BoxGeometry(.235,.035,.28),white,0,-.535,-.16,false);
      addMesh(leg,new THREE.BoxGeometry(.04,.055,.16),shirtLight,0,-.56,-.31,false);
    });
    if(seated){
      g.position.set(0,.12,.2);g.rotation.x=.16;
      legs[0].rotation.x=-1.05;legs[1].rotation.x=-1.05;
      arms[0].rotation.x=-.8;arms[1].rotation.x=-.8;
      arms[0].rotation.z=-.16;arms[1].rotation.z=.16;
    }
    return {group:g,arms,legs,hands};
  }
  function makeBike(){
    const g=new THREE.Group(),metal=mat(0xd6e0e3,.45),rubber=mat(0x20262b),seat=mat(0x282e34);
    const wheelA=addMesh(g,new THREE.TorusGeometry(.43,.055,10,24),rubber,0,.52,-.82);wheelA.rotation.y=Math.PI/2;
    const wheelB=addMesh(g,new THREE.TorusGeometry(.43,.055,10,24),rubber,0,.52,.82);wheelB.rotation.y=Math.PI/2;
    const rod=(a,b,r=.045)=>{const d=new THREE.Vector3().subVectors(b,a);const m=addMesh(g,new THREE.CylinderGeometry(r,r,d.length(),8),metal,...a.clone().add(b).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());};
    const rear=v(0,.52,.82),front=v(0,.52,-.82),crank=v(0,.48,.05),top=v(0,1.12,-.48);
    rod(rear,crank);rod(crank,front);rod(rear,top);rod(top,front);rod(rear,top,.035);
    addMesh(g,new THREE.BoxGeometry(.34,.08,.2),seat,0,1.18,.2);
    rod(front,v(0,1.12,-.95),.035);addMesh(g,new THREE.BoxGeometry(.65,.07,.1),metal,0,1.12,-.95);
    return {group:g,wheels:[wheelA,wheelB]};
  }
  function makeCar(){
    const g=new THREE.Group(),body=mat(0x2e7893,.48),glass=new THREE.MeshStandardMaterial({color:0x9fc8d6,roughness:.25,transparent:true,opacity:.48}),rubber=mat(0x202327);
    addMesh(g,new THREE.BoxGeometry(2,0.75,3.7),body,0,.72,0);
    addMesh(g,new THREE.BoxGeometry(1.55,.8,1.9),glass,0,1.42,.15);
    addMesh(g,new THREE.BoxGeometry(1.85,.16,1.1),body,0,1.05,-1.05);
    const wheels=[];
    for(const x of [-1.02,1.02])for(const z of [-1.15,1.15]){
      const w=addMesh(g,new THREE.CylinderGeometry(.39,.39,.2,18),rubber,x,.43,z);w.rotation.z=Math.PI/2;wheels.push(w);
    }
    for(const x of [-.65,.65])addMesh(g,new THREE.BoxGeometry(.28,.18,.06),mat(0xffefc2),x,.82,-1.88);
    return {group:g,wheels};
  }
  function clearActor(){while(actorRoot.children.length)actorRoot.remove(actorRoot.children[0]);actor=null;walkRig=null;vehicleRig=null;}
  function setVehicle(kind){
    vehicle=kind;clearActor();
    if(kind==="car"){vehicleRig=makeCar();actor=vehicleRig.group;actorRoot.add(actor);walkRig=makeHuman(actor,true);walkRig.group.scale.setScalar(.62);walkRig.group.position.set(0,.38,.12);}
    else if(kind==="bike"){vehicleRig=makeBike();actor=vehicleRig.group;actorRoot.add(actor);walkRig=makeHuman(actor,true);}
    else {walkRig=makeHuman(actorRoot,false);actor=walkRig.group;}
    if(curve)update(0,0);
  }
  let curvePoints=[];
  function positionTopCamera(){
    if(!topDownMode||!curve)return;
    const xs=curvePoints.map(p=>p.x),zs=curvePoints.map(p=>p.z);
    const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
    topDownTarget.set((minX+maxX)/2,0,(minZ+maxZ)/2);
    const spanX=Math.max(12,maxX-minX+18),spanZ=Math.max(12,maxZ-minZ+18);
    const aspect=Math.max(.35,camera.aspect||1);
    const fitSpan=Math.max(spanZ,spanX/aspect);
    topDownHeight=Math.max(24,(fitSpan/2)/Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*1.22);
    camera.up.set(0,0,-1);
    camera.position.set(topDownTarget.x,topDownHeight,topDownTarget.z);
    camera.lookAt(topDownTarget);
  }
  function setRoute(rawPoints){
    const pts=rawPoints.map(p=>v(p.x,0,-p.z));
    curvePoints=pts;
    topDownMode=rawPoints.length>=50;
    const cumulative=[0];
    for(let i=1;i<pts.length;i++)cumulative.push(cumulative[i-1]+pts[i].distanceTo(pts[i-1]));
    pathLength=cumulative[cumulative.length-1];
    // Piecewise-linear geometry preserves the exact straight segments and vertices
    // selected in the physics experiment instead of smoothing corners.
    const segmentAt=t=>{
      const target=Math.max(0,Math.min(1,t))*pathLength;
      let i=1;while(i<cumulative.length-1&&cumulative[i]<target)i++;
      const span=Math.max(.000001,cumulative[i]-cumulative[i-1]);
      return {i,local:Math.max(0,Math.min(1,(target-cumulative[i-1])/span))};
    };
    curve={
      getLength:()=>pathLength,
      getPointAt:t=>{const q=segmentAt(t);return pts[q.i-1].clone().lerp(pts[q.i],q.local);},
      getTangentAt:t=>{const q=segmentAt(t);return pts[q.i].clone().sub(pts[q.i-1]).normalize();}
    };
    buildRoad();
    buildRouteProps();
    if(topDownMode)positionTopCamera();
    else camera.up.set(0,1,0);
    if(actor)update(0,0);
    return pathLength;
  }
  function getPointAt(distance){
    if(!curve)return{x:0,z:0};
    const p=curve.getPointAt(Math.max(0,Math.min(1,distance/Math.max(pathLength,.001))));
    return{x:p.x,z:-p.z};
  }
  function update(distance,dt=0){
    if(!curve||!actor)return;
    clock+=dt;
    const t=Math.max(0,Math.min(1,distance/Math.max(pathLength,.001)));
    const p=curve.getPointAt(t),tan=curve.getTangentAt(Math.min(.9999,Math.max(.0001,t))).normalize();
    actor.position.set(p.x,0,p.z);
    actor.rotation.y=Math.atan2(-tan.x,-tan.z);
    if(walkRig){
      const swing=Math.sin(clock*8.5)*.55;
      if(vehicle==="walk"){
        walkRig.legs[0].rotation.x=swing;walkRig.legs[1].rotation.x=-swing;
        walkRig.arms[0].rotation.x=-swing*.7;walkRig.arms[1].rotation.x=swing*.7;
      }else{
        walkRig.legs[0].rotation.x=-1.05+Math.sin(clock*8)*.16;
        walkRig.legs[1].rotation.x=-1.05-Math.sin(clock*8)*.16;
        if(vehicleRig?.wheels)vehicleRig.wheels.forEach(w=>w.rotation.z+=dt*8);
      }
    }
    if(vehicle==="car"&&vehicleRig?.wheels)vehicleRig.wheels.forEach(w=>w.rotation.y+=dt*6);
    if(!topDownMode){
      const behind=v(-tan.x,0,-tan.z);
      const desired=p.clone().add(behind.multiplyScalar(cameraDistance)).add(v(0,5.1,0));
      if(cameraYaw){const offset=desired.clone().sub(p).applyAxisAngle(v(0,1,0),cameraYaw);desired.copy(p).add(offset);}
      camera.position.lerp(desired,.12);
      camera.lookAt(p.clone().add(v(0,1.15,0)));
    }
  }
  function resize(){
    const w=Math.max(320,host.clientWidth),h=Math.max(300,host.clientHeight);
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
    if(topDownMode)positionTopCamera();
  }
  function render(){
    if(host.offsetParent!==null)renderer.render(scene,camera);
    requestAnimationFrame(render);
  }
  renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;lastPointer={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);});
  renderer.domElement.addEventListener("pointermove",e=>{if(!dragging||!lastPointer)return;cameraYaw+=(e.clientX-lastPointer.x)*.004;cameraDistance=Math.max(7,Math.min(17,cameraDistance+(e.clientY-lastPointer.y)*.025));lastPointer={x:e.clientX,y:e.clientY};});
  const stopDrag=()=>{dragging=false;lastPointer=null;};
  renderer.domElement.addEventListener("pointerup",stopDrag);renderer.domElement.addEventListener("pointercancel",stopDrag);
  buildEnvironment();setVehicle("walk");resize();window.addEventListener("resize",resize);
  if("ResizeObserver" in window){const observer=new ResizeObserver(resize);observer.observe(host);}
  requestAnimationFrame(render);
  window.RouteWorld={ready:true,setRoute,setVehicle,update,getPointAt,render:()=>renderer.render(scene,camera)};
})();