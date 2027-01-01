import React,{useState,useEffect,useCallback} from "react";
import {View,TextInput,TouchableOpacity,FlatList,RefreshControl,ActivityIndicator,StyleSheet} from "react-native";
import axios from "axios";
import {API_URL} from "../../constants/api";
import {Ionicons} from "@expo/vector-icons";
import Text,{cairoStyle} from "./CairoText";
import {Hero,Header,Footer} from "./Storefront";
import {CartLink} from "../cart/CartFlight";
import {usePathname} from "expo-router";
import ProductCard from "./ProductCard";
import useGoToProduct from "../../hooks/useGoToProduct";
import {available,effectivePrice} from "../../utils/catalog";
import COLORS from "../../constants/colors";
const normalize=s=>String(s||"").replace(/[أإآ]/g,"ا").replace(/مانجا/g,"مانجو");
export default function Catalog({offers=false,initialQuery=""}){
 const path=usePathname();
 const go=useGoToProduct(),[items,setItems]=useState([]),[busy,setBusy]=useState(true),[error,setError]=useState(false),[query,setQuery]=useState(initialQuery),[sort,setSort]=useState(""),[stock,setStock]=useState(false);
 const refresh=useCallback(async()=>{setBusy(true);setError(false);try {let all=[],page=1;while(page<=20){const {data}=await axios.get(API_URL+"/products",{params:{category:"fruits",page,limit:50},timeout:15000});const batch=data.products||[];all.push(...batch);if(batch.length<50||data.hasMore===false)break;page++;}setItems([...new Map(all.map(p=>[p._id,p])).values()]);}catch{setError(true)}finally{setBusy(false)}},[]);
 useEffect(()=>{const t=setTimeout(refresh,0);return()=>clearTimeout(t)},[refresh]);
 const filtered=items.filter(p=>(!offers||p.discount>0)&&(!stock||available(p))&&(!query||normalize(p.name).includes(normalize(query.trim()))||normalize(p.description).includes(normalize(query.trim()))));if(sort)filtered.sort((a,b)=>(effectivePrice(a)-effectivePrice(b))*(sort==="asc"?1:-1));
 return <View style={{flex:1}}><FlatList style={{flex:1,backgroundColor:COLORS.background}} data={filtered} keyExtractor={p=>p._id} numColumns={2} columnWrapperStyle={{flexDirection:"row-reverse",justifyContent:"space-between"}} contentContainerStyle={{paddingHorizontal:13,paddingBottom:0}} refreshControl={<RefreshControl refreshing={busy} onRefresh={refresh}/>} renderItem={({item})=><ProductCard storefront item={item} onPress={()=>go(item)}/>} ListHeaderComponent={<View><Header/><Hero category/><Text style={s.title}>{offers?"العروض والخصومات":"كل منتجات الفاكهة"}</Text><View style={s.search}><Ionicons name="search-outline" size={21} color={COLORS.primary}/><TextInput value={query} onChangeText={setQuery} style={cairoStyle({flex:1,textAlign:"right",padding:8})} placeholder="ابحث عن الفاكهة"/></View><View style={s.filters}>{[["","الكل"],["asc","الأقل سعراً"],["desc","الأعلى سعراً"]].map(([v,label])=><TouchableOpacity key={v} onPress={()=>setSort(v)} style={[s.chip,sort===v&&s.active]}><Text style={{color:sort===v?"white":COLORS.primary,fontSize:12,fontWeight:"700"}}>{label}</Text></TouchableOpacity>)}<TouchableOpacity onPress={()=>setStock(v=>!v)} style={[s.chip,stock&&s.active]}><Text style={{color:stock?"white":COLORS.primary,fontSize:12}}>متوفر فقط</Text></TouchableOpacity></View><Text style={{textAlign:"right",color:COLORS.textSecondary,marginBottom:8}}>{filtered.length} منتج</Text></View>} ListFooterComponent={<Footer/>} ListEmptyComponent={busy?<ActivityIndicator color={COLORS.primary}/>:<TouchableOpacity onPress={refresh}><Text style={{textAlign:"center",padding:25,color:COLORS.textSecondary}}>{error?"تعذر تحميل المنتجات، اضغط لإعادة المحاولة":"لا توجد منتجات مطابقة"}</Text></TouchableOpacity>}/>{path==="/catalog"&&<CartLink style={{position:"absolute",bottom:16,left:16,zIndex:10,elevation:4}}/>}</View>
}
const s=StyleSheet.create({title:{fontSize:22,fontWeight:"900",color:COLORS.primary,textAlign:"right",marginVertical:13},search:{backgroundColor:"white",flexDirection:"row-reverse",alignItems:"center",paddingHorizontal:12,borderWidth:1,borderColor:"#dbe6df",borderRadius:12},filters:{flexDirection:"row-reverse",flexWrap:"wrap",gap:5,marginVertical:12},chip:{padding:9,backgroundColor:"#e7f2e9",borderRadius:9},active:{backgroundColor:COLORS.primary}})
