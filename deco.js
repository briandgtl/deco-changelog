'use strict'
const items = [
  ['trailer','Reel','After Hours','district0','Leave the PI’s office in a flying cab. Follow Detective through four districts, question a passerby and meet the robot behind the bar. Hear the original jazz score along the way.'],
  ['night-shift','Reel','The Night Shift','night-shift','Hail a skycab in Meridian Square, hear the porter’s warning at Pier Nine and meet the bartender at the Brass Rail. Listen for three different synth voices over “Skycab Nocturne” and “Brass Rail.”'],
  ['robots','Cast','Robots in 360°','robots','Meet the night shift. Look for the cab driver’s winged cap, the Pier Nine porter’s chevron plates and the Brass Rail bartender’s polished lapels. The silent turntable loops every nine seconds.'],
  ['office','World','The PI’s office','office','Every investigation starts here. File cabinets flank a rain-streaked window. A typewriter, rotary phone and shaded lamp sit on the curved desk. Return by skycab to compare field notes at the wall board.','detail','window'],
  ['detective','Cast','Detective','tailoring','A black suit, a fedora and a tan trench coat. The coat reads as pale gray under the streetlights so you can pick out Detective against the wet paving.','zoom1'],
  ['square','World','Meridian Square','zoom2','The diner and the Rialto share a corner beneath the clock. White neon reflects in the rain. Watch the second hand as the cabs go by.','start'],
  ['skyport','World','Pier Nine','dock','Airships drift past the moorings. Follow the beacons along the concourse to the ticket windows, where a robot porter keeps passengers clear of the freight lane.','district1'],
  ['rail','Cast','The Brass Rail','bartender','A mechanical bartender tends the open-air counter. Stop for a conversation, or find the regular among the café tables. Each voice has its own electronic chirp.','district2'],
  ['press','World','Press Row','district3','Three phones, three busy lines. Walk past the booths to the Gazette newsstand and compare two photographs of the square.','news'],
  ['cab','Cast','The skycab driver','cab','Call a cab wherever you are or approach the robot at the edge of the platform. The first build opens all four districts and the office for exploration.','depart'],
  ['deduction','Gameplay','The first deduction','board','Follow two leads in either order. Pin both observations at the office, then choose a conclusion. A wrong answer leaves your evidence in place. Try the practice file here on the case board.','evidence'],
  ['art','Gameplay','Light, type and sound','title','The opening title and street signs share the geometry of Art Deco lettering. Dialogue uses pixel portraits and a custom bitmap alphabet in the lower third. You can adjust jazz, rain and neon flicker in the game.','menu']
].map(([id,group,title,cover,text,...extra])=>({id,group,title,cover,text,pictures:[cover,...extra]}))
const $=id=>document.getElementById(id)
const path=key=>'media/'+key+'.png'
let current=items[0], group='All', shown=items, picture=0
const film=$('film')
const movies=new Map([
  ['trailer',[film,$('poster'),'Trailer · 0:32','Gameplay trailer']],
  ['night-shift',[$('shiftFilm'),$('shiftPoster'),'Trailer 2 · 0:34','Trailer 2']],
  ['robots',[$('turntable'),$('spin'),'Cast · Video · 0:09','Cast · 0:09']]
])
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
  shown=items.filter(i=>(group==='All'||group===i.group) && [i.title,i.group,i.text,i.id,'0.1.0',i.group==='Reel'?'gameplay video trailer':i.id==='robots'?'video preview synth voices':'',i.id==='night-shift'?'robot cab driver bartender trailer 2':''].join(' ').toLowerCase().includes(needle))
  $('total').textContent=shown.length+' '+(shown.length===1?'entry':'entries')
  updateCounter(current)
  $('entries').replaceChildren()
  for(const item of shown){
    const a=document.createElement('a')
    a.href='#'+item.id
    a.className='entry'
    const meta=movies.get(item.id)?.[2]??item.group+' · '+item.pictures.length+' stills'
    a.innerHTML='<img alt="" src="'+path(item.cover)+'"><span><span class="meta">'+meta+'</span><strong>'+item.title+'</strong></span><svg><use href="#next"/></svg>'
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
for(const name of ['All','World','Cast','Gameplay']){
  const btn=document.createElement('button')
  btn.textContent=name
  btn.onclick=()=>chooseGroup(name)
  document.querySelector('.filters').append(btn)
}
$('query').oninput=filter
function select(item,n){
  for(const [id,[video,poster]] of movies){
    video.pause()
    if(current!==item && video.readyState)video.currentTime=0
    video.hidden=true
    poster.hidden=id!==item.id
  }
  current=item
  picture=Math.max(0,Math.min(n||0,item.pictures.length-1))
  const robots=item.id==='robots'||item.id==='night-shift'
  const [video,,,label]=movies.get(item.id)??[]
  if(video&&video.preload==='none'){
    video.preload='metadata'
    video.load()
  }
  $('nextFilm').hidden=item.id!=='trailer'
  $('hear').hidden=robots
  $('hearCast').hidden=!robots
  $('openimage').hidden=!!video
  const url=video?video.getAttribute('src'):path(item.pictures[picture])
  if(!video){
    $('still').src=url
    $('still').alt=item.title+' · '+item.pictures[picture]
    $('openimage').href=url
  }
  $('headline').textContent=item.title
  $('label').textContent=label??item.group+' / Stills'
  $('summary').textContent=item.text
  $('original').href=url
  $('original').firstElementChild.textContent=video?'Open video':'Open full image'
  updateCounter(item)
  document.title=item.title+' — Deco · DGTL Studios'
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
  if(section==='journal')select(items.find(i=>i.id===key)||items[0],parseInt(num,10)-1)
  else{
    for(const [video] of movies.values())video.pause()
    document.title=({case:'Case board',about:'About',listening:'Soundtrack'})[section]+' — Deco'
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
for(const [video,poster] of movies.values())poster.onclick=()=>play(video,poster)
$('jumpVoices').onclick=$('hearCast').onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return
  e.preventDefault()
  navigate('voices')
}
$('watch').onclick=e=>{
  e.preventDefault()
  navigate('trailer')
  play(film,$('poster'))
  window.scrollTo(0,0)
}
for(const a of document.querySelectorAll('nav a,.brand,#about a,#hear,#theme,#seeCast,.shiftLink')){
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
