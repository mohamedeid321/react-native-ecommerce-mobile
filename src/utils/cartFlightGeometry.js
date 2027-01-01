const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
const validRect=r=>r&&[r.x,r.y,r.w,r.h].every(Number.isFinite)&&r.w>0&&r.h>0;
export function visibleCenter(rect,bounds){
 if(!validRect(rect)||!validRect(bounds))return null;
 const l=Math.max(rect.x,bounds.x),r=Math.min(rect.x+rect.w,bounds.x+bounds.w);
 const t=Math.max(rect.y,bounds.y),b=Math.min(rect.y+rect.h,bounds.y+bounds.h);
 if(r<=l||b<=t)return null;
 return {x:(l+r)/2,y:(t+b)/2};
}
export function flightGeometry({bounds,source,fallback,touch,target,defaultTarget}){
 if(!validRect(bounds))return null;
 const start=visibleCenter(source,bounds)||visibleCenter(fallback,bounds)||
  (touch&&Number.isFinite(touch.x)&&Number.isFinite(touch.y)?{x:clamp(touch.x,bounds.x+20,bounds.x+bounds.w-20),y:clamp(touch.y,bounds.y+20,bounds.y+bounds.h-20)}:null);
 const end=visibleCenter(target,bounds)||defaultTarget;
 if(!start||!end)return null;
 const originRect=visibleCenter(source,bounds)?source:visibleCenter(fallback,bounds)?fallback:null;
 const size=originRect?clamp(Math.min(originRect.w,originRect.h),64,100):76;
 return {start,end,size};
}
