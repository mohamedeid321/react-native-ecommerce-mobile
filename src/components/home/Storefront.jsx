import React,{useEffect,useState,useRef} from "react";
import {View,Text,TouchableOpacity,StyleSheet,ScrollView,Image,ImageBackground,Pressable,AccessibilityInfo} from "react-native";
import {useRouter} from "expo-router";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {Ionicons} from "@expo/vector-icons";
import {LinearGradient} from "expo-linear-gradient";
import {useSettings} from "../../store/settingsStore";
import {useAuthStore} from "../../store/authStore";
import SideMenu from "./SideMenu";
import useCartStore from "../../store/cartStore";
import {imageUrl} from "../../utils/catalog";
const green="#0F6B4A",dark="#083F31",yellow="#FFD84D";
const logo=require("../../assets/website/logo.webp");
const slides=[
 [require("../../assets/website/hero-crate-hd.webp"),"من المزرعة لباب بيتك","فاكهة طازجة، متنقية بالحبة، بأفضل سعر ممكن"],
 [require("../../assets/website/hero-selection-hd.webp"),"فاكهة متنقية بالحبة","بنختار كل ثمرة بعناية عشان الجودة توصل لبيتك"],
 [require("../../assets/website/hero-prices-wide.webp"),"أسعار لقطة كل يوم","اختر الفاكهة المفضلة بأسعار تنافسية"],
 [require("../../assets/website/hero-family-wide.webp"),"وقتك ليك والفاكهة علينا","اطلب وأنت مرتاح من غير مشاوير السوق"],
 [require("../../assets/website/hero-delivery-wide.webp"),"توصيل لحد باب بيتك","بنجهز طلبك بعناية ونوصله في الوقت المحدد"],
];
const benefits=[["leaf-outline","طازج ومضمون","من أفضل المزارع"],["shield-checkmark-outline","متنقي بعناية","جودة في كل حبة"],["car-outline","توصيل سريع","لحد باب بيتك"],["pricetag-outline","أسعار لقطة","توفير حقيقي"],["headset-outline","دعم متواصل","خدمة عملاء جاهزة"]];
const journey=[
 [require("../../assets/website/journey-order-branded.webp"),"اختر منتجاتك","بأسعار الجملة"],
 [require("../../assets/website/journey-pack-hd.webp"),"بنجهز طلبك","بأعلى معايير الجودة"],
 [require("../../assets/website/journey-delivery-hd.webp"),"توصلك لباب بيتك","في الوقت المحدد"],
];
export function Header({full=false}){
 const router=useRouter(),insets=useSafeAreaInsets(),[open,setOpen]=useState(false),settings=useSettings(s=>s.settings);
 const user=useAuthStore(s=>s.user),count=useCartStore(s=>s.count);
 return <View style={{backgroundColor:"white",marginBottom:12,paddingTop:full?insets.top:0}}>
  <View style={s.strip}><Ionicons name="car-outline" color={yellow} size={18}/><Text style={s.stripText}>{settings?.firstOrderFree===true?"توصيل مجاني لأول طلب":"توصيل لحد باب بيتك"}</Text></View>
  <View style={s.header}>
   <TouchableOpacity accessibilityLabel="القائمة" onPress={()=>setOpen(true)}><Ionicons name="menu-outline" color={green} size={29}/></TouchableOpacity>
   <TouchableOpacity onPress={()=>router.navigate("/(tabs)") }><Image source={logo} style={{width:80,height:58,resizeMode:"contain"}}/></TouchableOpacity>
   <View style={s.row}>
    <TouchableOpacity accessibilityLabel="المفضلة" onPress={()=>router.push("/(tabs)/wishlist")}><Ionicons name="heart-outline" color={green} size={24}/></TouchableOpacity>
    <TouchableOpacity accessibilityLabel={"السلة "+count} onPress={()=>router.navigate("/(tabs)/cart")}><Ionicons name="cart-outline" color={green} size={25}/>{count>0&&<Text style={s.count}>{count}</Text>}</TouchableOpacity>
    <TouchableOpacity accessibilityLabel={user?"حسابي":"تسجيل الدخول"} onPress={()=>router.navigate(user?"/(tabs)/profile":"/(auth)")}><Ionicons name="person-circle-outline" color={green} size={26}/></TouchableOpacity>
   </View>
  </View>
  <TouchableOpacity onPress={()=>router.push("/search-products")} style={s.search}><Ionicons name="search-outline" size={21} color={green}/><Text style={s.muted}>ابحث عن منتجك هنا ...</Text></TouchableOpacity>
  <SideMenu visible={open} onClose={()=>setOpen(false)}/>
 </View>
}
export function Hero({category=false}){
 const router=useRouter(),[index,setIndex]=useState(0),[playing,setPlaying]=useState(true);const swipe=useRef(null);
 useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live&&v)setPlaying(false)});return()=>{live=false}},[]);
 useEffect(()=>{if(category||!playing)return;const t=setInterval(()=>setIndex(i=>(i+1)%slides.length),4500);return()=>clearInterval(t)},[category,playing]);
 const [photo,title,sub]=category?[require("../../assets/website/fruit-category-mobile.webp"),"قسم الفاكهة","فاكهة طازجة، متنوعة، بأفضل سعر ممكن"]:slides[index];
 return <View><ImageBackground source={photo} style={[s.hero,category&&{height:180}]} imageStyle={{borderRadius:20}} resizeMode="cover">
 <LinearGradient colors={["rgba(0,28,18,.08)","rgba(0,45,25,.9)"]} start={{x:0,y:.5}} end={{x:1,y:.5}} style={s.heroShade}/>
 <View style={s.heroCopy} onTouchStart={e=>{swipe.current=e.nativeEvent.pageX}} onTouchEnd={e=>{const delta=e.nativeEvent.pageX-swipe.current;if(!category&&Math.abs(delta)>35)setIndex(i=>(i+(delta<0?1:4))%5)}}>
 <Text style={s.heroTitle}>{title}</Text><Text style={s.heroSub}>{sub}</Text>{!category&&<TouchableOpacity style={s.yellow} onPress={()=>router.navigate("/(tabs)/categories")}><Text style={s.yellowText}>اطلب دلوقتي</Text><Ionicons name="cart-outline" size={19} color={dark}/></TouchableOpacity>}
 </View></ImageBackground>
 {!category&&<View style={s.dots}>{slides.map((_,i)=><Pressable key={i} accessibilityLabel={"البانر "+(i+1)} onPress={()=>setIndex(i)} style={[s.dot,i===index&&{width:22,backgroundColor:green}]}/>)}<TouchableOpacity onPress={()=>setPlaying(v=>!v)} accessibilityLabel={playing?"إيقاف":"تشغيل"}><Ionicons name={playing?"pause":"play"} size={16} color={green}/></TouchableOpacity></View>}</View>
}
export function Benefits(){return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:10,paddingVertical:14,flexDirection:"row-reverse"}}>{benefits.map(([icon,title,sub])=><View key={title} style={s.benefit}><Ionicons name={icon} size={25} color={green}/><Text style={s.bold}>{title}</Text><Text style={s.caption}>{sub}</Text></View>)}</ScrollView>}
export function SectionTitle({title,label,action}){return <View style={s.sectionHead}><Text style={s.title}>{title}</Text>{label&&<TouchableOpacity onPress={action}><Text style={s.link}>{label} ‹</Text></TouchableOpacity>}</View>}
export function FruitTiles({products=[]}){const router=useRouter();return <View><SectionTitle title="تسوق حسب القسم" label="عرض الأقسام" action={()=>router.navigate("/(tabs)/categories")}/><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{flexDirection:"row-reverse",gap:9,paddingVertical:6}}>
 <TouchableOpacity style={[s.tile,{backgroundColor:green}]} onPress={()=>router.navigate("/(tabs)/categories")}><Ionicons name="basket-outline" size={34} color="white"/><Text style={{color:"white",fontWeight:"800"}}>فاكهة</Text><Text style={{color:"white",fontSize:10}}>كل أنواع الفاكهة</Text></TouchableOpacity>
 {products.slice(0,6).map(p=><TouchableOpacity key={p._id} style={s.tile} onPress={()=>router.push({pathname:"/search-products",params:{q:p.name}})}><Image source={{uri:imageUrl(p.image)}} style={{width:69,height:62,resizeMode:"contain"}}/><Text numberOfLines={1} style={s.bold}>{p.name}</Text></TouchableOpacity>)}</ScrollView></View>}
export function Promo({products=[]}){const router=useRouter();const max=Math.max(0,...products.map(p=>Number(p.discount)||0));return <TouchableOpacity style={s.promo} activeOpacity={.9} onPress={()=>router.push({pathname:"/catalog",params:{offers:"1"}})}>
 <View style={{flex:1,alignItems:"flex-end",gap:7}}><Text style={{color:yellow,fontSize:25,fontWeight:"900"}}>عروض لقطة</Text><Text style={{color:"white",textAlign:"right"}}>اختر الفاكهة المفضلة بخصومات مميزة</Text>{max>0&&<Text style={{color:yellow,fontWeight:"800"}}>خصم يصل إلى {Math.ceil(max)}%</Text>}<View style={s.yellow}><Text style={s.yellowText}>تسوق العروض</Text></View></View>
 <Image source={require("../../assets/website/promo-fruits-hd.webp")} style={{width:"40%",height:146,borderRadius:12}}/></TouchableOpacity>}
export function HomeFooter(){const router=useRouter();return <View><SectionTitle title="ليه تختار لقطة؟"/><View style={s.why}>{benefits.slice(0,4).map(([icon,title,sub])=><View key={title} style={s.whyItem}><Ionicons name={icon} size={30} color={green}/><Text style={s.bold}>{title}</Text><Text style={s.caption}>{sub}</Text></View>)}</View><SectionTitle title="رحلة طلبك مع لقطة"/>{journey.map(([photo,t,sub],i)=><View key={t} style={s.journey}><Image source={photo} style={{width:116,height:100,borderRadius:14}}/><View style={{flex:1,alignItems:"flex-end",gap:4}}><Text style={{color:green,fontWeight:"900",fontSize:13}}>٠{ i+1 }</Text><Text style={s.title}>{t}</Text><Text style={s.muted}>{sub}</Text></View></View>)}<View style={s.footer}><Image source={logo} style={{width:100,height:65,resizeMode:"contain",backgroundColor:"white",borderRadius:12}}/><Text style={{color:"white",fontWeight:"800",fontSize:17}}>طازج، سريع، وبسعر لقطة</Text><Text style={{color:"white"}}>مدينة 15 مايو، القاهرة</Text><TouchableOpacity onPress={()=>router.push("/store-info")}><Text style={{color:yellow,fontWeight:"800",padding:12}}>معلومات المتجر والسياسات • تواصل معنا</Text></TouchableOpacity></View></View>}
const s=StyleSheet.create({
 row:{flexDirection:"row-reverse",alignItems:"center",gap:13},strip:{backgroundColor:dark,padding:9,flexDirection:"row-reverse",gap:8,alignItems:"center",justifyContent:"center"},stripText:{fontWeight:"900",color:yellow,fontSize:15},header:{flexDirection:"row-reverse",alignItems:"center",justifyContent:"space-between",paddingHorizontal:11,paddingVertical:4},count:{position:"absolute",top:-5,right:-7,color:"white",backgroundColor:green,borderRadius:10,paddingHorizontal:5,fontSize:10},search:{marginHorizontal:8,borderRadius:12,borderWidth:1,borderColor:"#dfe7e2",padding:12,flexDirection:"row-reverse",gap:9,alignItems:"center",marginBottom:6},
 hero:{height:240,overflow:"hidden",borderRadius:20,justifyContent:"center"},heroShade:{...StyleSheet.absoluteFillObject},heroCopy:{maxWidth:"65%",alignSelf:"flex-end",padding:15,alignItems:"flex-end",gap:10},heroTitle:{fontSize:27,color:"white",fontWeight:"900",textAlign:"right",lineHeight:35},heroSub:{color:"white",fontSize:14,textAlign:"right",lineHeight:22},yellow:{backgroundColor:yellow,borderRadius:10,paddingHorizontal:13,paddingVertical:10,flexDirection:"row-reverse",alignItems:"center",gap:6},yellowText:{color:dark,fontWeight:"900",fontSize:14},dots:{flexDirection:"row",justifyContent:"center",alignItems:"center",gap:8,paddingTop:11},dot:{width:8,height:8,borderRadius:5,backgroundColor:"#c4d5c9"},benefit:{backgroundColor:"white",borderWidth:1,borderColor:"#e3ebe6",padding:10,borderRadius:13,alignItems:"center",minWidth:105,gap:5},caption:{color:"#65766d",fontSize:10,textAlign:"center"},bold:{fontWeight:"800",color:"#20382b",fontSize:13,textAlign:"center"},muted:{color:"#64776b",fontSize:13,textAlign:"right"},title:{color:dark,fontWeight:"900",fontSize:19,textAlign:"right"},sectionHead:{flexDirection:"row-reverse",justifyContent:"space-between",alignItems:"center",marginTop:15,marginBottom:10},link:{color:green,fontWeight:"700",fontSize:13},tile:{width:85,height:101,borderRadius:12,borderWidth:1,borderColor:"#e4eae6",backgroundColor:"white",alignItems:"center",justifyContent:"center",gap:4,padding:5},promo:{backgroundColor:green,borderRadius:18,padding:14,flexDirection:"row-reverse",alignItems:"center",gap:12,marginTop:16},why:{flexDirection:"row-reverse",flexWrap:"wrap",justifyContent:"space-between",gap:9},whyItem:{width:"48%",backgroundColor:"white",borderRadius:12,borderWidth:1,borderColor:"#e1e9e3",padding:13,alignItems:"center",gap:4},journey:{flexDirection:"row",backgroundColor:"white",borderRadius:15,padding:10,alignItems:"center",gap:10,marginBottom:10},footer:{borderRadius:18,backgroundColor:dark,alignItems:"center",padding:20,gap:8,marginVertical:18}
});
