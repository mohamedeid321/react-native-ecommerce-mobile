import React,{useEffect,useState,useRef,useCallback} from "react";
import {View,TouchableOpacity,StyleSheet,ScrollView,Pressable,AccessibilityInfo,Animated,Easing,useWindowDimensions,Linking} from "react-native";
import {Image} from "expo-image";
import {useRouter} from "expo-router";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {Ionicons} from "@expo/vector-icons";
import {LinearGradient} from "expo-linear-gradient";
import {SvgXml} from "react-native-svg";
import {useSettings} from "../../store/settingsStore";
import SideMenu from "./SideMenu";
import useCartStore from "../../store/cartStore";
import {footerGroups} from "../../constants/storeInfo";
import Text from "./CairoText";
import {whiteLogo} from "./whiteLogo";
const green="#0F6B4A",dark="#193b2a",yellow="#ffd83d",muted="#53635a";
const logo=require("../../assets/website/logo.webp");
const promoPhoto=require("../../assets/website/promo-fruits-hd.webp");
const slides=[
 [require("../../assets/website/hero-crate-hd.webp"),"من ","المزرعة"," لباب بيتك","فاكهة طازجة، متنقية بالحبة،","بأفضل سعر ممكن","right",{left:"22%",top:"50%"}],
 [require("../../assets/website/hero-selection-hd.webp"),"فاكهة ","متنقية"," بالحبة","بنختار كل ثمرة بعناية،","عشان الجودة توصل لبيتك","left","right center"],
 [require("../../assets/website/hero-prices-wide.webp"),"أسعار ","لقطة"," كل يوم","اختر الفاكهة المفضلة،","بأسعار تنافسية","center","center"],
 [require("../../assets/website/hero-family-wide.webp"),"وقتك ","ليك"," والفاكهة علينا","اطلب وأنت مرتاح،","من غير مشاوير السوق","right",{left:"24%",top:"50%"}],
 [require("../../assets/website/hero-delivery-wide.webp"),"توصيل ","لحد"," باب بيتك","بنجهز طلبك بعناية،","ونوصله طازج في الوقت المحدد","left",{left:"78%",top:"50%"}],
];
const categorySlide=[require("../../assets/website/fruit-category-mobile.webp"),"قسم الفاكهة","","","فاكهة طازجة، متنقية بالحبة،","وبأفضل سعر ممكن","right","left center"];
const benefits=[["leaf-outline","طازج ومضمون","من أفضل المزارع"],["shield-checkmark-outline","متنقي بعناية","جودة في كل حبة"],["car-outline","توصيل سريع","لحد باب بيتك"],["pricetag-outline","أسعار لقطة","توفير حقيقي"],["headset-outline","دعم متواصل","خدمة عملاء جاهزة"]];
const why=[["wallet-outline","أسعار تنافسية","توفير حقيقي كل يوم"],["leaf-outline","من المزرعة مباشرة","طازجة وطبيعية"],["ribbon-outline","جودة عالية","فاكهة متنقية بعناية"],["car-outline","توصيل لباب بيتك","سريع وآمن"]];
const fruits=[
 ["تفاح",require("../../assets/website/apple.webp")],
 ["جوافة",require("../../assets/website/guava.webp")],
 ["عنب",require("../../assets/website/grapes.webp")],
 ["مانجو",require("../../assets/website/mango.webp")],
 ["استفندي",require("../../assets/website/mandarin.webp")],
 ["كاكا",require("../../assets/website/persimmon.webp")],
];
const journey=[
 [require("../../assets/website/journey-order-branded.webp"),"اختر منتجاتك","بأسعار الجملة"],
 [require("../../assets/website/journey-pack-hd.webp"),"بنجهز طلبك","بأعلى معايير الجودة"],
 [require("../../assets/website/journey-delivery-hd.webp"),"توصلك لباب بيتك","في الوقت المحدد"],
];
const wrap=i=>(i+slides.length)%slides.length;
const info=(router,path,title)=>router.push({pathname:"/store-info",params:{path,title}});
function YellowButton({label,onPress,icon="arrow-back-outline",small=false}){
 return <TouchableOpacity accessibilityRole="button" onPress={onPress} style={[s.yellow,small&&{paddingHorizontal:11,minHeight:31}]}><Ionicons name={icon} size={16} color="#103821"/><Text style={s.yellowText}>{label}</Text></TouchableOpacity>;
}
export function Header({full=false}){
 const router=useRouter(),insets=useSafeAreaInsets(),[open,setOpen]=useState(false),settings=useSettings(s=>s.settings),count=useCartStore(s=>s.count);
 const free=settings?.firstOrderFree!==false;
 return <View style={[s.headerOuter,{paddingTop:full?insets.top:0}]}>
 <View style={s.strip}><Ionicons name="car-outline" color={free?"#d0ff00":"white"} size={21}/><Text style={[s.stripText,{color:free?"#d0ff00":"white"}]}>{free?"توصيل مجاني لأول طلب":"توصيل لحد باب بيتك"}</Text></View>
 <View style={s.header}><TouchableOpacity accessibilityLabel="قائمة المتجر" onPress={()=>setOpen(true)} style={s.menu}><Ionicons name="menu-outline" color="#244f37" size={28}/></TouchableOpacity>
 <TouchableOpacity accessibilityLabel="لقطة - الرئيسية" onPress={()=>router.navigate("/(tabs)")} style={s.brand}><Image source={logo} style={{width:74,height:56}} contentFit="contain"/></TouchableOpacity>
 <View style={s.actions}><TouchableOpacity accessibilityLabel="السلة" onPress={()=>router.navigate("/(tabs)/cart")} style={s.action}><Ionicons name="cart-outline" size={22} color={green}/><Text style={s.count}>{count}</Text><Text style={s.actionText}>السلة</Text></TouchableOpacity><TouchableOpacity accessibilityLabel="المفضلة" onPress={()=>router.push("/(tabs)/wishlist")} style={s.action}><Ionicons name="heart-outline" size={22} color={green}/><Text style={s.actionText}>المفضلة</Text></TouchableOpacity></View></View>
 <TouchableOpacity accessibilityLabel="ابحثي عن منتج" onPress={()=>router.push("/search-products")} style={s.search}><Ionicons name="search-outline" size={21} color="#53635a"/><Text style={s.searchText}>ابحثي عن منتجك هنا ...</Text></TouchableOpacity>
 <SideMenu visible={open} onClose={()=>setOpen(false)}/></View>;
}
function Slide({data,category,width,active,onOrder}){
 const [photo,before,highlight,after,line,sub,align,position]=data;
 const centered=align==="center";
 const colors=centered?["transparent","rgba(6,61,38,.88)","rgba(6,61,38,.88)","transparent"]:["rgba(6,61,38,.94)","rgba(6,61,38,.77)","rgba(6,61,38,.07)","transparent"];
 return <View style={s.slide} pointerEvents={active?"auto":"none"} accessibilityElementsHidden={!active} importantForAccessibility={active?"auto":"no-hide-descendants"}>
 <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={position}/>
 <LinearGradient colors={colors} locations={centered?[0,.31,.69,1]:[0,.32,.60,.8]} start={{x:align==="right"?1:0,y:.5}} end={{x:align==="right"?0:1,y:.5}} style={StyleSheet.absoluteFill}/>
 <View style={[s.heroCopy,{width:centered?"76%":"51%",alignSelf:centered?"center":align==="right"?"flex-end":"flex-start",paddingRight:align==="right"?width*.08:width*.02,paddingLeft:align==="left"?width*.08:width*.02}]}>
 {!category&&<SvgXml xml={whiteLogo} width={53} height={41}/>}
 <Text style={[s.heroTitle,{fontSize:Math.max(18,Math.min(29,width*.048))}]}>{before}{!!highlight&&<Text style={{color:"#ffd742",fontWeight:"800"}}>{highlight}</Text>}{after}</Text>
 <Text style={[s.heroSub,{fontSize:Math.max(10,Math.min(15,width*.028))}]}>{line}{"\n"}{sub}</Text>
 {!category&&<YellowButton label="اطلب دلوقتي" icon="cart-outline" onPress={onOrder} small/>}
 </View></View>;
}
export function Hero({category=false}){
 const router=useRouter(),{width:screen}=useWindowDimensions(),width=screen-26;
 const [state,setState]=useState({index:0,previous:null,direction:1}),[playing,setPlaying]=useState(true),[reduce,setReduce]=useState(false),[dragging,setDragging]=useState(false);
 const [motion]=useState(()=>new Animated.Value(1));
 const locked=useRef(false),active=useRef(0),touch=useRef(null);
 const move=useCallback((delta,target)=>{
  if(locked.current)return;
  const old=active.current,next=target===undefined?wrap(old+delta):target;
  if(old===next)return;
  const direction=target===undefined?(delta>0?1:-1):(wrap(next-old)<=slides.length/2?1:-1);
  locked.current=!reduce;active.current=next;
  motion.setValue(reduce?1:0);
  setState({index:next,previous:reduce?null:old,direction});
 },[reduce,motion]);
 useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live){setReduce(v);if(v)setPlaying(false)}});const sub=AccessibilityInfo.addEventListener("reduceMotionChanged",v=>{setReduce(v);if(v)setPlaying(false)});return()=>{live=false;sub.remove()}},[]);
 useEffect(()=>{if(state.previous===null)return;const a=Animated.timing(motion,{toValue:1,duration:680,easing:Easing.bezier(.22,.61,.36,1),useNativeDriver:true});a.start(({finished})=>{locked.current=false;if(finished)setState(old=>({...old,previous:null}))});return()=>a.stop()},[state.index,state.previous,motion]);
 useEffect(()=>{if(category||!playing||dragging)return;const timer=setTimeout(()=>move(1),3000);return()=>clearTimeout(timer)},[category,playing,dragging,state.index,move]);
 const onTouchStart=e=>{if(category)return;const {pageX,pageY}=e.nativeEvent;touch.current={x:pageX,y:pageY};setDragging(true)};
 const onTouchEnd=e=>{const start=touch.current;touch.current=null;setDragging(false);if(!start)return;const {pageX,pageY}=e.nativeEvent;const dx=pageX-start.x,dy=pageY-start.y;if(Math.abs(dx)>=Math.min(64,width*.14)&&Math.abs(dx)>Math.abs(dy)*1.2)move(dx<0?1:-1)};
 const onTouchCancel=()=>{touch.current=null;setDragging(false)};
 const delta=width*.06,dir=state.direction;
 const order=()=>router.navigate("/(tabs)/categories");
 return <View><View style={[s.hero,{height:Math.max(205,Math.min(290,screen*.54))}]} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={onTouchCancel}>
 {category?<Slide data={categorySlide} category width={width} active/>:<>
 {state.previous!==null&&<Animated.View style={[StyleSheet.absoluteFill,{opacity:motion.interpolate({inputRange:[0,1],outputRange:[1,0]}),transform:[{translateX:motion.interpolate({inputRange:[0,1],outputRange:[0,-dir*delta]})}]}]}><Slide data={slides[state.previous]} width={width} active={false}/></Animated.View>}
 <Animated.View style={[StyleSheet.absoluteFill,{opacity:motion,transform:[{translateX:motion.interpolate({inputRange:[0,1],outputRange:[dir*delta,0]})}]}]}><Slide data={slides[state.index]} width={width} active onOrder={order}/></Animated.View>
 <TouchableOpacity accessibilityLabel="البانر السابق" onPress={()=>move(-1)} style={[s.arrow,{right:3}]}><Ionicons name="chevron-forward" size={17} color="#12472f"/></TouchableOpacity>
 <TouchableOpacity accessibilityLabel="البانر التالي" onPress={()=>move(1)} style={[s.arrow,{left:3}]}><Ionicons name="chevron-back" size={17} color="#12472f"/></TouchableOpacity></>}</View>
 {!category&&<View style={s.dots}>{slides.map((_,i)=><Pressable key={i} accessibilityLabel={"البانر "+(i+1)} accessibilityState={{selected:i===state.index}} hitSlop={7} onPress={()=>move(0,i)} style={[s.dot,i===state.index&&{width:19,backgroundColor:"#16743a"}]}/>)}<TouchableOpacity style={s.pause} onPress={()=>setPlaying(v=>!v)} accessibilityLabel={playing?"إيقاف حركة البانر":"تشغيل حركة البانر"}><Ionicons name={playing?"pause":"play"} size={13} color="#1b5a34"/></TouchableOpacity></View>}</View>;
}
export function Benefits(){return <LinearGradient colors={["#ecf3e9","#f1f6ee"]} style={s.benefits}>{benefits.slice(0,4).map(([icon,title],i)=><View key={title} style={[s.benefit,i!==3&&{borderLeftWidth:1,borderColor:"#c7d9c8"}]}><Ionicons name={icon} size={26} color={green}/><Text numberOfLines={1} style={s.benefitText}>{title}</Text></View>)}</LinearGradient>}
export function SectionTitle({title,label,action,icon="leaf-outline"}){return <View style={s.sectionHead}><View style={s.inline}><Ionicons name={icon} size={21} color={icon==="flash"?"#dcaf12":"#37742b"}/><Text style={s.title}>{title}</Text></View>{label&&<TouchableOpacity style={s.inline} onPress={action}><Text style={s.link}>{label}</Text><Ionicons name="arrow-back-outline" size={15} color="#125e34"/></TouchableOpacity>}</View>}
export function FruitTiles(){const router=useRouter();return <View style={s.section}><SectionTitle title="تسوق حسب القسم" label="عرض الأقسام" action={()=>router.navigate("/(tabs)/categories")}/><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{flexDirection:"row-reverse",gap:8,paddingBottom:5}}>
 <TouchableOpacity style={[s.tile,{backgroundColor:"#e1ecd9"}]} onPress={()=>router.navigate("/(tabs)/categories")}><Ionicons name="basket-outline" size={31} color="#08562e"/><Text style={s.tileTitle}>فاكهة</Text><Text style={s.tileSmall}>كل أنواع الفاكهة</Text></TouchableOpacity>
 {fruits.map(([name,photo])=><TouchableOpacity key={name} style={s.tile} onPress={()=>router.push({pathname:"/catalog",params:{q:name}})}><Image source={photo} style={{width:82,height:58}} contentFit="contain"/><Text style={s.tileTitle}>{name}</Text></TouchableOpacity>)}</ScrollView></View>}
export function Promo({products=[]}){const router=useRouter();const max=Math.max(0,...products.map(p=>Number(p.discount)||0));return <LinearGradient colors={["#075e31","#146a38","#06422a"]} style={s.promo}>
 <Image source={promoPhoto} style={s.promoImage} contentFit="cover"/><LinearGradient colors={["transparent","#146a38","#06422a"]} start={{x:0,y:.5}} end={{x:1,y:.5}} style={StyleSheet.absoluteFill}/>
 <View style={s.promoCopy}><Text style={s.promoTitle}><Text style={{fontWeight:"800",color:yellow}}>عروض</Text> لقطة</Text><Text style={s.promoSub}>اختر الفاكهة المفضلة{"\n"}بخصومات مميزة لفترة محدودة</Text><YellowButton label="تسوق العروض" onPress={()=>router.push({pathname:"/catalog",params:{offers:"1"}})} small/></View>
 {max>0&&<View style={s.seal}><Text style={s.sealLabel}>خصم يصل إلى</Text><Text style={s.sealValue}>{Number(max.toFixed(2))}%</Text></View>}</LinearGradient>}
function CenterTitle({title,leaf=false}){return <View style={s.centerTitle}>{leaf?<Ionicons name="leaf-outline" color={green} size={23}/>:<View style={s.titleLine}/>}<Text style={s.title}>{title}</Text>{leaf?<Ionicons name="leaf-outline" color={green} size={23}/>:<View style={s.titleLine}/>}</View>}
function Newsletter(){return <LinearGradient colors={["#0c6539","#054b2e"]} style={s.newsletter}>
 <Image source={promoPhoto} style={[s.promoImage,{opacity:.45}]} contentFit="cover"/><LinearGradient colors={["transparent","#054b2e"]} start={{x:0,y:.5}} end={{x:1,y:.5}} style={StyleSheet.absoluteFill}/>
 <Text style={s.newsTitle}>خليك أول من يعرف العروض الجديدة!</Text><Text style={s.newsCopy}>اشترك في نشرتنا البريدية لتصلك أقوى العروض والتخفيضات.</Text>
 <View style={s.newsRow}><View style={s.newsInput}><Ionicons name="mail-outline" color={green} size={18}/><Text style={{color:muted,fontSize:12}}>أدخل بريدك الإلكتروني</Text></View><View style={[s.yellow,{opacity:.85}]}><Text style={s.yellowText}>اشترك الآن</Text></View></View><Text style={s.newsSmall}>الاشتراك متاح بعد الإطلاق</Text>
 </LinearGradient>}
export function HomeFooter(){return <View style={s.section}><CenterTitle title="ليه تختار لقطة؟" leaf/><LinearGradient colors={["#ecf3e9","#f1f6ee"]} style={s.why}>{why.map(([icon,title,sub],i)=><View key={title} style={[s.whyItem,i%2===0&&{borderLeftWidth:1,borderColor:"#c7d9c8"}]}><Ionicons name={icon} size={32} color={green}/><View style={{flex:1}}><Text style={s.whyTitle}>{title}</Text><Text style={s.caption}>{sub}</Text></View></View>)}</LinearGradient>
 <View style={s.section}><CenterTitle title="رحلة طلبك مع لقطة"/>{journey.map(([photo,title,sub],i)=><View key={title} style={s.journey}><View style={s.journeyCopy}><View style={s.step}><Text style={{color:"white",fontWeight:"800",fontSize:13}}>{i+1}</Text></View><Text style={s.journeyTitle}>{title}</Text><Text style={s.caption}>{sub}</Text></View><Image source={photo} style={{width:"41%",height:120}} contentFit="cover"/></View>)}</View><Newsletter/><Footer/></View>}
export function Footer(){const router=useRouter();return <LinearGradient colors={["#115c31","#053b25"]} style={s.footer}>
 <View style={s.footerGrid}><View style={s.footerColumn}><Text style={s.footerTitle}>معلومات التواصل</Text><View style={s.inline}><Ionicons name="location-outline" size={15} color="#e2eee4"/><Text style={s.footerLink}>مدينة 15 مايو، القاهرة</Text></View><TouchableOpacity style={s.inline} onPress={()=>info(router,"/contact","تواصل معنا")}><Ionicons name="logo-whatsapp" size={16} color="#e2eee4"/><Text style={s.footerLink}>تواصل معنا</Text></TouchableOpacity></View>
 {footerGroups.map(([title,links])=><View key={title} style={s.footerColumn}><Text style={s.footerTitle}>{title}</Text>{links.map(([path,label])=><TouchableOpacity key={path} onPress={()=>info(router,path,label)}><Text style={s.footerLink}>{label}</Text></TouchableOpacity>)}</View>)}
 <View style={s.footerColumn}><Text style={s.footerTitle}>تسوق معنا</Text>{[["جميع المنتجات","/(tabs)/categories"],["الفاكهة","/(tabs)/categories"],["العروض والخصومات","/catalog?offers=1"],["تتبع طلبك","/(tabs)/orders"]].map(([label,path])=><TouchableOpacity key={label} onPress={()=>router.navigate(path)}><Text style={s.footerLink}>{label}</Text></TouchableOpacity>)}</View></View>
 <View style={s.footerBrand}><SvgXml xml={whiteLogo} width={100} height={77}/><Text style={s.footerTag}>طازج، سريع، وبسعر لقطة</Text><Text style={s.footerDesc}>فاكهة وخضار متنقية بعناية، وتوصيل لحد باب بيتك</Text><View style={s.social}>{[["logo-facebook","https://www.facebook.com/profile.php?id=61596476945722","فيسبوك"],["logo-instagram","https://www.instagram.com/la2ttaa/","إنستجرام"],["logo-whatsapp","https://wa.me/201029982892","واتساب"]].map(([icon,url,label])=><TouchableOpacity key={label} accessibilityLabel={label} onPress={()=>Linking.openURL(url).catch(()=>{})}><Ionicons name={icon} color="#eaf4e7" size={21}/></TouchableOpacity>)}</View></View><Text style={s.copyright}>© {new Date().getFullYear()} لقطة — جميع الحقوق محفوظة</Text>
 </LinearGradient>}
const s=StyleSheet.create({
 headerOuter:{backgroundColor:"white",marginHorizontal:-13,marginBottom:12},strip:{backgroundColor:"#411417",minHeight:44,paddingHorizontal:12,flexDirection:"row-reverse",alignItems:"center",justifyContent:"center",gap:7,paddingVertical:7},stripText:{fontSize:17,fontWeight:"800",textAlign:"center"},header:{flexDirection:"row-reverse",height:65,alignItems:"center",justifyContent:"space-between",marginHorizontal:13},menu:{width:"32%",alignItems:"flex-end"},brand:{position:"absolute",left:"50%",marginLeft:-37},actions:{width:"32%",flexDirection:"row-reverse",alignItems:"center",justifyContent:"flex-end",gap:12},action:{alignItems:"center",position:"relative"},actionText:{color:"#53635a",fontSize:10},count:{position:"absolute",left:-9,top:-5,backgroundColor:green,color:"white",borderRadius:12,minWidth:16,textAlign:"center",fontSize:10,fontWeight:"700"},search:{marginHorizontal:13,marginBottom:10,borderWidth:1,borderColor:"#dce7df",borderRadius:999,paddingHorizontal:13,minHeight:41,flexDirection:"row-reverse",alignItems:"center",gap:8},searchText:{color:muted,fontSize:14,textAlign:"right"},
 hero:{backgroundColor:"#074325",borderRadius:16,overflow:"hidden",position:"relative"},slide:{...StyleSheet.absoluteFillObject,justifyContent:"center"},heroCopy:{justifyContent:"center",alignItems:"center",gap:1},heroTitle:{fontWeight:"800",color:"white",textAlign:"center",lineHeight:27,textShadowColor:"#02281185",textShadowRadius:6,textShadowOffset:{width:0,height:2}},heroSub:{fontWeight:"600",color:"white",textAlign:"center",lineHeight:19,marginBottom:6},yellow:{flexDirection:"row-reverse",backgroundColor:"#ffdb41",alignItems:"center",justifyContent:"center",borderRadius:999,minHeight:34,paddingHorizontal:12,gap:5},yellowText:{color:"#103821",fontSize:12,fontWeight:"800"},arrow:{position:"absolute",top:"50%",marginTop:-13,width:26,height:26,borderRadius:13,alignItems:"center",justifyContent:"center",backgroundColor:"#f2f7e9e0"},dots:{height:32,flexDirection:"row",justifyContent:"center",alignItems:"center",gap:7},dot:{width:8,height:8,borderRadius:99,backgroundColor:"#9aa69a"},pause:{width:23,height:23,borderRadius:12,alignItems:"center",justifyContent:"center",backgroundColor:"#e8efe5"},
 benefits:{flexDirection:"row-reverse",borderRadius:14,borderWidth:1,borderColor:"#e0ebdf",minHeight:70,alignItems:"center"},benefit:{flex:1,alignItems:"center",gap:3,paddingVertical:5},benefitText:{fontSize:10.7,fontWeight:"800",color:"#172e23"},section:{marginTop:20},sectionHead:{flexDirection:"row-reverse",justifyContent:"space-between",alignItems:"center",marginBottom:12},inline:{flexDirection:"row-reverse",alignItems:"center",gap:5},title:{fontSize:18,fontWeight:"800",color:dark,textAlign:"right"},link:{fontSize:12,color:"#125e34",fontWeight:"700"},tile:{width:91,height:103,backgroundColor:"#eaf0e7",borderRadius:13,alignItems:"center",justifyContent:"center",padding:6,gap:3},tileTitle:{fontWeight:"700",color:"#22382a",fontSize:13},tileSmall:{fontWeight:"600",color:"#08562e",fontSize:10},
 promo:{marginTop:20,minHeight:145,borderRadius:14,overflow:"hidden",padding:13,alignItems:"flex-end",justifyContent:"center"},promoImage:{position:"absolute",left:0,top:0,bottom:0,width:"55%",height:"100%"},promoCopy:{maxWidth:"65%",alignItems:"flex-end",gap:4},promoTitle:{color:"white",fontSize:23,fontWeight:"800"},promoSub:{fontSize:12,fontWeight:"700",color:"white",textAlign:"right",lineHeight:19},seal:{position:"absolute",left:9,top:10,backgroundColor:"#cd2925",borderColor:"#fb7968",borderWidth:2,borderRadius:12,transform:[{rotate:"-7deg"}],alignItems:"center",padding:5},sealLabel:{fontWeight:"800",color:"white",fontSize:10},sealValue:{color:"white",fontWeight:"800",fontSize:21,lineHeight:27},
 centerTitle:{flexDirection:"row-reverse",gap:8,alignItems:"center",justifyContent:"center",marginBottom:11},titleLine:{flex:1,height:1,backgroundColor:"#c7d9c8"},why:{borderRadius:14,borderWidth:1,borderColor:"#e0ebdf",flexDirection:"row-reverse",flexWrap:"wrap",paddingVertical:3},whyItem:{width:"50%",flexDirection:"row-reverse",alignItems:"center",padding:9,gap:7},whyTitle:{fontSize:13,fontWeight:"800",color:"#172e23",textAlign:"right"},caption:{fontSize:11,color:"#516458",textAlign:"center"},journey:{flexDirection:"row-reverse",height:120,borderRadius:14,overflow:"hidden",backgroundColor:"#eaf1e5",borderWidth:1,borderColor:"#e0ebdf",marginBottom:10},journeyCopy:{flex:1,justifyContent:"center",alignItems:"center",padding:7,gap:2},step:{borderRadius:13,width:25,height:25,backgroundColor:green,alignItems:"center",justifyContent:"center"},journeyTitle:{fontSize:16,color:dark,fontWeight:"800"},newsletter:{borderRadius:18,overflow:"hidden",minHeight:160,padding:15,alignItems:"flex-end",gap:7,marginTop:10},newsTitle:{color:"white",fontSize:18,fontWeight:"800",textAlign:"right"},newsCopy:{fontSize:12,color:"white",textAlign:"right"},newsRow:{flexDirection:"row-reverse",alignItems:"center",gap:7},newsInput:{flexDirection:"row-reverse",alignItems:"center",backgroundColor:"#fff",borderRadius:999,paddingVertical:8,paddingHorizontal:12,gap:5},newsSmall:{color:"#e7f2e4",fontSize:11},
 footer:{marginHorizontal:-13,marginTop:20,padding:13,paddingTop:28,paddingBottom:16},footerGrid:{flexDirection:"row-reverse",flexWrap:"wrap",justifyContent:"space-between",rowGap:19},footerColumn:{width:"47%",alignItems:"flex-end",gap:5},footerTitle:{fontSize:15,fontWeight:"800",color:"white",textAlign:"right"},footerLink:{fontSize:12,lineHeight:20,color:"#e2eee4",textAlign:"right"},footerBrand:{alignItems:"center",marginTop:24,gap:5},footerTag:{color:"#ffdc4f",fontWeight:"800",fontSize:13},footerDesc:{fontSize:12,color:"#e2eee4",textAlign:"center"},social:{flexDirection:"row",gap:15,marginTop:8},copyright:{color:"#e2eee4",textAlign:"center",fontSize:11,marginTop:15}
});
