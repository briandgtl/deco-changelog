'use strict'
const archive = [
  ['trailer','Reel','After Hours','district0','Leave the PI’s office in a flying cab. Follow Detective through four districts, question a passerby and meet the robot behind the bar. Hear the original jazz score along the way.'],
  ['robots','Cast','Robots in 360°','rotation','Turn the three service robots around to see the driver’s dark enamel, the porter’s cast iron and the bartender’s nickel finish.'],
  ['chrome','Cast','The earlier chrome cast','robots','The original turntable shows the driver’s winged cap, the porter’s chevrons and the bartender’s polished lapels.'],
  ['office','World','The PI’s office','office','Every investigation starts here. File cabinets flank a rain-streaked window. A typewriter, rotary phone and shaded lamp sit on the curved desk. Return by skycab to compare field notes at the wall board.','detail','window'],
  ['square','World','Meridian Square','zoom2','The diner and the Rialto share a corner beneath the clock. White neon reflects in the rain. Watch the second hand as the cabs go by.','start'],
  ['skyport','World','Pier Nine','dock','Airships drift past the moorings. Follow the beacons along the concourse to the ticket windows, where a robot porter keeps passengers clear of the freight lane.','district1'],
  ['rail','Cast','The Brass Rail','bartender','A mechanical bartender tends the open-air counter. Stop for a conversation, or find the regular among the café tables. Each voice has its own electronic chirp.','district2'],
  ['press','World','Press Row','district3','Three phones, three busy lines. Walk past the booths to the Gazette newsstand and compare two photographs of the square.','news'],
  ['cab','Cast','The skycab driver','cab','Call a cab wherever you are or approach the robot at the edge of the platform. The first build opens all four districts and the office for exploration.','depart'],
  ['deduction','Gameplay','The first deduction','board','Follow two leads in either order. Pin both observations at the office, then choose a conclusion. A wrong answer leaves your evidence in place. Try the practice file here on the case board.','evidence'],
  ['art','Gameplay','Light, type and sound','title','The opening title and street signs share the geometry of Art Deco lettering. Dialogue uses pixel portraits and a custom bitmap alphabet in the lower third. You can adjust jazz, rain and neon flicker in the game.','menu']
].map(([id,group,title,cover,text,...extra])=>({id,group,title,cover,text,pictures:[cover,...extra]}))
const $=id=>document.getElementById(id)
const path=key=>'media/'+key+'.png'+(key==='title'?'?v=3':key==='bone-dry'?'?v=2':'')
const trailerLabels=Object.fromEntries([...document.querySelectorAll('.trailers a')].map(link=>[link.hash.slice(1),link.textContent.trim()]))
const movieVersions={'smoking-motion':2,'dressed-to-the-nines':6,'bone-dry':17}
const trailerTimes={'dressed-to-the-nines':'1:00','bone-dry':'1:52'}
const captionVersions={'dressed-to-the-nines':3,'bone-dry':10}
// Media is reviewed in this checkout. Text-only notes also work on their own.
const media = {
  'smoking-motion':['lighting','size','plume','flick'],
  'silver-case':['silver-case','lapel','filter'],
  detective:['detective','fitted','crosswind'],
  tailoring:['earlier','tailoring','zoom1'],
  smoking:['cigarette'],
  'street-robots':['street', ...['officer','fire','medic','press','shop'].map(id=>id+'-dialogue')],
  'service-robots':['service','cab-study','porter-study','bar-study']
}
const videos = {
  'smoking-motion':['smoking-motion','0:19'],
  trailer:['deco','0:32'], robots:['rotation','0:09'], chrome:['robots','0:09'],
  detective:['detective','0:13'], smoking:['cigarette','0:13'],
  'street-robots':['street','0:26'], 'service-robots':['service','0:17']
}
function withViews(note,stills,comparisonId=note.id){
  // Trailers have one playable view. Old numbered links also land on the film.
  if(note.media==='trailer'||Object.hasOwn(trailerLabels,note.id)){
    const cover=note.film||note.id
    return {...note,media:'trailer',cover,pictures:[cover],views:{}}
  }
  const pictures=[...stills]
  const views={}
  if(pictures.length)views.preview=0
  if(['pair','both'].includes(note.media)){
    const sides=['pixel-wordmark','deco-noire'].includes(comparisonId)?['after','before']:['before','after']
    for(const side of sides){
      views[side]=pictures.length
      pictures.push('compare/'+comparisonId+'-'+side)
    }
  }
  if(['video','both'].includes(note.media)){
    views.movie=pictures.length
    pictures.push('compare/'+comparisonId)
  }
  if(!pictures.length)pictures.push('title')
  const cover=views.movie===0?'title':pictures[0]
  return {...note,cover,pictures,views}
}
const patches=JSON.parse($('patches').textContent).map(note=>
  withViews(note,Object.hasOwn(media,note.id)?media[note.id]:[]))
const items=[...patches,...archive.map(item=>{
  if(!['chrome','robots'].includes(item.id))return item
  return withViews({...item,media:'pair'},item.pictures,item.id==='robots'?'service-robots':'chrome')
})]
function clip(item){
  if(item.media==='trailer'){
    const name=item.cover,version=captionVersions[name]
    return [name,trailerTimes[name]||'',name+'.vtt'+(version?'?v='+version:'')]
  }
  return Object.hasOwn(videos,item.id)?videos[item.id]:null
}
const isTrailer=item=>item.media==='trailer'||item.id==='trailer'
const comparisons=$('comparison')
for(const button of comparisons.children){
  button.onclick=()=>{
    const index=current.views[button.dataset.view]
    navigate(current.id+(index?'/'+(index+1):''))
    if(button.dataset.view==='movie')play(preview,$('previewPlay'))
  }
}
let current=items[0], group='All', shown=items, picture=0
const film=$('film')
const preview=$('preview')
function formatDate(stamp){
  return new Date(stamp+'T00:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
}
function play(video,button){
  button.hidden=true
  video.hidden=false
  if(video.ended)video.currentTime=0
  video.play().catch(()=>{ /* Native controls remain available. */ })
}
function updateCounter(item){
  const sequence=shown.includes(item)&&shown.length>1?shown:items
  const index=sequence.slice(0,sequence.indexOf(item)).reduce((sum,i)=>sum+i.pictures.length,1)+picture
  $('counter').textContent=String(index).padStart(2,'0')+' / '+sequence.reduce((sum,i)=>sum+i.pictures.length,0)
}
function filter(){
  const needle=$('query').value.trim().toLowerCase()
  shown=items.filter(i=>(group==='All'||group===i.group||(group==='Reel'&&isTrailer(i)&&i.id!=='terrace-cut')) &&
    [i.title,i.group,i.text,i.id,i.date||'0.1.0',clip(i)?'video preview':'',trailerLabels[i.id]?'gameplay '+trailerLabels[i.id]:''].join(' ').toLowerCase().includes(needle))
  $('total').textContent=shown.length+' '+(shown.length===1?'entry':'entries')
  updateCounter(current)
  $('entries').replaceChildren()
  for(const item of shown){
    const a=document.createElement('a')
    a.href='#'+item.id
    a.className='entry'
    const movie=clip(item)
    const meta=isTrailer(item)?[trailerLabels[item.id]||'Trailer',movie[1]].filter(Boolean).join(' · ') :
      item.views?.movie!==undefined ? item.group+' · Before & after' :
      movie ? item.group+' · Video · '+movie[1] :
      item.group+' · '+(item.pictures.length===1?'Update':item.pictures.length+' stills')
    a.innerHTML='<img alt="" loading="lazy"><span><span class="meta"></span><strong></strong></span><svg><use href="#next"/></svg>'
    a.querySelector('img').src=path(item.cover)
    a.querySelector('.meta').textContent=meta
    a.querySelector('strong').textContent=item.title
    if(item===current)a.setAttribute('aria-current','true')
    a.onclick=ev=>{
      if(ev.metaKey||ev.ctrlKey||ev.shiftKey)return
      ev.preventDefault()
      navigate(item.id)
      if(innerWidth<=800)$('viewer').scrollIntoView({block:'start'})
    }
    $('entries').append(a)
  }
  if(!shown.length){
    $('entries').innerHTML='<p class="empty">No matching changes.<br><button class="quiet">Show all changes</button></p>'
    $('entries').querySelector('button').onclick=()=>{$('query').value='';chooseGroup('All')}
  }
}
function chooseGroup(next){
  group=next
  document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===next)))
  filter()
}
for(const name of new Set(['All','World','Cast','Gameplay',...items.map(i=>i.group)])){
  const btn=document.createElement('button')
  btn.textContent=name
  btn.onclick=()=>chooseGroup(name)
  document.querySelector('.filters').append(btn)
}
$('query').oninput=filter
function select(item,n){
  for(const video of [film,preview]){
    video.pause()
    if(current!==item && video.readyState)video.currentTime=0
    video.hidden=true
  }
  current=item
  picture=Math.max(0,Math.min(n||0,item.pictures.length-1))
  const sideBySide=item.views?.movie===picture
  const movie=sideBySide?[item.pictures[picture],'']:picture===0 && clip(item)
  comparisons.hidden=item.views?.before===undefined && item.views?.movie===undefined
  for(const button of comparisons.children){
    const index=item.views?.[button.dataset.view]
    button.hidden=index===undefined
    button.setAttribute('aria-pressed',String(index===picture))
  }
  const trailer=item.id==='trailer'
  const rotation=['robots','chrome'].includes(item.id)
  const video=trailer?film:movie?preview:null
  $('poster').hidden=!trailer
  $('previewPlay').hidden=video!==preview
  const version=movie && movieVersions[movie[0]]
  const url=movie?'media/'+movie[0]+'.mp4'+(version?'?v='+version:''):path(item.pictures[picture])
  if(video===preview){
    if(preview.getAttribute('src')!==url){
      preview.replaceChildren()
      if(movie[2]){
        const track=document.createElement('track')
        Object.assign(track,{kind:'captions',srclang:'en',label:'English',src:'media/'+movie[2]})
        preview.append(track)
      }
      preview.poster=path(item.cover)
      preview.src=url
    }
    preview.setAttribute('aria-label',item.title+(sideBySide?' · Before and after':''))
    preview.loop=rotation
    preview.muted=rotation
    $('previewPlay').querySelector('img').src=path(item.cover)
    $('playLabel').textContent=sideBySide?'Play comparison':rotation?'Play 360°':(isTrailer(item)||item.id==='smoking-motion')?'Play with sound':'Play preview'
    $('runtime').hidden=!movie[1]
    $('runtime').textContent=movie[1]
  }
  const cast=rotation || item.id==='service-robots'
  $('hear').hidden=cast
  $('hearCast').hidden=!cast
  $('openimage').hidden=!!video
  const time=$('release').querySelector('time')
  time.dateTime=item.date||'2026-12-26'
  time.textContent=formatDate(time.dateTime)
  $('edition').textContent=item.date?'Development update':rotation?'Cast gallery':'Version 0.1.0'
  if(!video){
    $('still').src=url
    $('still').alt=item.title+' · '+(item.views?.before===picture?'Before':item.views?.after===picture?'After':item.pictures[picture])
    $('openimage').href=url
  }
  $('headline').textContent=item.title
  $('label').textContent=isTrailer(item)&&movie?'Gameplay trailer':item.group+(movie?' · Video':item.pictures.length>1?' · Stills':' · Update')
  $('summary').textContent=item.text
  $('original').href=url
  $('original').firstElementChild.textContent=video?'Open video':'Open full image'
  updateCounter(item)
  document.title=item.title+' — Deco Noire · DGTL Studios'
  document.querySelectorAll('.entry').forEach(el=>{
    if(el.hash==='#'+item.id)el.setAttribute('aria-current','true')
    else el.removeAttribute('aria-current')
  })
  const active=$('entries').querySelector('[aria-current]')
  if(active && innerWidth>800){
    const area=$('entries'), row=active.getBoundingClientRect(), box=area.getBoundingClientRect()
    if(row.bottom>box.bottom)area.scrollTop+=row.bottom-box.bottom
    else if(row.top<box.top)area.scrollTop-=box.top-row.top
  }
}
function navigate(route){
  if(location.hash!=='#'+route)history.pushState(null,'','#'+route)
  render()
}
function render(){
  const [key,num]=location.hash.substring(1).split('/')
  const section=['soundtrack','voices'].includes(key)?'listening':(['case','about'].includes(key)?key:'journal')
  $('release').hidden=section==='listening'
  if(section!=='listening')soundtrack.stop()
  for(const [id,nav] of [['case','casenav'],['journal','lognav'],['about','aboutnav'],['listening','soundnav']]){
    $(id).hidden=section!==id
    if(section===id)$(nav).setAttribute('aria-current','page')
    else $(nav).removeAttribute('aria-current')
  }
  if(section==='journal' && key==='latest'){$('query').value='';chooseGroup('All')}
  if(section==='journal')select(items.find(i=>i.id===key)||items[0],parseInt(num,10)-1)
  else{
    film.pause()
    preview.pause()
    document.title=({case:'Case board',about:'About',listening:'Soundtrack'})[section]+' — Deco Noire'
    if(key==='voices')$('voicePanel').scrollIntoView({block:'center'})
  }
}
function step(dir){
  const n=picture+dir
  if(n>=0 && n<current.pictures.length)navigate(current.id+'/'+(n+1))
  else{
    const list=shown.includes(current)&&shown.length>1?shown:items
    const item=list[(list.indexOf(current)+dir+list.length)%list.length]
    navigate(item.id+(dir<0 && item.pictures.length>1?'/'+item.pictures.length:''))
  }
}
$('previous').onclick=()=>step(-1)
$('following').onclick=()=>step(1)
$('poster').onclick=()=>play(film,$('poster'))
$('previewPlay').onclick=()=>play(preview,$('previewPlay'))
$('jumpVoices').onclick=$('hearCast').onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return
  e.preventDefault()
  navigate('voices')
}
for(const link of document.querySelectorAll('.trailers a')){
  link.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey)return
    e.preventDefault()
    navigate(link.hash.slice(1))
    if(current.id==='trailer')play(film,$('poster'))
    else play(preview,$('previewPlay'))
    window.scrollTo(0,0)
  }
}
for(const a of document.querySelectorAll('nav a,.brand,#about a,#hear,#theme,#seeCast')){
  a.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey)return
    e.preventDefault()
    navigate(a.hash.slice(1))
    window.scrollTo(0,0)
  }
}
window.addEventListener('popstate',render)
window.addEventListener('hashchange',render)
window.addEventListener('keydown',e=>{
  if($('journal').hidden||['INPUT','VIDEO'].includes(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')step(e.key==='ArrowRight'?1:-1)
})
let copied
$('share').onclick=async()=>{
  const link=location.href.split('#')[0]+'#'+current.id+(picture?'/'+(picture+1):'')
  try{
    await navigator.clipboard.writeText(link)
    $('share').lastElementChild.textContent='Copied'
    clearTimeout(copied)
    copied=setTimeout(()=>$('share').lastElementChild.textContent='Copy link',1800)
  }catch{window.prompt('Copy this link',link)}
}
let notes=0, solved=false
function inspect(bit){
  const clock=bit===1
  notes|=bit
  $('scene').src=path(clock?'clock':'news')
  $('scene').alt=clock?'Detective examining the Meridian clock':'The Gazette newsstand at Press Row'
  $('place').textContent=clock?'Meridian Square':'Press Row'
  $(clock?'clocknote':'pressnote').hidden=false
  $(clock?'square':'papers').setAttribute('aria-pressed','true')
  $('progress').textContent=solved?'Filed':(notes===3?'2':'1')+' / 2 notes'
  $('deduce').hidden=notes!==3||solved
  $('reset').hidden=false
}
$('square').onclick=()=>inspect(1)
$('papers').onclick=()=>inspect(2)
$('yes').onclick=()=>{$('result').textContent='An hour passed between the two shots. What should have changed?'}
$('no').onclick=()=>{
  solved=true
  $('progress').textContent='Filed'
  $('deduce').hidden=true
  $('result').textContent='Case filed. The hands stayed still for a full hour. The dial can’t tell us when either picture was taken.'
  $('scene').src=path('evidence')
  $('scene').alt='Both observations pinned to the office case board'
  $('place').textContent='PI’s office'
}
$('reset').onclick=()=>{
  notes=0
  solved=false
  for (const id of ['deduce','reset','clocknote','pressnote'])$(id).hidden=true
  for (const id of ['square','papers'])$(id).removeAttribute('aria-pressed')
  $('scene').src=path('office')
  $('scene').alt='The office and its case board'
  $('progress').textContent='0 / 2 notes'
  $('result').textContent=''
  $('place').textContent='PI’s office'
}
chooseGroup('All')
render()
