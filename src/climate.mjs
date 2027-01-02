import {layoutOf} from "./layouts.mjs";
export const DAY_SECONDS=600,START_CLOCK=DAY_SECONDS*.33;
export const dayPhase=clock=>((clock%DAY_SECONDS)+DAY_SECONDS)%DAY_SECONDS/DAY_SECONDS;
export function daylight(clock){return Math.max(0,Math.min(1,.5+1.6*Math.sin((dayPhase(clock)-.25)*Math.PI*2)))}
export const isNight=clock=>daylight(clock)<.15;
export function ambient(era,clock){const c=layoutOf(era).climate;return c.night+(c.day-c.night)*daylight(clock)}
// Warmth change per second. Heat sources always win so that reaching a fire is an immediate relief.
export function warmthRate(degrees,{wet=false,heated=false,torch=false}={}){
  if(heated)return 8;
  const felt=degrees-(wet?8:0)+(torch?6:0);
  return felt>=5?1.5:-(5-felt)*.035;
}
