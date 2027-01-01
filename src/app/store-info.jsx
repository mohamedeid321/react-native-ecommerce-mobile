import React,{useState} from "react";
import {View,ScrollView,TouchableOpacity,Linking,StyleSheet} from "react-native";
import Text from "../components/home/CairoText";
import {useRouter,useLocalSearchParams} from "expo-router";
import {footerGroups,information,faq} from "../constants/storeInfo";
import ScreenHeader from "../components/common/ScreenHeader";
import COLORS from "../constants/colors";
export default function StoreInfo(){
 const router=useRouter(),{path,title}=useLocalSearchParams(),[selected,setSelected]=useState(typeof path==="string"&&typeof title==="string"?[path,title]:null);
 return <View style={{flex:1,backgroundColor:COLORS.background}}><ScreenHeader title={selected?.[1]||"عن لقطة"} onBackPress={()=>selected&&!path?setSelected(null):router.back()}/><ScrollView contentContainerStyle={{padding:16,gap:12}}>
 {selected?<>{(selected[0]==="/faq"?faq:information[selected[0]]||[]).map(([title,body])=><View key={title||body} style={s.card}>{title&&<Text style={s.heading}>{title}</Text>}<Text style={s.text}>{body}</Text></View>)}{["/contact","/feedback"].includes(selected[0])&&<TouchableOpacity style={s.button} onPress={()=>Linking.openURL("https://wa.me/201029982892")}><Text style={{color:"white",fontWeight:"800"}}>تواصل عبر واتساب</Text></TouchableOpacity>}</>:<>{footerGroups.map(([title,links])=><View key={title} style={s.card}><Text style={s.heading}>{title}</Text>{links.map(([path,label])=><TouchableOpacity key={path} onPress={()=>setSelected([path,label])} style={{paddingVertical:10,borderBottomWidth:1,borderColor:COLORS.border}}><Text style={s.text}>{label} ‹</Text></TouchableOpacity>)}</View>)}{[["فيسبوك","https://www.facebook.com/profile.php?id=61596476945722"],["إنستجرام","https://www.instagram.com/la2ttaa/"],["واتساب","https://wa.me/201029982892"]].map(([title,url])=><TouchableOpacity key={title} style={s.button} onPress={()=>Linking.openURL(url)}><Text style={{color:"white",fontWeight:"800"}}>{title}</Text></TouchableOpacity>)}</>}
 </ScrollView></View>
}
const s=StyleSheet.create({card:{backgroundColor:"white",borderWidth:1,borderColor:COLORS.border,borderRadius:14,padding:16,gap:8},heading:{color:COLORS.primary,fontWeight:"900",fontSize:19,textAlign:"right"},text:{color:COLORS.textDark,lineHeight:25,textAlign:"right"},button:{backgroundColor:COLORS.primary,borderRadius:12,padding:12,alignItems:"center"}})
