// Generated per-theme music (Web Audio, no files). Pure helpers are exported for tests.
export const noteFreq=midi=>440*Math.pow(2,(midi-69)/12);

export function degreeToMidi(melody,degree){
  const n=melody.scale.length,oct=Math.floor(degree/n);
  return melody.root+melody.scale[degree-oct*n]+12*oct;
}

export function loopSeconds(melody){
  return melody.pattern.reduce((s,[,b])=>s+b,0)*60/melody.bpm;
}

// Sorted [{t,midi,dur}] with t in seconds from 0; each loop starts exactly one loop-length later.
export function buildSchedule(melody,loops=1){
  const beat=60/melody.bpm,len=loopSeconds(melody),out=[];
  for(let l=0;l<loops;l++){
    let t=l*len;
    for(const [deg,beats] of melody.pattern){
      out.push({t,midi:degreeToMidi(melody,deg),dur:beats*beat});
      t+=beats*beat;
    }
  }
  return out.sort((a,b)=>a.t-b.t);
}

const MAX_GAIN=0.12, FADE=1.2, LOOKAHEAD=0.25, AHEAD=1.0;

export function createPlayer(AC=globalThis.AudioContext||globalThis.webkitAudioContext){
  let ctx=null,master=null,timer=null,muted=false,melody=null,nextLoopAt=0,running=false,paused=false;
  const level=()=>muted?0:MAX_GAIN;

  function note(when,midi,dur,wave,gainScale){
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type=wave;o.frequency.value=noteFreq(midi);
    const peak=0.5*gainScale,end=when+Math.max(dur,0.2)*1.4;
    g.gain.setValueAtTime(0.0001,when);
    g.gain.exponentialRampToValueAtTime(peak,when+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001,end);
    o.connect(g);g.connect(master);
    o.start(when);o.stop(end+0.05);
  }

  function scheduleLoop(at){
    const wave=melody.wave,gs=wave==='square'?0.35:1;
    for(const e of buildSchedule(melody,1))note(at+e.t,e.midi,e.dur,wave,gs);
    if(melody.pad){   // soft sustained root + fifth under the loop
      const len=loopSeconds(melody);
      for(const iv of [-12,-5]){
        const o=ctx.createOscillator(),g=ctx.createGain();
        o.type='sine';o.frequency.value=noteFreq(melody.root+iv);
        g.gain.setValueAtTime(0.0001,at);
        g.gain.linearRampToValueAtTime(0.25,at+Math.min(1.5,len/4));
        g.gain.setValueAtTime(0.25,at+len-1.5>at?at+len-1.5:at+len/2);
        g.gain.linearRampToValueAtTime(0.0001,at+len);
        o.connect(g);g.connect(master);o.start(at);o.stop(at+len+0.05);
      }
    }
    nextLoopAt=at+loopSeconds(melody);
  }

  function tick(){
    if(!running)return;
    while(nextLoopAt<ctx.currentTime+AHEAD){
      if(nextLoopAt<ctx.currentTime)nextLoopAt=ctx.currentTime+0.05;   // delayed timer: never schedule in the past
      scheduleLoop(nextLoopAt);
    }
    timer=setTimeout(tick,LOOKAHEAD*1000);
  }

  const wake=()=>{
    if(running&&!paused&&ctx&&(ctx.state==='suspended'||ctx.state==='interrupted')){
      try{const p=ctx.resume();if(p&&p.catch)p.catch(()=>{})}catch{}
    }
  };

  return {
    start(m){
      try{
        if(!AC||!m)return;
        this.stop();
        if(!ctx){
          ctx=new AC();
          if(ctx.addEventListener)ctx.addEventListener('statechange',wake);
          if(globalThis.document)document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
        }
        melody=m;running=true;paused=false;wake();
        master=ctx.createGain();
        master.gain.setValueAtTime(0.0001,ctx.currentTime);
        master.gain.linearRampToValueAtTime(Math.max(level(),0.0001),ctx.currentTime+FADE);
        master.connect(ctx.destination);
        nextLoopAt=ctx.currentTime+0.1;
        tick();
      }catch{running=false}
    },
    stop(){
      running=false;clearTimeout(timer);timer=null;
      if(ctx&&master){
        try{
          const t=ctx.currentTime,m=master;
          m.gain.cancelScheduledValues(t);m.gain.setValueAtTime(Math.max(m.gain.value,0.0001),t);
          m.gain.linearRampToValueAtTime(0.0001,t+0.4);
          setTimeout(()=>{try{m.disconnect()}catch{}},600);
        }catch{}
        master=null;
      }
    },
    setMuted(v){
      muted=!!v;
      if(ctx&&master){
        try{
          const t=ctx.currentTime;
          master.gain.cancelScheduledValues(t);
          master.gain.setValueAtTime(Math.max(master.gain.value,0.0001),t);
          master.gain.linearRampToValueAtTime(Math.max(level(),0.0001),t+0.3);
        }catch{}
      }
    },
    // background tabs: stop the audio clock without losing the loop position
    suspend(){
      if(!running||!ctx||!ctx.suspend)return;
      paused=true;
      try{const p=ctx.suspend();if(p&&p.catch)p.catch(()=>{})}catch{}
    },
    resume(){
      if(!running||!ctx)return;
      paused=false;wake();
    },
    isMuted:()=>muted,
    _tick:tick,   // test hook
  };
}
