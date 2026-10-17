import decor from './wall-decor.json' with {type:'json'};

export function ceilingEmitter(fitting){
  const [x,y,z]=fitting.position,offset=decor.roundCeiling.lightOffset;
  return {position:[x,y-offset*Math.cos(fitting.tilt),z-offset*Math.sin(fitting.tilt)],rotationX:-Math.PI/2+fitting.tilt,width:decor.roundCeiling.emitterWidth};
}
