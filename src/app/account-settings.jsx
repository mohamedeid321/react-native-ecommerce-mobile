import React,{useState} from "react";
import {View,TextInput,ScrollView,TouchableOpacity,Alert,StyleSheet} from "react-native";
import Text from "../components/home/CairoText";
import {useRouter} from "expo-router";
import {useAuthStore} from "../store/authStore";
import {authHeaders,errorMessage} from "../utils/api";
import axios from "axios";
import {API_URL} from "../constants/api";
import ScreenHeader from "../components/common/ScreenHeader";
import COLORS from "../constants/colors";
export default function AccountSettings(){
 const router=useRouter(),{user,updateUser}=useAuthStore(),[name,setName]=useState(user?.displayName||user?.username||""),[email,setEmail]=useState(user?.email||""),[phone,setPhone]=useState(user?.phone||""),[password,setPassword]=useState(""),[busy,setBusy]=useState(false);
 async function save(){setBusy(true);try{const {data}=await axios.patch(API_URL+"/auth/web/profile",{name,email,phone,currentPassword:password},{headers:authHeaders(),timeout:15000});await updateUser(data.user);setPassword("");Alert.alert("تم","تم تحديث بيانات الحساب");router.back()}catch(e){Alert.alert("تعذر الحفظ",errorMessage(e))}finally{setBusy(false)}}
 return <View style={{flex:1,backgroundColor:COLORS.background}}><ScreenHeader title="إعدادات الحساب" onBackPress={()=>router.back()}/><ScrollView contentContainerStyle={{padding:18,gap:8}}>{[["الاسم",name,setName],["البريد الإلكتروني",email,setEmail],["رقم الموبايل",phone,setPhone],["كلمة المرور الحالية (لتغيير البريد أو الهاتف)",password,setPassword]].map(([label,value,set])=><View key={label}><Text style={s.label}>{label}</Text><TextInput style={s.input} value={value} onChangeText={set} autoCapitalize="none" secureTextEntry={set===setPassword}/></View>)}<TouchableOpacity disabled={busy} style={s.button} onPress={save}><Text style={{color:"white",fontWeight:"800"}}>حفظ البيانات</Text></TouchableOpacity></ScrollView></View>
}
const s=StyleSheet.create({label:{textAlign:"right",fontWeight:"800",color:COLORS.textDark,marginBottom:5},input:{backgroundColor:"white",borderWidth:1,borderColor:COLORS.border,borderRadius:10,padding:13,textAlign:"right"},button:{marginTop:10,backgroundColor:COLORS.primary,padding:14,borderRadius:11,alignItems:"center"}})
