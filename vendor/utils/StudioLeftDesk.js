import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';

export function createBookStack(T,scene,makeTexture){
 let seed=427;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const fiber=makeTexture((c,w,h)=>{c.fillStyle='#b5b2a8';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){c.fillStyle=y%2?'#8c8b8140':'#e3dfcd55';c.fillRect(0,y,w,1);}for(let x=0;x<w;x+=3){c.fillStyle=x%2?'#77786b24':'#f6f0d32b';c.fillRect(x,0,1,h);}for(let i=0;i<18000;i++){c.fillStyle=random()>.5?'#ffffff13':'#00000015';c.fillRect(random()*w,random()*h,1,1);}},512,512);
 fiber.wrapS=fiber.wrapT=T.RepeatWrapping;fiber.repeat.set(3,2);
 const pageMap=makeTexture((c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c7bdab');g.addColorStop(.075,'#f4eedc');g.addColorStop(.52,'#ebe0c9');g.addColorStop(.92,'#f0e6d3');g.addColorStop(1,'#b3a58d');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let y=1;y<h;y+=2+Math.floor(random()*3)){
   const fade=c.createLinearGradient(0,0,w,0);
   fade.addColorStop(0,'#89734f15');fade.addColorStop(.14,`rgba(103,85,57,${.08+random()*.15})`);fade.addColorStop(.8,'#8b75531f');fade.addColorStop(1,'#89734f0a');
   c.fillStyle=fade;c.fillRect(0,y,w,1);
  }
  for(let i=0;i<15000;i++){c.fillStyle=random()>.5?'#ffffff0c':'#59482e0c';c.fillRect(random()*w,random()*h,1,1);}
 },1024,512);
 const paper=new T.MeshStandardMaterial({map:pageMap,color:'#fff8e6',bumpMap:pageMap,bumpScale:.0015,roughness:.96});
 const shadowMap=makeTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,w*.16,w/2,h/2,w*.5);g.addColorStop(0,'#20180fc4');g.addColorStop(.65,'#20180f66');g.addColorStop(1,'#20180f00');c.fillStyle=g;c.fillRect(0,0,w,h);},256,256);
 const mesh=(geometry,material,parent,x=0,y=0,z=0)=>{const o=new T.Mesh(geometry,material);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;};
 const configs=[
  {w:1.54,d:.94,t:.17,x:-3.86,z:.30,angle:-.085,color:'#455261',title:'THE ART OF NOTICING',author:'A FIELD GUIDE',year:'01'},
  {w:1.43,d:.88,t:.15,x:-3.79,z:.31,angle:Math.PI+.046,color:'#ac7855',title:'ON CREATIVE WORK',author:'STUDIO EDITIONS',year:'02'},
  {w:1.43,d:.88,t:.17,x:-3.88,z:.22,angle:.072,color:'#4b665f',title:'EVERYDAY NOTES',author:'IDEAS & OBSERVATIONS',year:'03'}
 ];
 let bottom=1.752;
 for(const cfg of configs){
  const {w,d,t,title,author,year}=cfg,g=new T.Group();g.position.set(cfg.x,bottom,cfg.z);g.rotation.y=cfg.angle;scene.add(g);
  const cloth=new T.MeshPhysicalMaterial({color:cfg.color,bumpMap:fiber,bumpScale:.0022,roughness:.88,sheen:.29,sheenColor:cfg.color,sheenRoughness:.7});
  mesh(new RoundedBoxGeometry(w,.015,d,4,.005),cloth,g,0,.0075,0);mesh(new RoundedBoxGeometry(w,.015,d,4,.005),cloth,g,0,t-.0075,0);
  // A slightly irregular book block with recessed fore-edges, rather than solid foam slabs.
  const pages=new T.BoxGeometry(w-.045,t-.037,d-.064,12,72,8),pos=pages.attributes.position;
  for(let i=0;i<pos.count;i++){const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);if(Math.abs(x)>(w-.05)/2)pos.setX(i,x+Math.sin(y*4100)*.0007);if(Math.abs(z)>(d-.07)/2)pos.setZ(i,z+Math.sin(y*3200+.7)*.0012);}
  pages.computeVertexNormals();mesh(pages,paper,g,0,t/2,-.012);
  // Rounded, cloth-wrapped spine, with a gold title and a darker hinge crease at either end.
  const spineMap=makeTexture((c,W,H)=>{c.fillStyle=cfg.color;c.fillRect(0,0,W,H);const shade=c.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#00000055');shade.addColorStop(.2,'#ffffff12');shade.addColorStop(.5,'#ffffff20');shade.addColorStop(.82,'#00000008');shade.addColorStop(1,'#00000066');c.fillStyle=shade;c.fillRect(0,0,W,H);for(let i=0;i<15000;i++){c.fillStyle=random()>.5?'#ffffff0a':'#0000000d';c.fillRect(random()*W,random()*H,1,1);}c.fillStyle='#d6c291';c.fillRect(35,27,2,H-54);c.fillRect(W-37,27,2,H-54);c.font='500 31px Georgia, serif';c.fillText(title,75,H*.58);c.font='17px Georgia, serif';c.fillStyle='#baa878';c.fillText(year,W-111,H*.56);},1024,160);
  const spineMaterial=new T.MeshPhysicalMaterial({map:spineMap,bumpMap:fiber,bumpScale:.0015,roughness:.69,sheen:.24,sheenColor:cfg.color,sheenRoughness:.66});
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
  if(year==='03'){
   const ribbon=new T.Mesh(new T.PlaneGeometry(.032,.128),new T.MeshStandardMaterial({color:'#b68154',bumpMap:fiber,bumpScale:.0009,roughness:.91,side:T.DoubleSide}));
   ribbon.position.set(w*.285,t-.055,d/2+.020);ribbon.rotation.x=-.27;ribbon.castShadow=true;g.add(ribbon);
  }
  bottom+=t+.001;
 }
 return {clockBase:bottom+.003};
}

export function refineDeskLamp(T,model,makeTexture){
 const powderCoat=makeTexture((c,w,h)=>{
  c.fillStyle='#a1a1a1';c.fillRect(0,0,w,h);
  let seed=141;for(let i=0;i<6800;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=(seed>>>8)%w;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=(seed>>>8)%h;
   c.fillStyle=i%2?'#ffffff32':'#00000033';c.fillRect(x,y,1,1);
  }
 },256,256);
 powderCoat.colorSpace=T.NoColorSpace;
 powderCoat.wrapS=powderCoat.wrapT=T.RepeatWrapping;powderCoat.repeat.set(3,3);
 const cache=new Map();model.traverse(o=>{if(!o.isMesh)return;const original=o.material;let key=original.name;
 if(key==='01_-_Default')key=o.name.includes('Cylinder005')?'enamel':o.name.includes('Cylinder006')?'base':'arm';
 if(!cache.has(key)){
  let props={color:'#303940',metalness:.48,roughness:.38,clearcoat:.25,clearcoatRoughness:.27};
  if(key==='enamel')props={color:'#26343a',metalness:.31,roughness:.41,clearcoat:.44,clearcoatRoughness:.28,bumpMap:powderCoat,bumpScale:.011};
  if(key==='base')props={color:'#252c2e',metalness:.36,roughness:.5,bumpMap:powderCoat,bumpScale:.008};
  if(key==='arm')props={color:'#48555c',metalness:.64,roughness:.42,clearcoat:.18,bumpMap:powderCoat,bumpScale:.006};
  if(key==='03_-_Default')props={color:'#9fabae',metalness:.85,roughness:.36};
  if(key==='02_-_Default')props={color:'#6d777a',metalness:.76,roughness:.29};
  if(key==='Material_13')props={color:'#e5dac4',metalness:.22,roughness:.48};
  if(key==='05_-_Default')props={color:'#b9ad94',metalness:0,roughness:.55};
  if(key==='Ceramic')props={color:'#fff5df',emissive:'#ffd9a6',emissiveIntensity:.91,roughness:.42,clearcoat:.2};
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
 const light=new T.SpotLight('#ffdeb4',10,5.0,.64,.72,2);light.position.copy(center).add(new T.Vector3(0,-.031,.015));light.target.position.set(-3.85,1.76,.48);
 light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.near=.06;light.shadow.camera.far=5;light.shadow.bias=-.00015;light.shadow.normalBias=.004;light.shadow.radius=4;
 scene.add(light,light.target);
 // Small, neutral bounce reveals the shade's curved silhouette and the metal joints.
 const bounce=new T.PointLight('#dce5ec',1.25,5,2);bounce.position.set(-5.6,4.4,2.2);scene.add(bounce);
}
