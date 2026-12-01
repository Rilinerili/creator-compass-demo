import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';

export function createBookStack(T,scene,makeTexture){
 let seed=427;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const fiber=makeTexture((c,w,h)=>{c.fillStyle='#b5b2a8';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){c.fillStyle=y%2?'#8c8b8140':'#e3dfcd55';c.fillRect(0,y,w,1);}for(let x=0;x<w;x+=3){c.fillStyle=x%2?'#77786b24':'#f6f0d32b';c.fillRect(x,0,1,h);}for(let i=0;i<18000;i++){c.fillStyle=random()>.5?'#ffffff13':'#00000015';c.fillRect(random()*w,random()*h,1,1);}},512,512);
 fiber.wrapS=fiber.wrapT=T.RepeatWrapping;fiber.repeat.set(3,2);
 const pageMap=makeTexture((c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c6bda5');g.addColorStop(.13,'#eee4cb');g.addColorStop(.53,'#ded3b8');g.addColorStop(.88,'#e9dfc4');g.addColorStop(1,'#b1a991');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=3+Math.floor(random()*3)){c.fillStyle=`rgba(92,78,56,${.06+random()*.14})`;c.fillRect(0,y,w,1);c.fillStyle='#fff9df54';c.fillRect(0,y+1,w,1);}
  for(let i=0;i<15000;i++){c.fillStyle=random()>.5?'#ffffff0c':'#59482e0c';c.fillRect(random()*w,random()*h,1,1);}
 },1024,512);
 const paper=new T.MeshStandardMaterial({map:pageMap,color:'#fff8e6',bumpMap:pageMap,bumpScale:.0015,roughness:.96});
 const shadowMap=makeTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,w*.16,w/2,h/2,w*.5);g.addColorStop(0,'#20180fc4');g.addColorStop(.65,'#20180f66');g.addColorStop(1,'#20180f00');c.fillStyle=g;c.fillRect(0,0,w,h);},256,256);
 const mesh=(geometry,material,parent,x=0,y=0,z=0)=>{const o=new T.Mesh(geometry,material);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;};
 const configs=[
  {w:1.49,d:.92,t:.17,x:-3.88,z:.27,angle:-.035,color:'#56676b',title:'THE ART OF NOTICING',author:'A FIELD GUIDE',year:'01'},
  {w:1.40,d:.87,t:.17,x:-3.82,z:.29,angle:Math.PI+.048,color:'#a77f5b',title:'ON CREATIVE WORK',author:'STUDIO EDITIONS',year:'02'},
  {w:1.47,d:.90,t:.19,x:-3.86,z:.25,angle:.018,color:'#4e6964',title:'EVERYDAY NOTES',author:'IDEAS & OBSERVATIONS',year:'03'}
 ];
 let bottom=1.752;
 for(const cfg of configs){
  const {w,d,t,title,author,year}=cfg,g=new T.Group();g.position.set(cfg.x,bottom,cfg.z);g.rotation.y=cfg.angle;scene.add(g);
  const cloth=new T.MeshStandardMaterial({color:cfg.color,bumpMap:fiber,bumpScale:.0014,roughnessMap:fiber,roughness:.8});
  mesh(new RoundedBoxGeometry(w,.015,d,4,.005),cloth,g,0,.0075,0);mesh(new RoundedBoxGeometry(w,.015,d,4,.005),cloth,g,0,t-.0075,0);
  // A slightly irregular book block with recessed fore-edges, rather than solid foam slabs.
  const pages=new T.BoxGeometry(w-.045,t-.037,d-.064,12,72,8),pos=pages.attributes.position;
  for(let i=0;i<pos.count;i++){const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);if(Math.abs(x)>(w-.05)/2)pos.setX(i,x+Math.sin(y*4100)*.0007);if(Math.abs(z)>(d-.07)/2)pos.setZ(i,z+Math.sin(y*3200+.7)*.0012);}
  pages.computeVertexNormals();mesh(pages,paper,g,0,t/2,-.012);
  // Rounded, cloth-wrapped spine, with a gold title and a darker hinge crease at either end.
  const spineMap=makeTexture((c,W,H)=>{c.fillStyle=cfg.color;c.fillRect(0,0,W,H);const shade=c.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#00000055');shade.addColorStop(.2,'#ffffff12');shade.addColorStop(.5,'#ffffff20');shade.addColorStop(.82,'#00000008');shade.addColorStop(1,'#00000066');c.fillStyle=shade;c.fillRect(0,0,W,H);for(let i=0;i<15000;i++){c.fillStyle=random()>.5?'#ffffff0a':'#0000000d';c.fillRect(random()*W,random()*H,1,1);}c.fillStyle='#d6c291';c.fillRect(35,27,2,H-54);c.fillRect(W-37,27,2,H-54);c.font='500 31px Georgia, serif';c.fillText(title,75,H*.58);c.font='17px Georgia, serif';c.fillStyle='#baa878';c.fillText(year,W-111,H*.56);},1024,160);
  const spineMaterial=new T.MeshStandardMaterial({map:spineMap,bumpMap:fiber,bumpScale:.0007,roughness:.66});
  const positions=[],uvs=[],indices=[],n=24;
  for(let j=0;j<=n;j++){const theta=-Math.PI/2+j/n*Math.PI;for(let side=0;side<2;side++){positions.push((side-.5)*(w-.012),t/2+Math.sin(theta)*(t/2-.008),d/2-.028+Math.cos(theta)*.035);uvs.push(side,j/n);}}
  for(let j=0;j<n;j++){const a=j*2;indices.push(a,a+1,a+3,a,a+3,a+2);}
  const spine=new T.BufferGeometry();spine.setAttribute('position',new T.Float32BufferAttribute(positions,3));spine.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));spine.setIndex(indices);spine.computeVertexNormals();mesh(spine,spineMaterial,g);
  const crease=new T.MeshStandardMaterial({color:'#1c2928',roughness:.9});for(const x of [-w/2+.025,w/2-.025])mesh(new T.BoxGeometry(.003,t-.021,.018),crease,g,x,t/2,d/2-.019);
  // Striped headbands are tucked into the head/tail of the binding.
  for(const x of [-w/2+.028,w/2-.028])for(let i=0;i<10;i++)mesh(new T.BoxGeometry(.004,.009,.006),new T.MeshStandardMaterial({color:i%2?'#bbaa83':'#4b5148',roughness:1}),g,x,t-.022,d/2-.038-i*.005);
  const coverPrint=makeTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.strokeStyle='#c3b08488';c.lineWidth=2;c.strokeRect(65,65,W-130,H-130);c.fillStyle='#d4c49c';c.textAlign='center';c.font='30px Georgia, serif';c.fillText('STUDIO / '+year,W/2,125);c.font='52px Georgia, serif';const words=title.split(' ');c.fillText(words.slice(0,Math.ceil(words.length/2)).join(' '),W/2,H*.46);c.fillText(words.slice(Math.ceil(words.length/2)).join(' '),W/2,H*.56);c.font='19px Georgia, serif';c.fillText(author,W/2,H-110);},1024,768);
  const print=new T.MeshStandardMaterial({map:coverPrint,transparent:true,depthWrite:false,roughness:.44,metalness:.25,polygonOffset:true,polygonOffsetFactor:-1});const lettering=mesh(new T.PlaneGeometry(w-.03,d-.03),print,g,0,t+.0015,0);lettering.rotation.x=-Math.PI/2;lettering.castShadow=false;
  // Shallow contact falloff sits on the support below each book, without coplanar faces.
  const contact=new T.Mesh(new T.PlaneGeometry(w*1.13,d*1.15),new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:.35,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.position.y=-.0005;g.add(contact);
  bottom+=t+.001;
 }
 // A restrained fabric bookmark adds an identifiable, physical detail to the top binding.
 const ribbon=new T.Mesh(new T.PlaneGeometry(.027,.115),new T.MeshStandardMaterial({color:'#98704e',roughness:.95,side:T.DoubleSide}));ribbon.position.set(-3.56,2.138,.756);ribbon.rotation.x=-.22;ribbon.castShadow=true;scene.add(ribbon);
 return {clockBase:bottom+.003};
}

export function refineDeskLamp(T,model){
 const cache=new Map();model.traverse(o=>{if(!o.isMesh)return;const original=o.material;let key=original.name;
 if(key==='01_-_Default')key=o.name.includes('Cylinder005')||o.name.includes('Cylinder006')?'enamel':'arm';
 if(!cache.has(key)){
  let props={color:'#303940',metalness:.48,roughness:.38,clearcoat:.25,clearcoatRoughness:.27};
  if(key==='enamel')props={color:'#303a42',metalness:.52,roughness:.28,clearcoat:.65,clearcoatRoughness:.18};
  if(key==='arm')props={color:'#48525a',metalness:.75,roughness:.32,clearcoat:.25};
  if(key==='03_-_Default')props={color:'#a5aaa9',metalness:.9,roughness:.22};
  if(key==='02_-_Default')props={color:'#485056',metalness:.8,roughness:.28};
  if(key==='Material_13')props={color:'#e5dac4',metalness:.22,roughness:.48};
  if(key==='05_-_Default')props={color:'#b9ad94',metalness:0,roughness:.55};
  if(key==='Ceramic')props={color:'#fff3dc',emissive:'#ffda9e',emissiveIntensity:1.45,roughness:.3};
  cache.set(key,new T.MeshPhysicalMaterial(props));
 }
 o.material=cache.get(key);
 });
}

export function lightDeskLamp(T,scene,lamp){
 if(!lamp)return;lamp.updateMatrixWorld(true);let bulb;
 lamp.traverse(o=>{if(o.isMesh&&o.name.includes('Ceramic'))bulb=o;});if(!bulb)return;
 bulb.castShadow=false;
 const center=new T.Box3().setFromObject(bulb).getCenter(new T.Vector3());
 const light=new T.SpotLight('#ffd5a0',7.5,4.7,.70,.7,2);light.position.copy(center).add(new T.Vector3(0,-.025,.01));light.target.position.set(-3.85,1.76,.48);
 light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.near=.06;light.shadow.camera.far=5;light.shadow.bias=-.00015;light.shadow.normalBias=.004;light.shadow.radius=4;
 scene.add(light,light.target);
 // Small, neutral bounce reveals the shade's curved silhouette and the metal joints.
 const bounce=new T.PointLight('#dce5ec',1.25,5,2);bounce.position.set(-5.6,4.4,2.2);scene.add(bounce);
}
