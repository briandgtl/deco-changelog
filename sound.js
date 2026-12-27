'use strict'
const soundtrack=(()=>{
  const get=id=>document.getElementById(id)
  const music=get('album'), voice=get('sample'), slider=get('seek')
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
  const num=i=>String(i+1).padStart(2,'0')
  const icon=key=>'<svg aria-hidden="true"><use href="#'+key+'"/></svg>'
  const tracks=[
    ['Behind the Blinds','PI’s office','office',0],
    ['Skycab Nocturne','Meridian Square & Pier Nine','district0',110.2],
    ['Late Edition','Press Row','district3',249.542875],
    ['Brass Rail','The Brass Rail','district2',311.742875],
    ['Case Closed','Case board','evidence',377.942875]
  ]
  const end=399.872875
  const cast=[
    ['Detective','Human','detective'],
    ['Cab driver','Pulse glide','cab'],
    ['Porter','Saw bass','porter'],
    ['Bartender','Silky FM','bartender']
  ]
  // Peak levels from the five mastered cuts in playback order.
  const peaks=[
  [61,36,35,89,47,79,76,75,75,76,71,67,70,77,57,35,87,76,70,78,68,51,51,81,79,64,81,74,54,49,84,79,80,81,77,73,71,64,54,50,68,72,40,67,77,94,42,69,62,42,39,64,27,72,78,47,36,83,58,95,66,61,26,46,59,47,38,83,56,37,76,68,93,73,59,43,45,34,60,80,84,48,78,87,39,96,81,80,52,87,68,94,50,90,67,89,87,40,76,90,86,53,34,95,92,47,44,30,80,83,62,54,33,60,41,31,39,33,76,57,19,12],
  [64,78,82,53,71,86,71,76,75,72,76,54,58,39,26,96,87,84,84,64,75,89,81,74,78,88,82,81,87,88,66,88,88,82,76,86,84,85,87,62,91,81,84,82,66,72,68,67,55,65,63,73,57,47,36,95,75,65,55,80,83,75,76,71,72,85,77,67,56,52,83,74,73,77,67,78,76,67,74,69,76,75,70,76,66,85,74,80,76,72,80,74,80,70,80,75,74,79,64,52,81,64,47,25,16,90,66,47,36,27,79,71,80,76,68,71,71,76,81,85,53,33],
  [60,50,49,52,43,53,48,44,72,60,64,48,51,50,45,51,48,58,75,65,47,48,53,46,48,52,45,63,71,69,52,45,52,44,48,52,45,77,69,66,44,53,46,40,51,44,66,74,71,88,44,51,44,38,52,47,55,44,45,45,43,69,74,84,90,39,51,43,49,45,41,67,96,83,54,41,53,43,46,53,47,53,46,48,52,45,65,68,69,50,47,52,45,52,49,44,75,75,50,47,49,52,43,53,49,44,71,64,68,47,49,51,45,52,48,48,79,67,37,35,21,13],
  [70,87,76,84,76,85,69,66,34,84,43,91,83,39,38,85,83,48,90,74,68,70,61,30,89,93,53,83,44,85,73,85,42,88,85,68,74,39,84,63,81,51,78,36,78,79,78,38,88,73,71,67,73,81,68,91,41,83,67,80,85,56,83,73,76,71,73,47,77,39,96,84,61,68,87,85,41,89,76,75,72,70,40,91,82,44,94,88,71,74,84,41,89,86,61,73,46,88,61,83,49,80,35,83,80,79,41,90,89,65,69,38,75,42,69,55,82,70,64,58,37,6],
  [54,64,82,83,82,75,67,75,68,70,78,90,94,78,76,58,54,46,69,61,65,75,70,63,74,87,69,75,76,60,54,47,77,67,53,68,50,35,31,81,63,54,66,79,92,78,96,67,69,80,67,89,88,66,59,48,73,46,39,47,80,61,41,73,63,61,64,68,59,52,65,94,76,68,70,91,89,78,93,78,69,52,58,65,84,79,76,76,76,63,45,70,42,35,83,75,63,57,76,50,57,77,61,59,45,91,75,90,93,92,88,74,75,53,43,64,63,45,22,32,15,4]
]
  const songs=[], voices=[]
  let current=-1, pending=null, speaker=null, resume=false
  const compare=get('compare'), toggle=get('toggle')
  const bars=document.querySelector('.bars')
  const length=i=>(tracks[i+1]?.[3]??end)-tracks[i][3]

  function message(){
    get('audioError').textContent='Playback paused. Check your connection and press play to retry.'
  }
  function play(media){
    get('audioError').textContent=''
    if(media.error)media.load()
    media.play().catch(e=>{if(e.name!=='AbortError')message()})
  }
  function showMusic(){
    const time=pending??music.currentTime
    let i=0
    while(i+1<tracks.length && time>=tracks[i+1][3]-.001)i++
    if(i!==current){
      current=i
      const [song,place,art]=tracks[i]
      get('cover').src='media/'+art+'.png'
      get('setting').textContent=num(i)+' · '+place
      get('song').textContent=song
      get('length').textContent=clock(Math.round(length(i)))
      bars.innerHTML=peaks[i].map(h=>'<i style="height:'+(5+90*(h/100)**2.8)+'%"></i>').join('')
      slider.max=length(i)
      songs.forEach((b,n)=>b.setAttribute('aria-current',n===i?'true':'false'))
    }
    const elapsed=Math.max(0,Math.min(length(i),time-tracks[i][3]))
    get('elapsed').textContent=clock(elapsed)
    slider.value=elapsed
    slider.setAttribute('aria-valuetext',clock(elapsed)+' of '+get('length').textContent)
    bars.style.setProperty('--progress',100*elapsed/length(i)+'%')
    const playing=!music.paused&&!music.ended
    const state=playing?'pause':'play'
    if(toggle.dataset.state!==state){
      toggle.dataset.state=state
      toggle.setAttribute('aria-label',playing?'Pause soundtrack':'Play soundtrack')
      toggle.innerHTML=icon(state)
    }
  }
  function seek(t){
    if(music.readyState>=1){
      pending=null
      music.currentTime=t
    }else{
      pending=t
      if(music.networkState!==HTMLMediaElement.NETWORK_LOADING)music.load()
    }
    showMusic()
  }
  music.onloadedmetadata=()=>{if(pending!==null)seek(pending)}
  for(const name of ['timeupdate','play','pause','ended','seeked'])music.addEventListener(name,showMusic)
  function stopVoice(){
    voice.pause()
    speaker=null
    resume=false
    showVoices()
  }
  function start(i){
    stopVoice()
    seek(tracks[(i+tracks.length)%tracks.length][3])
    play(music)
  }
  toggle.onclick=()=>{
    stopVoice()
    if(!music.paused)music.pause()
    else if(music.ended)start(0)
    else play(music)
  }
  get('rewind').onclick=()=>start(current-1)
  get('forward').onclick=()=>start(current+1)
  slider.oninput=()=>seek(tracks[current][3]+Math.min(length(current)-.01,slider.valueAsNumber))
  tracks.forEach(([title,place],i)=>{
    const b=document.createElement('button')
    b.className='track'
    b.innerHTML='<span class="number">'+num(i)+'</span>'+icon('play')+
      '<span>'+title+'<small>'+place+'</small></span><span class="duration">'+clock(Math.round(length(i)))+'</span>'
    b.onclick=()=>start(i)
    songs.push(b)
    get('tracks').append(b)
  })

  function showVoices(){
    const group=speaker==='all'
    const index=group?Math.min(3,Math.floor(voice.currentTime/2)):speaker
    voices.forEach((b,n)=>{
      const active=n===index
      if(b.getAttribute('aria-pressed')===String(active))return
      b.setAttribute('aria-pressed',String(active))
      b.querySelector('use').setAttribute('href',active?'#pause':'#play')
    })
    compare.querySelector('use').setAttribute('href',group?'#pause':'#play')
    compare.querySelector('span').textContent=group?'Stop':'Play all'
  }
  function finish(){
    const again=resume
    stopVoice()
    if(again&&!get('listening').hidden)play(music)
  }
  function sample(index){
    if(speaker===index){finish();return}
    if(speaker===null)resume=!music.paused
    music.pause()
    speaker=index
    voice.src='media/audio/'+(index==='all'?'dialogue.mp3':cast[index][2]+'.wav')+'?v=3'
    showVoices()
    play(voice)
  }
  voice.ontimeupdate=showVoices
  voice.onended=finish
  voice.onerror=()=>{finish();message()}
  compare.onclick=()=>sample('all')
  cast.forEach(([name,style,id],i)=>{
    const b=document.createElement('button')
    b.innerHTML='<img src="media/audio/'+id+'.png?v=3" alt="" width="60" height="60">'+
      '<span>'+name+'<small>'+style+'</small></span>'+icon('play')
    b.onclick=()=>sample(i)
    voices.push(b)
    get('voices').append(b)
  })
  showMusic()
  showVoices()
  return {stop(){stopVoice();music.pause()}}
})()
