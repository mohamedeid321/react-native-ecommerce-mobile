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
 const timer=setTimeout(()=>done(null),120);
 try{node.measureInWindow((x,y,w,h)=>done(w>0&&h>0&&[x,y,w,h].every(Number.isFinite)?{x,y,w,h}:null))}catch{done(null)}
});
const center=r=>({x:r.x+r.w/2,y:r.y+r.h/2});
const visible=(r,b)=>r&&r.x+r.w> b.x&&r.x<b.x+b.w&&r.y+r.h>b.y&&r.y<b.y+b.h;
export function CartBadge({count}){
 return <Text style={s.badge} accessibilityLabel={count+" منتجات في السلة"}>{count}</Text>;
}
export function useCartTarget(kind){
 const context=useContext(FlightContext);
 const register=context?.register;
 return useCallback(node=>register?.(kind,node),[kind,register]);
}
export function CartLink({style,kind="screen"}){
 const router=useRouter(),count=useCartStore(s=>s.count),target=useCartTarget(kind);
 return <TouchableOpacity accessibilityLabel="السلة" style={[s.cartLink,style]} onPress={()=>router.navigate("/(tabs)/cart")}><View ref={target} collapsable={false}><Ionicons name="cart-outline" color="#0f6b4a" size={24}/><CartBadge count={count}/></View></TouchableOpacity>;
}
export function useCartFlight(){return useContext(FlightContext)}
function FlyingFruit({flight,onDone}){
 const [progress]=useState(()=>new Animated.Value(0));
 useEffect(()=>{const a=Animated.timing(progress,{toValue:1,duration:680,easing:Easing.inOut(Easing.cubic),useNativeDriver:true});a.start(({finished})=>{if(finished)onDone(flight.id)});return()=>a.stop()},[progress,flight.id,onDone]);
 const {start,end,size,uri}=flight;
 return <Animated.View pointerEvents="none" style={[s.fruit,{width:size,height:size,left:start.x-size/2,top:start.y-size/2,borderRadius:size/2,
 opacity:progress.interpolate({inputRange:[0,.8,1],outputRange:[1,1,.15]}),
 transform:[{translateX:progress.interpolate({inputRange:[0,1],outputRange:[0,end.x-start.x]})},{translateY:progress.interpolate({inputRange:[0,.26,1],outputRange:[0,(end.y-start.y)*.26-34,end.y-start.y]})},{scale:progress.interpolate({inputRange:[0,.3,1],outputRange:[1,.84,.18]})}]}]}>
 {uri?<Image source={{uri}} style={{width:"100%",height:"100%"}} contentFit="contain" transition={0}/>:<Ionicons name="basket" size={size*.5} color="#0f6b4a"/>}</Animated.View>;
}
export function CartFlightProvider({children}){
 const root=useRef(null),targets=useRef({}),seq=useRef(0),pathRef=useRef(""),path=usePathname(),reduced=useRef(false);
 const [flights,setFlights]=useState([]);
 useEffect(()=>{pathRef.current=path},[path]);
 useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)reduced.current=v});const sub=AccessibilityInfo.addEventListener("reduceMotionChanged",v=>{reduced.current=v});return()=>{live=false;sub.remove()}},[]);
 const register=useCallback((kind,node)=>{if(node)targets.current[kind]=node;else delete targets.current[kind]},[]);
 const fly=useCallback(async({uri,source,fallback,pathname})=>{
  if(reduced.current||pathname!==pathRef.current)return;
  const bounds=await measureCartView(root.current);if(!bounds||pathname!==pathRef.current)return;
  const tabRoute=["/","/index","/categories","/wishlist","/cart","/orders","/profile"].includes(pathname);
  const keys=tabRoute?["tab","header"]:["screen","header"];
  let dest=null;
  for(const key of keys){const rect=await measureCartView(targets.current[key]);if(visible(rect,bounds)){dest=center(rect);break}}
  if(!dest||pathname!==pathRef.current)return;
  const sourceRect=visible(source,bounds)?source:visible(fallback,bounds)?fallback:null;
  if(!sourceRect)return;
  const origin=center(sourceRect),id=++seq.current;
  const local=p=>({x:Math.max(0,Math.min(bounds.w,p.x-bounds.x)),y:Math.max(0,Math.min(bounds.h,p.y-bounds.y))});
  setFlights(old=>[...old.slice(-4),{id,uri,start:local(origin),end:local(dest),size:Math.min(78,Math.max(42,Math.min(sourceRect.w,sourceRect.h))),path:pathname}]);
 },[]);
 const done=useCallback(id=>setFlights(old=>old.filter(f=>f.id!==id)),[]);
 const value=useMemo(()=>({register,fly}),[register,fly]);
 return <FlightContext.Provider value={value}><View ref={root} collapsable={false} style={{flex:1}}>{children}<View pointerEvents="none" style={s.overlay}>{flights.filter(f=>f.path===path).map(f=><FlyingFruit key={f.id} flight={f} onDone={done}/>)}</View></View></FlightContext.Provider>;
}
const s=StyleSheet.create({
 badge:{position:"absolute",right:-9,top:-6,minWidth:17,height:17,borderRadius:9,paddingHorizontal:3,backgroundColor:"#dc2626",color:"white",fontSize:10,fontWeight:"800",lineHeight:16,includeFontPadding:false,textAlign:"center",borderWidth:1,borderColor:"white"},
 cartLink:{width:43,height:43,borderRadius:22,backgroundColor:"white",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#dce7df"},
 overlay:{...StyleSheet.absoluteFillObject,zIndex:999,elevation:999},
 fruit:{position:"absolute",backgroundColor:"white",borderWidth:1,borderColor:"#d4e7d9",alignItems:"center",justifyContent:"center",overflow:"hidden",elevation:5}
});
