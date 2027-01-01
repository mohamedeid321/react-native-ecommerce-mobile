import React,{createContext,useCallback,useContext,useEffect,useMemo,useRef,useState} from "react";
import {AccessibilityInfo,Animated,Easing,StyleSheet,View,TouchableOpacity,Modal,Dimensions} from "react-native";
import {Image} from "expo-image";
import {Ionicons} from "@expo/vector-icons";
import {usePathname,useRouter} from "expo-router";
import useCartStore from "../../store/cartStore";
import Text from "../home/CairoText";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {flightGeometry,visibleCenter} from "../../utils/cartFlightGeometry";

const FlightContext=createContext(null);
export const measureCartView=node=>new Promise(resolve=>{
 if(!node?.measureInWindow){resolve(null);return}
 let settled=false;const done=value=>{if(!settled){settled=true;clearTimeout(timer);resolve(value)}};
 const timer=setTimeout(()=>done(null),250);
 try{node.measureInWindow((x,y,w,h)=>done(w>0&&h>0&&[x,y,w,h].every(Number.isFinite)?{x,y,w,h}:null))}catch{done(null)}
});

export function CartBadge({count}){
 const [pulse]=useState(()=>new Animated.Value(1)),landing=useContext(FlightContext)?.landing||0;
 const previous=useRef(landing);
 useEffect(()=>{if(landing===previous.current)return;previous.current=landing;const animation=Animated.sequence([Animated.timing(pulse,{toValue:1.5,duration:160,useNativeDriver:true}),Animated.spring(pulse,{toValue:1,friction:5,useNativeDriver:true})]);animation.start();return()=>{animation.stop();pulse.setValue(1)}},[landing,pulse]);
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
// A transparent native window is above the native-stack screens, unlike
// an elevated React view behind Android's screen compositor.
function FlightWindow({flight,onDone}){
 const [shown,setShown]=useState(false),[layout,setLayout]=useState(null),[imageReady,setImageReady]=useState(!flight.uri),[failed,setFailed]=useState(false);
 const [progress]=useState(()=>new Animated.Value(0));
 const overlayRef=useRef(null);
 const endFlight=useCallback(()=>onDone(flight.id),[onDone,flight.id]);
 const onLayout=useCallback(e=>{
  const {width,height}=e.nativeEvent.layout;
  measureCartView(overlayRef.current).then(measured=>setLayout(measured||{x:0,y:0,w:width,h:height}));
 },[]);
 useEffect(()=>{const timer=setTimeout(()=>setImageReady(true),300);return()=>clearTimeout(timer)},[]);
 useEffect(()=>{
  // The modal has been presented AND its coordinates are known before starting.
  if(!shown||!layout||!imageReady)return;
  const animation=Animated.sequence([Animated.delay(160),Animated.timing(progress,{toValue:1,duration:1450,easing:Easing.inOut(Easing.cubic),useNativeDriver:true})]);
  animation.start(({finished})=>{if(finished)endFlight()});
  return()=>animation.stop();
 },[shown,layout,imageReady,progress,endFlight]);
 useEffect(()=>{const timer=setTimeout(endFlight,3000);return()=>clearTimeout(timer)},[endFlight]);
 const {start,end,size,uri,photo}=flight,dx=end.x-start.x,dy=end.y-start.y;
 const x=start.x-(layout?.x||0),y=start.y-(layout?.y||0);
 return <Modal visible transparent animationType="none" presentationStyle="overFullScreen" hardwareAccelerated statusBarTranslucent navigationBarTranslucent onShow={()=>setShown(true)} onRequestClose={endFlight}>
 <View ref={overlayRef} collapsable={false} onLayout={onLayout} pointerEvents="none" style={s.overlay}>
 <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[s.fruit,{width:size,height:size,left:x-size/2,top:y-size/2,borderRadius:size/2,opacity:layout?progress.interpolate({inputRange:[0,.91,1],outputRange:[1,1,0]}):0,
 transform:[{translateX:progress.interpolate({inputRange:[0,.22,.65,1],outputRange:[0,dx*.18,dx*.76,dx]})},{translateY:progress.interpolate({inputRange:[0,.22,.65,1],outputRange:[0,dy*.14-32,dy*.62-24,dy]})},{scale:progress.interpolate({inputRange:[0,.16,.75,1],outputRange:[1,1.12,.62,.16]})}]}]}>
 <Ionicons name="basket" size={size*.46} color="#0f6b4a"/>
 {uri&&!failed&&<Image source={photo||{uri}} style={{position:"absolute",width:size-5,height:size-5,top:0,left:0,backgroundColor:"white",borderRadius:(size-5)/2}} contentFit="contain" transition={0} cachePolicy="memory-disk" onLoad={()=>setImageReady(true)} onError={()=>{setFailed(true);setImageReady(true)}}/>}
 </Animated.View></View></Modal>;
}
export function CartFlightProvider({children}){
 const root=useRef(null),targets=useRef(new Map()),seq=useRef(0),pathRef=useRef(""),path=usePathname(),reduced=useRef(false),insets=useSafeAreaInsets();
 const [flights,setFlights]=useState([]),[landing,setLanding]=useState(0);
 useEffect(()=>{pathRef.current=path},[path]);
 useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)reduced.current=v});const sub=AccessibilityInfo.addEventListener("reduceMotionChanged",v=>{reduced.current=v});return()=>{live=false;sub.remove()}},[]);
 const register=useCallback((kind,key,node)=>{if(node)targets.current.set(key,{kind,node});else targets.current.delete(key)},[]);
 const fly=useCallback(async({uri,source,fallback,touch,pathname})=>{
  if(reduced.current||pathname!==pathRef.current)return false;
  const window=Dimensions.get("window");
  const bounds=await measureCartView(root.current)||{x:0,y:0,w:window.width,h:window.height};
  if(pathname!==pathRef.current)return false;
  const isDetail=pathname.startsWith("/product/"),tabRoute=["/","/index","/categories","/wishlist","/cart","/orders","/profile"].includes(pathname);
  const keys=isDetail?["detail","header"]:tabRoute?["tab","header"]:["screen","header"];
  let target=null;
  for(const kind of keys){
   const matches=[...targets.current.values()].filter(t=>t.kind===kind).reverse();
   for(const {node} of matches){const rect=await measureCartView(node);if(visibleCenter(rect,bounds)){target=rect;break}}
   if(target)break;
  }
  if(pathname!==pathRef.current)return false;
  const defaultTarget=(tabRoute||isDetail)?{x:bounds.x+bounds.w/2,y:bounds.y+bounds.h-insets.bottom-38}:{x:bounds.x+32,y:bounds.y+bounds.h-insets.bottom-35};
  const geometry=flightGeometry({bounds,source,fallback,touch,target,defaultTarget});
  if(!geometry)return false;
  // Resolve the actual bitmap before mounting a second native window. 
  // The grid has already cached it; cap the wait for slow/offline images.
  let photo=null;
  if(uri&&typeof Image.loadAsync==="function"){
   let timer;
   try{photo=await Promise.race([Image.loadAsync({uri},{maxWidth:256,maxHeight:256}),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),1200)})])}catch{}finally{clearTimeout(timer)}
  }
  if(pathname!==pathRef.current)return false;
  const id=++seq.current;
  setFlights(old=>[...old.filter(f=>f.path===pathname).slice(-2),{id,uri,photo,...geometry,path:pathname}]);return true;
 },[insets.bottom]);
 const done=useCallback(id=>{setFlights(old=>old.filter(f=>f.id!==id));setLanding(n=>n+1)},[]);
 const value=useMemo(()=>({register,fly,landing}),[register,fly,landing]);
 const current=flights.find(f=>f.path===path);
 return <FlightContext.Provider value={value}><View ref={root} collapsable={false} style={{flex:1}}>{children}{current&&<FlightWindow key={current.id} flight={current} onDone={done}/>}</View></FlightContext.Provider>;
}
const s=StyleSheet.create({
 badge:{position:"absolute",right:-9,top:-6,minWidth:18,height:18,borderRadius:9,paddingHorizontal:3,backgroundColor:"#dc2626",borderWidth:1,borderColor:"white",alignItems:"center",justifyContent:"center"},
 badgeText:{color:"white",fontSize:10,fontWeight:"800",lineHeight:14,includeFontPadding:false,textAlign:"center"},
 cartLink:{width:43,height:43,borderRadius:22,backgroundColor:"white",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#dce7df"},
 overlay:{flex:1,backgroundColor:"transparent"},
 fruit:{position:"absolute",backgroundColor:"white",borderWidth:2.5,borderColor:"#0f6b4a",alignItems:"center",justifyContent:"center",overflow:"hidden",elevation:12}
});
