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
  [78,82,64,81,42,70,77,67,70,62,89,77,62,79,50,67,85,74,78,72,73,84,39,85,79,67,87,71,46,96,77,77,80,88,84,72,83,64,57,69,73,83,35,92,87,79,90,74,84,88,81,84,27,92,86,58,90,83,81,93,83,84,24,90,82,53,90,82,81,90,85,83,74,91,82,50,90,63,82,88,70,74,64,90,72,76,88,68,82,84,57,91,44,90,73,73,90,31,83,88,75,83,25,91,93,50,91,59,78,83,60,81,23,70,68,48,82,35,86,65,26,15],
  [71,83,84,59,68,84,79,84,89,91,83,62,49,58,51,96,92,88,87,75,86,96,82,84,94,95,90,86,93,96,78,92,95,94,85,92,93,93,93,80,93,86,88,91,76,77,69,78,68,71,81,74,62,53,30,96,75,70,64,81,88,78,83,75,66,90,81,73,65,46,84,72,77,81,67,85,78,68,69,62,82,74,82,85,70,95,84,91,94,80,84,83,85,75,78,85,77,79,64,46,87,62,62,49,20,90,67,61,53,31,86,74,75,79,65,82,73,83,85,82,53,23],
  [77,78,78,75,67,80,76,77,81,77,78,75,79,72,73,76,75,80,79,78,76,74,81,70,74,77,72,82,79,79,79,74,81,69,74,80,79,81,74,81,87,85,82,75,82,85,87,88,86,88,84,84,83,73,85,87,83,82,74,83,86,84,92,84,88,85,85,80,74,84,84,86,96,88,87,82,85,78,73,78,72,82,69,75,79,77,80,76,79,78,79,77,68,78,76,80,80,75,78,75,80,75,67,80,77,77,81,74,81,76,77,75,73,76,76,80,80,70,51,41,23,10],
  [90,90,77,89,81,87,76,77,69,79,46,92,73,73,67,94,87,56,94,78,80,82,77,65,89,90,70,86,60,88,86,88,50,93,87,80,78,74,77,63,88,63,77,69,86,85,82,45,91,82,83,79,82,87,72,90,53,88,65,87,86,71,91,75,82,77,75,53,82,57,85,78,71,82,90,85,62,93,79,86,75,75,46,82,76,65,96,87,89,95,88,49,94,86,78,78,74,80,62,89,61,78,69,88,89,82,49,94,88,79,80,72,70,50,74,58,95,71,72,46,26,7],
  [67,81,87,80,90,77,70,84,87,70,71,87,87,79,89,83,54,48,87,74,71,92,80,61,62,85,77,78,88,75,58,50,88,71,54,88,76,54,46,86,64,58,87,81,81,64,96,68,63,86,70,77,77,76,74,64,90,62,52,49,89,67,37,95,56,83,76,73,63,53,88,88,77,79,83,85,81,78,82,72,82,70,73,79,90,86,76,71,83,67,39,93,57,51,84,69,58,48,89,66,64,93,69,60,47,90,71,78,86,82,86,73,82,74,60,65,63,40,15,28,10,4]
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
