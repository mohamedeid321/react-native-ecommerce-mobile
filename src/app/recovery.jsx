import React from "react";
import {View,TouchableOpacity,Linking} from "react-native";
import Text from "../components/home/CairoText";
import {useRouter} from "expo-router";
import ScreenHeader from "../components/common/ScreenHeader";
import COLORS from "../constants/colors";
export default function Recovery(){const router=useRouter();return <View style={{flex:1,backgroundColor:COLORS.background}}><ScreenHeader title="استعادة كلمة المرور" onBackPress={()=>router.back()}/><View style={{padding:20,gap:18}}><Text style={{textAlign:"right",lineHeight:25,color:COLORS.textDark}}>استعد كلمة المرور من صفحة لقطة الآمنة باستخدام بريدك الإلكتروني.</Text><TouchableOpacity onPress={()=>Linking.openURL("https://loqttaa.com/login#forgot")} style={{padding:14,borderRadius:12,backgroundColor:COLORS.primary,alignItems:"center"}}><Text style={{color:"white",fontWeight:"800"}}>استعادة كلمة المرور</Text></TouchableOpacity></View></View>}
