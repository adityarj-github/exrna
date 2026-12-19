export function mountGatherCloud(canvas: HTMLCanvasElement, options: {
  src:string; index:number; alignToImage:boolean; autoMotion:boolean; clickBurst:boolean;
  maxPoints:number; mobilePoints:number; pointSize:number; hoverRadius:number;
  scatterStrength:number; gatherDuration:number; drift:number; maxDpr:number;
  onGathered:()=>void; onError:(error:unknown)=>void;
}): {dispose():void};
