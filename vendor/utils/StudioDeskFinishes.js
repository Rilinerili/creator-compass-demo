import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';

export function createDetailedKeyboard(T,scene,makeTexture){
 const group=new T.Group();group.position.set(-.12,1.77,1.25);group.rotation.x=.045;scene.add(group);
 const add=(geometry,material,x,y,z)=>{const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);return m;};
 const grain=makeTexture((c,w,h)=>{c.fillStyle='#b0b0b0';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){c.fillStyle=y%4?'#989898':'#c7c7c7';c.fillRect(0,y,w,1);}},512,256);
 grain.colorSpace=T.NoColorSpace;
 const shell=new T.MeshPhysicalMaterial({color:'#65706d',metalness:.72,roughness:.38,roughnessMap:grain,anisotropy:.45,clearcoat:.19,clearcoatRoughness:.33});
 const inset=new T.MeshStandardMaterial({color:'#171e20',roughness:.75});
 add(new RoundedBoxGeometry(3.50,.100,1.04,5,.027),shell,0,.060,0);
 add(new RoundedBoxGeometry(3.44,.012,.99,4,.018),new T.MeshStandardMaterial({color:'#293332',metalness:.35,roughness:.5}),0,.109,0);
 add(new RoundedBoxGeometry(3.40,.010,.95,4,.015),inset,0,.117,0);
 const keyGrain=makeTexture((c,w,h)=>{c.fillStyle='#aaaaaa';c.fillRect(0,0,w,h);let s=151;for(let i=0;i<10000;i++){s=(s*1664525+1013904223)>>>0;const x=s%w;s=(s*1664525+1013904223)>>>0;c.fillStyle=i%2?'#ffffff22':'#00000018';c.fillRect(x,s%h,1,1);}},256,256);
 keyGrain.colorSpace=T.NoColorSpace;
 const cap=(color,roughness)=>new T.MeshStandardMaterial({color,roughness,bumpMap:keyGrain,bumpScale:.00065});
 const capMaterials={normal:cap('#46514e',.62),mod:cap('#68716c',.66),accent:cap('#b88d68',.64),dark:cap('#333e3f',.58)};
 const keys=[],unit=.148,start=-1.62,rowZ=[-.4,-.245,-.09,.065,.22,.375];
 function row(items,z){let x=start;for(const item of items){const [label,u=1,color='normal']=Array.isArray(item)?item:[item];const w=unit*u-.016;keys.push({label,x:x+w/2,z,w,d:.123,color});x+=unit*u;}}
 row([['Esc',1,'accent'],...Array.from({length:12},(_,i)=>['F'+(i+1),1,'mod']),['Del',1.6,'mod']],rowZ[0]);
 row(['~',...'1234567890','-','=', ['Back',1.6,'mod']],rowZ[1]);
 row([['Tab',1.5,'mod'],...'QWERTYUIOP','[',']',['\\',1.1]],rowZ[2]);
 row([['Caps',1.8,'mod'],...'ASDFGHJKL',';',"'",['Enter',1.8,'dark']],rowZ[3]);
 row([['Shift',2.3,'mod'],...'ZXCVBNM',',','.','/',['Shift',2.3,'mod']],rowZ[4]);
 row([['Ctrl',1.3,'mod'],['Fn',1,'mod'],['Alt',1.3,'mod'],['',6.3],['Alt',1.3,'mod'],['Fn',1,'mod'],['Ctrl',1.3,'mod'],['Menu',1.1,'mod']],rowZ[5]);
 for(const [ri,labels]of [['Ins','Home','PgUp'],['Del','End','PgDn']].entries())for(let i=0;i<3;i++)keys.push({label:labels[i],x:.67+i*.145,z:rowZ[ri+1],w:.122,d:.123,color:'mod'});
 for(const [label,x,z]of [['←',.67,.375],['↓',.815,.375],['→',.96,.375],['↑',.815,.22]])keys.push({label,x,z,w:.122,d:.123,color:'mod'});
 for(const [r,labels]of [['Num','/','*'],['7','8','9'],['4','5','6'],['1','2','3'],['0','','.']].entries())for(let col=0;col<3;col++){if(r===4&&col===1)continue;keys.push({label:labels[col],x:1.11+col*.145+(r===4&&col===0?.0725:0),z:rowZ[r+1],w:r===4&&col===0?.267:.122,d:.123,color:r===0?'mod':'normal'});}
 keys.push({label:'+',x:1.545,z:-.0125,w:.12,d:.278,color:'mod'},{label:'Enter',x:1.545,z:.2975,w:.12,d:.278,color:'dark'});
 const labels=[...new Set(keys.map(k=>k.label))],columns=12,rows=Math.ceil(labels.length/columns),atlas=makeTexture((c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#dfdfc9';c.textAlign='center';c.textBaseline='middle';for(const [i,label]of labels.entries()){c.font=`${label.length>3?24:label.length>1?29:39}px sans-serif`;c.fillText(label,(i%columns+.5)*w/columns,(Math.floor(i/columns)+.5)*h/rows);}},1536,rows*100);
 const labelMaterial=new T.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false,opacity:.9,polygonOffset:true,polygonOffsetFactor:-1});
 const geometryCache=new Map();
 function capGeometry(w,d){const cacheKey=w.toFixed(4)+':'+d.toFixed(4);if(geometryCache.has(cacheKey))return geometryCache.get(cacheKey);const positions=[],indices=[],count=32,rings=[[w-.006,d-.006,.0,.010],[w,d,.043,.014],[w-.012,d-.012,.057,.012],[w-.033,d-.033,.052,.009]];
  for(const [rw,rd,y,r]of rings)for(let corner=0;corner<4;corner++)for(let j=0;j<8;j++){const angle=(corner*90+j/8*90)*Math.PI/180,sx=corner===0||corner===3?1:-1,sz=corner<2?1:-1;positions.push(sx*(rw/2-r)+Math.cos(angle)*r,y,sz*(rd/2-r)+Math.sin(angle)*r);}
  for(let ring=0;ring<3;ring++)for(let j=0;j<count;j++){const a=ring*count+j,b=ring*count+(j+1)%count;indices.push(a,a+count,b,b,a+count,b+count);}
  const center=positions.length/3;positions.push(0,.051,0);for(let j=0;j<count;j++)indices.push(3*count+j,center,3*count+(j+1)%count);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();geometryCache.set(cacheKey,geo);return geo;
 }
 for(const key of keys){add(capGeometry(key.w,key.d),capMaterials[key.color],key.x,.123,key.z);if(!key.label)continue;const i=labels.indexOf(key.label),u=(i%columns)/columns,v=1-(Math.floor(i/columns)+1)/rows,geo=new T.PlaneGeometry(Math.min(key.w-.008,key.label.length>1?.15:.09),Math.min(key.d*.68,.075));const uv=geo.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,u+uv.getX(j)/columns,v+uv.getY(j)/rows);const legend=add(geo,labelMaterial,key.x,.181,key.z);legend.rotation.x=-Math.PI/2;legend.castShadow=false;}
 for(let i=0;i<3;i++){const led=add(new T.SphereGeometry(.004,10,8),new T.MeshStandardMaterial({color:i===0?'#9bbba8':'#646d65',emissive:i===0?'#688f75':'#000000',emissiveIntensity:.2}),1.17+i*.085,.116,-.480);led.scale.y=.5;}
 const screwMat=new T.MeshStandardMaterial({color:'#89918b',metalness:.9,roughness:.3});for(const x of [-1.699,1.699])for(const z of [-.456,.456]){add(new T.CylinderGeometry(.012,.012,.003,16),screwMat,x,.112,z);add(new T.BoxGeometry(.013,.001,.002),inset,x,.114,z);}
 for(let i=0;i<18;i++)add(new T.BoxGeometry(.065,.014,.005),inset,-.74+i*.085,.041,-.522);
 add(new T.BoxGeometry(3.33,.005,.004),new T.MeshStandardMaterial({color:'#929a90',metalness:.6,roughness:.3}),0,.043,.519);
 for(const x of [-1.35,1.35])for(const z of [-.35,.35])add(new T.CylinderGeometry(.055,.055,.018,24),inset,x,.007,z);
 const cableCurve=new T.CatmullRomCurve3([new T.Vector3(.4,.05,-.52),new T.Vector3(.5,.02,-.69),new T.Vector3(.64,.02,-.83)]);add(new T.TubeGeometry(cableCurve,20,.01,8,false),inset,0,0,0);
 return group;
}

export function refineDeskAsset(T,model,kind,makeTexture){
 const materials=new Map();
 const grain=kind==='mug'?makeTexture((c,w,h)=>{
  c.fillStyle='#e9e1d5';c.fillRect(0,0,w,h);
  let seed=71;
  for(let i=0;i<2500;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=(seed>>>8)%w;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=(seed>>>8)%h;
   c.fillStyle=i%9?'#745f483b':'#68534088';c.beginPath();c.ellipse(x,y,i%9?.9:1.5,.74,i*.6,0,Math.PI*2);c.fill();
  }
 },384,384):null;
 if(grain){grain.flipY=false;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,2);}
 model.traverse(o=>{if(!o.isMesh)return;const source=o.material,key=source.uuid;if(materials.has(key)){o.material=materials.get(key);return;}let mat;
  const common=Object.fromEntries(Object.entries({map:source.map,normalMap:source.normalMap,normalScale:source.normalScale,roughnessMap:source.roughnessMap,metalnessMap:source.metalnessMap}).filter(([,v])=>v!==undefined&&v!==null));
  if(kind==='mug'){
   const {geometry}=o, positions=geometry.attributes.position, colors=new Float32Array(positions.count*3);
   geometry.computeBoundingBox();const {min,max}=geometry.boundingBox;
   const glaze=new T.Color('#ded2b9'),clay=new T.Color('#a57853'),rim=new T.Color('#bfa587'),shade=new T.Color();
   for(let i=0;i<positions.count;i++){
    const v=(positions.getY(i)-min.y)/(max.y-min.y);
    shade.copy(clay).lerp(glaze,T.MathUtils.smoothstep(v,.13,.23)).lerp(rim,T.MathUtils.smoothstep(v,.94,1)*.48);
    shade.toArray(colors,i*3);
   }
   geometry.setAttribute('color',new T.BufferAttribute(colors,3));
   mat=new T.MeshPhysicalMaterial({map:grain,vertexColors:true,roughness:.43,clearcoat:.48,clearcoatRoughness:.26,bumpMap:grain,bumpScale:.0021});
  }
  if(kind==='pens')mat=new T.MeshPhysicalMaterial({...common,color:source.name==='Penholder'?'#d8cbbb':'#ffffff',roughness:source.name==='Penholder'?.51:.57,metalness:source.name==='Penholder'?.46:.03,clearcoat:source.name==='Penholder'?.28:.31,clearcoatRoughness:.32});
  if(kind==='clock')mat=new T.MeshPhysicalMaterial({...common,color:source.name==='Material.001'?'#29343a':source.map?'#ffffff':'#9ba4a3',roughness:source.map?.29:.46,metalness:source.map?.08:.38,clearcoat:source.map?.44:.24,clearcoatRoughness:.24});
  if(kind==='camera'&&source.map){
   const im=source.map.image,W=im.width,H=im.height,roughCanvas=document.createElement('canvas'),metalCanvas=document.createElement('canvas'),glassCanvas=document.createElement('canvas');for(const cv of [roughCanvas,metalCanvas,glassCanvas]){cv.width=W;cv.height=H;}
   const rc=roughCanvas.getContext('2d'),mc=metalCanvas.getContext('2d'),gc=glassCanvas.getContext('2d');rc.fillStyle='#b5b5b5';rc.fillRect(0,0,W,H);mc.fillStyle='#141414';mc.fillRect(0,0,W,H);gc.fillStyle='#222222';gc.fillRect(0,0,W,H);
   for(const [ctx,color,r]of [[rc,'#949494',.09],[mc,'#c0c0c0',.09],[rc,'#242424',.039],[mc,'#080808',.039],[gc,'#eeeeee',.041]]){ctx.fillStyle=color;ctx.beginPath();ctx.arc(W*.359,H*.517,W*r,0,Math.PI*2);ctx.fill();}
   const mask=cv=>{const t=new T.CanvasTexture(cv);t.flipY=source.map.flipY;t.wrapS=source.map.wrapS;t.wrapT=source.map.wrapT;return t;};
   mat=new T.MeshPhysicalMaterial({map:source.map,normalMap:source.normalMap,normalScale:source.normalScale,roughness:1,roughnessMap:mask(roughCanvas),metalness:1,metalnessMap:mask(metalCanvas),clearcoat:.65,clearcoatMap:mask(glassCanvas),clearcoatRoughness:.12,iridescence:.13,iridescenceMap:mask(glassCanvas),iridescenceThicknessRange:[180,250],transparent:false,side:T.FrontSide});
   mat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=max(diffuseColor.rgb,vec3(.006,.008,.009));');};
  }
  if(mat){mat.name=source.name;o.material=mat;materials.set(key,mat);}
 });
}

export function addDeskPropDetails(T,scene,props,makeTexture){
 const add=(geometry,mat,x,y,z)=>{const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o;};
 function topCircle(mesh){mesh.updateWorldMatrix(true,false);const bounds=new T.Box3().setFromObject(mesh),pos=mesh.geometry.attributes.position,point=new T.Vector3(),box=new T.Box3();for(let i=0;i<pos.count;i++){point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);if(point.y>bounds.max.y-.014)box.expandByPoint(point);}return {center:box.getCenter(new T.Vector3()),radius:Math.min(box.max.x-box.min.x,box.max.z-box.min.z)/2,top:bounds.max.y};}
 if(props.mug){let mugMesh;props.mug.traverse(o=>{if(o.isMesh)mugMesh=o;});const {center,radius,top}=topCircle(mugMesh),coffeeMaterial=new T.MeshPhysicalMaterial({color:'#3b2517',roughness:.20,clearcoat:1,clearcoatRoughness:.1});const coffee=add(new T.CircleGeometry(radius*.82,96),coffeeMaterial,center.x,top-.075,center.z);coffee.rotation.x=-Math.PI/2;coffee.castShadow=false;const meniscus=add(new T.TorusGeometry(radius*.81,.003,8,96),new T.MeshPhysicalMaterial({color:'#79563c',roughness:.3,clearcoat:.8}),center.x,top-.074,center.z);meniscus.rotation.x=Math.PI/2;
  const cork=makeTexture((c,w,h)=>{c.fillStyle='#8e6d49';c.fillRect(0,0,w,h);for(let i=0;i<10000;i++){c.fillStyle=i%3?'#593d242d':'#d8b48355';c.fillRect((i*67)%w,(i*131)%h,2,1);}},512,512);const coasterMaterial=new T.MeshStandardMaterial({color:'#ccb48c',map:cork,bumpMap:cork,bumpScale:.0025,roughness:.93});add(new T.CylinderGeometry(radius+.055,radius+.062,.025,80),coasterMaterial,center.x,1.765,center.z);
 }
 if(props.pens){let holder;props.pens.traverse(o=>{if(o.isMesh&&o.material.name==='Penholder')holder=o;});if(holder){const {center,radius,top}=topCircle(holder);const rim=add(new T.TorusGeometry(radius*.98,.009,12,72),new T.MeshPhysicalMaterial({color:'#b29a71',roughness:.33,metalness:.48,clearcoat:.3}),center.x,top-.005,center.z);rim.rotation.x=Math.PI/2;const inner=add(new T.CircleGeometry(radius*.89,72),new T.MeshStandardMaterial({color:'#3e3529',roughness:.9}),center.x,top-.055,center.z);inner.rotation.x=-Math.PI/2;inner.castShadow=false;}}
 if(props.camera){
  // Locate the lens front in the imported model, then add real curved, coated optical glass.
  props.camera.updateMatrixWorld(true);const normal=new T.Vector3(Math.sin(.16),0,Math.cos(.16)),points=[];let far=-Infinity;
  props.camera.traverse(o=>{if(!o.isMesh)return;const pos=o.geometry.attributes.position,v=new T.Vector3();for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);far=Math.max(far,v.dot(normal));points.push(v.clone());}});
  const front=new T.Box3().setFromPoints(points.filter(v=>far-v.dot(normal)<.013)),center=front.getCenter(new T.Vector3()),size=front.getSize(new T.Vector3()),radius=Math.min(size.y,size.x/Math.cos(.16))*.38;center.addScaledVector(normal,far-center.dot(normal)+.003);
  const opticalMap=makeTexture((c,w,h)=>{
   const x=w/2,y=h/2,g=c.createRadialGradient(x*.86,y*.77,w*.04,x,y,w*.49);
   g.addColorStop(0,'#2b4c51');g.addColorStop(.36,'#102532');g.addColorStop(.64,'#273045');g.addColorStop(.82,'#1a2c33');g.addColorStop(1,'#091316');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(const [r,col,line]of [[.472,'#666b6a',2],[.443,'#924f47',4],[.392,'#687e82',2],[.334,'#68757799',3],[.278,'#394658',2]]){
    c.strokeStyle=col;c.lineWidth=line;c.beginPath();c.arc(x,y,w*r,0,Math.PI*2);c.stroke();
   }
   c.fillStyle='#08141c';c.beginPath();
   for(let i=0;i<9;i++){const theta=i/9*Math.PI*2;c.lineTo(x+Math.cos(theta)*w*.219,y+Math.sin(theta)*h*.219);}
   c.closePath();c.fill();
   const reflection=c.createRadialGradient(w*.39,h*.32,0,w*.39,h*.32,w*.24);
   reflection.addColorStop(0,'#ccede65c');reflection.addColorStop(.42,'#8c9dc134');reflection.addColorStop(1,'#8c9dc100');
   c.fillStyle=reflection;c.fillRect(0,0,w,h);
  },512,512);
  const positions=[0,0,.007],uv=[.5,.5],indices=[],segments=72,rings=12;
  for(let ring=1;ring<=rings;ring++)for(let j=0;j<segments;j++){const t=j/segments*Math.PI*2,r=radius*ring/rings,x=Math.cos(t)*r,y=Math.sin(t)*r;positions.push(x,y,.007*(1-(r/radius)**2));uv.push(x/radius*.5+.5,y/radius*.5+.5);}
  for(let j=0;j<segments;j++)indices.push(0,1+j,1+(j+1)%segments);
  for(let ring=1;ring<rings;ring++)for(let j=0;j<segments;j++){const a=1+(ring-1)*segments+j,b=1+ring*segments+j,an=1+(ring-1)*segments+(j+1)%segments,bn=1+ring*segments+(j+1)%segments;indices.push(a,b,bn,a,bn,an);}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  const lensGroup=new T.Group();lensGroup.position.copy(center);lensGroup.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);scene.add(lensGroup);
  const glass=new T.Mesh(geometry,new T.MeshPhysicalMaterial({map:opticalMap,metalness:.22,roughness:.16,clearcoat:1,clearcoatRoughness:.09,iridescence:.15,iridescenceThicknessRange:[180,250]}));lensGroup.add(glass);
  lensGroup.add(new T.Mesh(new T.TorusGeometry(radius+.004,.003,10,96),new T.MeshStandardMaterial({color:'#515952',metalness:.85,roughness:.3})));
 }
}
