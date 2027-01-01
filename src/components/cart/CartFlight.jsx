import React,{createContext,useCallback,useContext,useEffect,useMemo,useRef,useState} from "react";
import {AccessibilityInfo,Animated,Easing,StyleSheet,View,TouchableOpacity} from "react-native";
import {Image} from "expo-image";
import {Ionicons} from "@expo/vector-icons";
import {usePathname,useRouter} from "expo-router";
import useCartStore from "../../store/cartStore";
import Text from "../home/CairoText";

const FlightContext=createContext(null);
export const measureCartView=node=>new Promise(resolve=>{
 if(!node?.measureInWindow){resolve(null);return}
 let settled=false;const done=value=>{if(!settled){settled=true;clearTimeout(timer);resolve(value)}};
 const timer=setTimeout(()=>done(null),250);
 try{node.measureInWindow((x,y,w,h)=>done(w>0&&h>0&&[x,y,w,h].every(Number.isFinite)?{x,y,w,h}:null))}catch{done(null)}
});
const center=r=>({x:r.x+r.w/2,y:r.y+r.h/2});
const visible=(r,b)=>r&&r.x+r.w>b.x&&r.x<b.x+b.w&&r.y+r.h>b.y&&r.y<b.y+b.h;
export function CartBadge({count}){
 const [pulse]=useState(()=>new Animated.Value(1));
 const previous=useRef(count);
 useEffect(()=>{const old=previous.current;previous.current=count;if(count<=old)return;let animation;const timer=setTimeout(()=>{animation=Animated.sequence([Animated.timing(pulse,{toValue:1.35,duration:150,useNativeDriver:true}),Animated.spring(pulse,{toValue:1,friction:6,useNativeDriver:true})]);animation.start()},900);return()=>{clearTimeout(timer);animation?.stop();pulse.setValue(1)}},[count,pulse]);
 return <Animated.View pointerEvents="none" style={[s.badge,{transform:[{scale:pulse}]}]}><Text style={s.badgeText} accessibilityLabel={count+" منتجات في السلة"}>{count}</Text></Animated.View>;
}
export function useCartTarget(kind){
 const context=useContext(FlightContext),register=context?.register;
 // Independent mounted screens must never unregister one another's cart.
 const key=useRef(Symbol(kind));
 return useCallback(node=>register?.(kind,key.current,node),[kind,register]);
}
export function CartLink({style,kind="screen"}){
 const router=useRouter(),count=useCartStore(s=>s.count),target=useCartTarget(kind);
 return <TouchableOpacity accessibilityLabel="السلة" style={[s.cartLink,style]} onPress={()=>router.navigate("/(tabs)/cart")}><View ref={target} collapsable={false}><Ionicons name="cart-outline" color="#0f6b4a" size={24}/><CartBadge count={count}/></View></TouchableOpacity>;
}
export function useCartFlight(){return useContext(FlightContext)}
function FlyingFruit({flight,onDone}){
 const [progress]=useState(()=>new Animated.Value(0)),[ready,setReady]=useState(!flight.uri),[failed,setFailed]=useState(false);
 useEffect(()=>{const timer=setTimeout(()=>setReady(true),220);return()=>clearTimeout(timer)},[]);
 useEffect(()=>{if(!ready)return;const a=Animated.timing(progress,{toValue:1,duration:1100,easing:Easing.inOut(Easing.cubic),useNativeDriver:true});a.start(({finished})=>{if(finished)onDone(flight.id)});return()=>a.stop()},[ready,progress,flight.id,onDone]);
 const {start,end,size,uri}=flight,dx=end.x-start.x,dy=end.y-start.y;
 return <Animated.View pointerEvents="none" style={[s.fruit,{width:size,height:size,left:start.x-size/2,top:start.y-size/2,borderRadius:size/2,
 opacity:progress.interpolate({inputRange:[0,.9,1],outputRange:[1,1,0]}),
 transform:[{translateX:progress.interpolate({inputRange:[0,.25,.6,1],outputRange:[0,dx*.18,dx*.7,dx]})},{translateY:progress.interpolate({inputRange:[0,.22,.6,1],outputRange:[0,dy*.12-38,dy*.55-28,dy]})},{scale:progress.interpolate({inputRange:[0,.18,.7,1],outputRange:[1,1.08,.65,.18]})}]}]}>
 <Ionicons name="basket" size={size*.45} color="#0f6b4a"/>
 {uri&&!failed&&<Image source={{uri}} style={StyleSheet.absoluteFillObject} contentFit="contain" transition={0} cachePolicy="memory-disk" onLoad={()=>setReady(true)} onError={()=>{setFailed(true);setReady(true)}}/>}</Animated.View>;
}
export function CartFlightProvider({children}){
 const root=useRef(null),targets=useRef(new Map()),seq=useRef(0),pathRef=useRef(""),path=usePathname(),reduced=useRef(false);
 const [flights,setFlights]=useState([]);
 useEffect(()=>{pathRef.current=path},[path]);
 useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)reduced.current=v});const sub=AccessibilityInfo.addEventListener("reduceMotionChanged",v=>{reduced.current=v});return()=>{live=false;sub.remove()}},[]);
 const register=useCallback((kind,key,node)=>{if(node)targets.current.set(key,{kind,node});else targets.current.delete(key)},[]);
 const fly=useCallback(async({uri,source,fallback,pathname})=>{
  if(reduced.current||pathname!==pathRef.current)return false;
  const bounds=await measureCartView(root.current);if(!bounds||pathname!==pathRef.current)return false;
  const isDetail=pathname.startsWith("/product/"),tabRoute=["/","/index","/categories","/wishlist","/cart","/orders","/profile"].includes(pathname);
  const keys=isDetail?["detail","header"]:tabRoute?["tab","header"]:["screen","header"];
  let dest=null;
  for(const kind of keys){const matches=[...targets.current.values()].filter(t=>t.kind===kind).reverse();for(const {node} of matches){const rect=await measureCartView(node);if(visible(rect,bounds)){dest=center(rect);break}}if(dest)break}
  // The bottom center is the five-tab cart position, even if the native tab
  // briefly fails to measure during a navigation layout or store refresh.
  if(!dest&&(tabRoute||isDetail))dest={x:bounds.x+bounds.w/2,y:bounds.y+bounds.h-48};
  if(!dest||pathname!==pathRef.current)return false;
  const sourceRect=visible(source,bounds)?source:visible(fallback,bounds)?fallback:null;if(!sourceRect)return false;
  const origin=center(sourceRect),id=++seq.current;
  const local=p=>({x:Math.max(0,Math.min(bounds.w,p.x-bounds.x)),y:Math.max(0,Math.min(bounds.h,p.y-bounds.y))});
  setFlights(old=>[...old.slice(-3),{id,uri,start:local(origin),end:local(dest),size:Math.min(92,Math.max(54,Math.min(sourceRect.w,sourceRect.h))),path:pathname}]);return true;
 },[]);
 const done=useCallback(id=>setFlights(old=>old.filter(f=>f.id!==id)),[]);
 const value=useMemo(()=>({register,fly}),[register,fly]);
 return <FlightContext.Provider value={value}><View ref={root} collapsable={false} style={{flex:1}}>{children}<View collapsable={false} pointerEvents="none" style={s.overlay}>{flights.filter(f=>f.path===path).map(f=><FlyingFruit key={f.id} flight={f} onDone={done}/>)}</View></View></FlightContext.Provider>;
}
const s=StyleSheet.create({
 badge:{position:"absolute",right:-9,top:-6,minWidth:18,height:18,borderRadius:9,paddingHorizontal:3,backgroundColor:"#dc2626",borderWidth:1,borderColor:"white",alignItems:"center",justifyContent:"center"},
 badgeText:{color:"white",fontSize:10,fontWeight:"800",lineHeight:14,includeFontPadding:false,textAlign:"center"},
 cartLink:{width:43,height:43,borderRadius:22,backgroundColor:"white",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#dce7df"},
 overlay:{...StyleSheet.absoluteFillObject,zIndex:9999,elevation:9999},
 fruit:{position:"absolute",backgroundColor:"white",borderWidth:2,borderColor:"#9dc5a9",alignItems:"center",justifyContent:"center",overflow:"hidden",elevation:12}
});
