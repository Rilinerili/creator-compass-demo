const {videos,digests}=await fetch(new URL('./videos.json',import.meta.url)).then(response=>response.json());
const storageKey='creator-compass-interview-v1';
const status={connected:false,capabilities:{text:false,vision:false}};
const startedAt=new Date().toISOString();
const asReference=video=>({...video,sourceUrl:video.url,notes:'',createdAt:startedAt});
const starterRefs=videos.filter(video=>video.scope==='related').slice(0,3).reverse().map(asReference);
const state={profile:{},messages:[],works:[]};
let references=starterRefs;
try{
 const saved=JSON.parse(localStorage.getItem(storageKey));
 if(saved){Object.assign(state,saved.state);references=saved.references;}
}catch{}
const files=new Map();
const compact=text=>String(text??'').trim().replace(/\s+/g,' ').slice(0,150);
const response=(data,code=200)=>Response.json(data,{status:code});
const savedState=()=>({state,status});
const now=()=>new Date().toISOString();
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify({state,references}));}catch{}
}
function readLink(value){
 const href=String(value??'').match(/https:\/\/[^\s<>"，。]+/i)?.[0];
 const url=href&&new URL(href);
 if(!url||url.username||url.password||url.port)throw Error('Paste a complete public HTTPS video link.');
 return url;
}
function curatedMatch(url){
 return videos.find(video=>{
  const candidate=new URL(video.url);
  return candidate.hostname===url.hostname&&candidate.pathname.replace(/\/$/,'').toLowerCase()===url.pathname.replace(/\/$/,'').toLowerCase();
 });
}
function describeLink(url){
 const curated=curatedMatch(url);
 return curated?{...curated,metadataAvailable:true}:{url:url.href,title:'Video from '+url.hostname.replace(/^www\./,''),platform:url.hostname.replace(/^www\./,''),thumbnail:null,metadataAvailable:false};
}
function recordWork(work){
 const created={id:crypto.randomUUID(),createdAt:now(),reviews:[],...work};
 state.works.push(created);
 save();
 return response({...savedState(),workId:created.id});
}
function feedback(message){
 const summary=compact(message);
 const topic=/design|portfolio|art|设计|作品集/i.test(message)
  ?'Start with one before-and-after from a real project and name the decision that made the difference.'
  :/study|student|university|留学|学生/i.test(message)
  ?'Answer one question a new student actually asks, and show a document, example, or mistake from your own experience.'
  :'Choose one problem you have personally solved and show a concrete example before offering broader advice.';
 return {role:'assistant',mode:'demo',at:now(),text:`You shared: “${summary}”\n\n${topic}\n\nTry this as a one-minute video. In the first sentence, say who it helps and what they will learn. End by asking which part they want to see next.`};
}
function updateReport(){
 const ideas=state.messages.filter(message=>message.role==='user');
 const recentIdeas=ideas.slice(-3).map(message=>`“${compact(message.text)}”`).join(', ');
 const recentWorks=state.works.slice(-3).map(work=>work.title).join(', ');
 const hasInputs=Boolean(ideas.length||state.works.length);
 const inputs=[
  ideas.length?`Across ${ideas.length} idea${ideas.length===1?'':'s'}, your recent notes touch on ${recentIdeas}.`:'',
  state.works.length?`Your workspace also holds ${state.works.length} video record${state.works.length===1?'':'s'}, including ${recentWorks}.`:''
 ].filter(Boolean);
 state.studioReport={
  mode:hasInputs?'demo':'empty',updatedAt:now(),
  inputSummary:inputs.join(' ')||'Share an idea or add a video to start building your report.',
  adviceSummary:hasInputs?'Choose an audience and one question you can answer from experience. Record a short example, change one variable in the next version, and compare the questions viewers ask.':'Your next steps will appear after you try the workspace.',
  limits:'Guided browser demo. Summaries are based on your entries. Video footage and audio are not analyzed.'
 };
 save();
}
function review(work){
 const earlier=state.works.length-1;
 return {mode:'demo',at:now(),
  summary:work.linkPreview?.summary||'Your record is ready. Use this checklist to assess whether the opening identifies a viewer and a clear reason to keep watching.',
  alignment:earlier?`You have ${earlier} earlier video record${earlier===1?'':'s'}. Compare the audience promise before changing your overall direction.`:'Write down the audience and promise for this video. Use those as the baseline for the next one.',
  nextAction:work.linkPreview?.howToApply||'Try two openings for the same footage: one that names the problem and one that shows the outcome. Keep the rest of the edit the same.',
  limits:['Guided review. This demo has not analyzed the footage or audio.']
 };
}
export async function demoFetch(path,{body}={}){
 try{
  if(path==='/api/state')return response(savedState());
  if(path==='/api/upload'){
   const id=crypto.randomUUID();
   files.set(id,body);
   return response({media:{id}});
  }
  const data=body?JSON.parse(body):{};
  if(path==='/api/chat'){
   const message=String(data.message??'').trim();
   if(!message)throw Error('Share an idea to continue.');
   state.messages.push({role:'user',text:message,at:now()},feedback(message));
   save();
   return response(savedState());
  }
  if(path==='/api/studio/report'){
   updateReport();
   return response(savedState());
  }
  if(path==='/api/studio/trends'){
   const scope=data.scope==='related'?'related':'all';
   const picks=scope==='related'?videos.filter(video=>video.scope===scope):videos;
   return response({scope,items:picks,digest:digests[scope]});
  }
  if(path==='/api/works'){
   if(!files.has(data.mediaId))throw Error('Choose a video first.');
   const file=files.get(data.mediaId);
   files.delete(data.mediaId);
   return recordWork({title:data.title,publication:'unpublished',size:file.size});
  }
  if(path==='/api/studio/published'){
   const link=describeLink(readLink(data.url));
   return recordWork({title:link.title,publication:'published',url:link.url,linkPreview:{summary:link.summary,howToApply:link.howToApply}});
  }
  const workId=path.match(/^\/api\/works\/([^/]+)\/review$/)?.[1];
  if(workId){
   const work=state.works.find(item=>item.id===workId);
   if(!work)throw Error('This video record could not be found.');
   work.reviews.push(review(work));
   save();
   return response(savedState());
  }
  const endpoint='/api/studio/references';
  if(path===endpoint){
   if(!body)return response({items:references});
   const link=describeLink(readLink(data.url));
   const existing=references.find(item=>item.url===link.url);
   if(existing)return response({item:existing,items:references});
   const item=asReference({...link,id:crypto.randomUUID()});
   delete item.checkedAt;
   references=[item,...references];
   save();
   return response({item,items:references});
  }
  const route=path.match(/^\/api\/studio\/references\/([^/]+)\/(analyze|remove)$/);
  if(route){
   const item=references.find(reference=>reference.id===route[1]);
   if(!item)throw Error('This reference could not be found.');
   if(route[2]==='remove'){
    references=references.filter(reference=>reference.id!==item.id);
   }else{
    item.notes=typeof data.notes==='string'?data.notes.trim():item.notes;
    const example=curatedMatch(new URL(item.url));
    item.analysis=example&&!item.notes?example.analysis:{
     mode:'demo',summary:item.notes?`Your observation: “${compact(item.notes)}”`:'This link is saved. Add a note about the opening, structure, or editing choices you want to study.',
     howToApply:'Recreate one structural choice using your own topic and footage. Write down what you want the viewer to understand, then compare the result with the reference.',
     limitations:'Guided reference. The demo does not open or analyze newly added video links.',
     recommendations:videos.filter(video=>video.url!==item.url&&video.scope===(example?.scope||'related')).slice(0,3)
    };
   }
   save();
   return response({item,items:references});
  }
  return response({error:'This action is unavailable in the public demo.'},404);
 }catch(error){
  return response({error:error.message},400);
 }
}
