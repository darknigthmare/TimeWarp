// Every sound is synthesised: nothing to download, no third-party samples to license.
export class Sound{
  constructor(){this.volume=.7;this.step=0}
  start(){
    if(this.ctx){this.ctx.resume();return}
    const C=globalThis.AudioContext??globalThis.webkitAudioContext;if(!C)return;
    try{this.ctx=new C()}catch{return}
    const c=this.ctx;this.out=c.createGain();this.out.gain.value=this.volume;this.out.connect(c.destination);
    const b=this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const loop=(type,f,q)=>{const s=c.createBufferSource(),k=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;k.type=type;k.frequency.value=f;k.Q.value=q;g.gain.value=0;s.connect(k).connect(g).connect(this.out);s.start();return {k,g}};
    this.wind=loop("bandpass",320,.6);this.water=loop("lowpass",700,.3);this.fire=loop("highpass",2200,.4);
  }
  pause(){this.ctx?.suspend()}
  setVolume(v){this.volume=v;if(this.out)this.out.gain.setTargetAtTime(v,this.ctx.currentTime,.05)}
  ambience({era,night,water,fire}){
    if(!this.ctx)return;const t=this.ctx.currentTime,g=(n,v)=>n.g.gain.setTargetAtTime(v,t,.6);
    g(this.wind,(era==="ice-age"?.2:.06)*(1+.4*Math.sin(t*.37)+.25*Math.sin(t*1.1)));this.wind.k.frequency.setTargetAtTime(era==="ice-age"?520:300+80*Math.sin(t*.3),t,.5);
    g(this.water,water*.11);g(this.fire,fire*.05*(.6+Math.random()*.8));
    if(era!=="ice-age"&&Math.random()<(night?.02:.008))this.tone(night?3100+Math.random()*500:1300+Math.random()*900,.07,night?.012:.02,"sine",night?0:500);
  }
  tone(f,d,v,type="sine",slide=0,delay=0){
    if(!this.ctx)return;const t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.linearRampToValueAtTime(Math.max(20,f+slide),t+d);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(this.out);o.start(t);o.stop(t+d+.02);
  }
  burst(f,d,v,type="lowpass"){
    if(!this.ctx)return;const t=this.ctx.currentTime,s=this.ctx.createBufferSource(),k=this.ctx.createBiquadFilter(),g=this.ctx.createGain();
    s.buffer=this.noise;k.type=type;k.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(k).connect(g).connect(this.out);s.start(t,Math.random());s.stop(t+d);
  }
  footstep(wet){this.burst(wet?900:420,.1,wet?.16:.1);}
  play(e,distance=0){
    const v=Math.max(.15,1-distance/32);
    switch(e.type){
      case "growl":this.tone(e.kind==="apex"?55:e.kind==="wolf"?170:85,1.1,.34*v,"sawtooth",-25);this.burst(240,1,.2*v);break;
      case "charge":this.tone(e.kind==="wolf"?260:110,.5,.4*v,"sawtooth",90);break;
      case "bite":this.burst(700,.25,.6);this.tone(80,.3,.4,"square",-40);break;
      case "hit":this.burst(500,.14,.5);this.tone(150,.12,.25,"triangle",-80);break;
      case "swing":this.burst(1500,.14,.13,"bandpass");break;
      case "gather":this.burst(e.kind==="stone"?2600:e.kind==="water"?800:1300,.12,.3,e.kind==="stone"?"highpass":"lowpass");break;
      case "craft":case "build":[0,.13,.27].forEach(d=>this.tone(210,.09,.22,"triangle",-60,d));break;
      case "fire":this.burst(1800,.6,.22,"bandpass");break;
      case "consume":this.tone(420,.12,.1,"sine",-120);break;
      case "site":[392,523,659].forEach((f,i)=>this.tone(f,.5,.12,"sine",0,i*.11));break;
      case "echo":[196,294,440,587].forEach((f,i)=>this.tone(f,1.9,.1,"sine",4,i*.17));break;
      case "travel":this.tone(60,2.2,.4,"sawtooth",700);this.burst(900,2,.3,"bandpass");break;
      case "finale":[262,330,392,523,659].forEach((f,i)=>this.tone(f,3,.11,"sine",0,i*.26));break;
    }
  }
}
