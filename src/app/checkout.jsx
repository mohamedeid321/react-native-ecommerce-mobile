import React,{useState,useEffect,useRef} from "react";
import {View,TextInput,ScrollView,TouchableOpacity,StyleSheet,Alert,ActivityIndicator} from "react-native";
import Text from "../components/home/CairoText";
import {useRouter} from "expo-router";
import {Picker} from "@react-native-picker/picker";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {API_URL} from "../constants/api";
import COLORS from "../constants/colors";
import {authHeaders,errorMessage} from "../utils/api";
import {money} from "../utils/catalog";
import useCartStore from "../store/cartStore";
import useDeliveryStore from "../store/deliveryStore";
import useOrdersStore from "../store/ordersStore";
import {useAuthStore} from "../store/authStore";
import {useSettings} from "../store/settingsStore";
import ScreenHeader from "../components/common/ScreenHeader";
const fields=[["building","رقم العمارة"],["floor","الدور"],["apartment","رقم الشقة"],["phone1","رقم الموبايل"],["phone2","رقم إضافي (اختياري)"],["street","الشارع (اختياري)"],["landmark","علامة مميزة (اختياري)"]];
const clock=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const blank={city:"15 مايو",neighborhood:"",building:"",floor:"",apartment:"",phone1:"",phone2:"",street:"",landmark:""};
export default function Checkout(){
 const router=useRouter(),user=useAuthStore(s=>s.user),token=useAuthStore(s=>s.token),cart=useCartStore(),{settings,windows,date,refresh}=useSettings(),{info,fetch}=useDeliveryStore();
 const [form,setForm]=useState(blank),[name,setName]=useState(""),[slot,setSlot]=useState(""),[review,setReview]=useState(null),[done,setDone]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[pending,setPending]=useState(null);
 const init=useRef(false),lock=useRef(false);
 const keyName="lotta.mobile.checkout."+(token?user?.id:"guest");
 useEffect(()=>{refresh();cart.fetch();if(token)fetch();AsyncStorage.getItem(keyName).then(v=>{if(v)try{setPending(JSON.parse(v))}catch{}})},[]);
 useEffect(()=>{if(token&&info&&!init.current){init.current=true;setForm({...blank,...Object.fromEntries(Object.keys(blank).filter(k=>info[k]!=null).map(k=>[k,String(info[k])]))})}},[info,token]);
 const neighborhoods=settings?.deliveryAreas?.find(a=>a.city==="15 مايو")?.neighborhoods||[];
 const selected=windows.find(w=>slot===w.startMinute+"-"+w.endMinute);
 const set=(k,v)=>setForm(f=>({...f,[k]:v}));
 const delivery={...form,neighborhood:Number(form.neighborhood)};
 const guest=()=>({name:name.trim(),delivery,items:cart.items.map(i=>({productId:i.product,quantity:i.quantity})),deliveryWindow:selected});
 const config=()=>({headers:authHeaders(),timeout:20000});
 async function run(fn){if(lock.current)return;lock.current=true;setBusy(true);setError("");try{await fn()}catch(e){setError(errorMessage(e,e.message||"حدث خطأ، حاول مجدداً"))}finally{setBusy(false);lock.current=false}}
 const quote=()=>run(async()=>{if(settings?.acceptingOrders===false){Alert.alert("استقبال الطلبات متوقف مؤقتاً");return;}if(!settings?.acceptingOrders)throw Error("تعذر التحقق من استقبال الطلبات، حاول مرة أخرى");if(!cart.items.length)throw Error("السلة فاضية");if(!selected)throw Error("اختار فترة التوصيل المناسبة");if(!neighborhoods.includes(Number(form.neighborhood)))throw Error("اختار مجاورة متاحة");if(!form.building.trim()||!form.floor.trim()||!form.apartment.trim()||!/^01[0125]\d{8}$/.test(form.phone1))throw Error("أكمل عنوان التوصيل ورقم الموبايل الصحيح");if(!token&&name.trim().split(/\s+/).length<2)throw Error("اكتب اسمك الثنائي");
 let payload;if(token){const {data}=await axios.put(API_URL+"/delivery-info",delivery,config());payload={addressKey:data.addressKey,deliveryWindow:selected}}else payload=guest();
 const {data}=await axios.post(API_URL+(token?"/orders/quote":"/orders/guest/quote"),payload,config());if(!data.quote?.quoteKey)throw Error("تعذر مراجعة الطلب");setReview({quote:data.quote,payload:{...payload,quoteKey:data.quote.quoteKey}});});
 const confirm=()=>run(async()=>{let saved=pending;if(!saved){if(settings?.acceptingOrders===false){Alert.alert("استقبال الطلبات متوقف مؤقتاً");return;}if(!review)throw Error("راجع الطلب أولاً");saved={key:"mobile-"+Date.now()+"-"+Math.random().toString(36).slice(2)+"-"+Math.random().toString(36).slice(2),payload:token?review.payload:undefined};await AsyncStorage.setItem(keyName,JSON.stringify(saved));setPending(saved)}
 // A persisted key alone can safely look up a previously submitted order without saving address or phone on-device.
 const body=review?review.payload:token?saved.payload:null; if(token&&!body)throw Error("بيانات مراجعة الطلب السابق غير متاحة. راجع طلباتك أولاً.");const {data}=await axios.post(API_URL+(token?"/orders":"/orders/guest"),body||{},{timeout:25000,headers:{...authHeaders(),"Idempotency-Key":saved.key}});
 if(!data.order?.orderNumber)throw Error("لم يتم التحقق من الطلب، أعد المحاولة بنفس المفتاح");
 await AsyncStorage.removeItem(keyName);setPending(null);setDone(data.order);if(token){cart.reset();cart.fetch();useOrdersStore.getState().fetch()}else await cart.clearGuest();
 });
 const abandon=()=>Alert.alert("طلب قيد التحقق","تأكد من عدم تسجيل الطلب أولاً قبل البدء بطلب آخر حتى لا يتكرر.",[{text:"رجوع",style:"cancel"},{text:"بدء طلب جديد",onPress:async()=>{await AsyncStorage.removeItem(keyName);setPending(null);setReview(null)}}]);

 return <View style={{flex:1,backgroundColor:COLORS.background}}><ScreenHeader title="إتمام الطلب" onBackPress={()=>router.back()}/><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
 <View style={s.steps}>{["بيانات التوصيل","مراجعة الطلب","تم الطلب"].map((t,i)=><Text key={t} style={[s.step,(done?2:review?1:0)===i&&{color:COLORS.primary,fontWeight:"900"}]}>{i+1}. {t}</Text>)}</View>
 {done?<View style={s.card}><Text style={s.title}>تم استلام طلبك بنجاح!</Text><Text style={s.text}>رقم الطلب: #{done.orderNumber}</Text><Text style={s.text}>الإجمالي: {money(done.total)}</Text>{done.deliveryDate&&<Text style={s.text}>موعد التوصيل: {done.deliveryDate}</Text>}{done.requiresPhoneConfirmation&&<Text style={s.text}>حد من خدمة العملاء هيتصل بيك لتأكيد الطلب قبل التجهيز.</Text>}{done.trackingCode&&<><Text style={s.text}>احتفظ بكود التتبع ورقم موبايلك لمتابعة الطلب:</Text><Text selectable style={s.code}>{done.trackingCode}</Text></>}<CheckoutButton busy={busy} label="متابعة طلباتي" onPress={()=>router.replace("/(tabs)/orders")}/><CheckoutButton busy={busy} label="متابعة التسوق" secondary onPress={()=>router.replace("/(tabs)")}/></View>:review?<View style={s.card}><Text style={s.title}>مراجعة الطلب</Text>{review.quote.items.map(i=><View key={i.product} style={s.line}><Text style={s.text}>{i.name} × {i.quantity}</Text><Text>{money(i.lineTotal??i.unitPrice*i.quantity)}</Text></View>)}<Text style={s.text}>موعد التوصيل: {review.quote.deliveryDate} • {clock(review.quote.deliveryWindow.startMinute)} – {clock(review.quote.deliveryWindow.endMinute)}</Text><Text style={s.text}>المجموع: {money(review.quote.subtotal)}</Text><Text style={s.text}>التوصيل: {review.quote.deliveryFee===0?"مجاني":money(review.quote.deliveryFee)}</Text><Text style={s.title}>الإجمالي: {money(review.quote.total)}</Text><Text style={s.text}>الدفع عند الاستلام</Text><CheckoutButton busy={busy} label={pending?"إعادة التحقق من الطلب":"تأكيد الطلب"} onPress={confirm}/>{!pending&&<CheckoutButton busy={busy} label="تعديل البيانات" secondary onPress={()=>setReview(null)}/>}</View>:pending?<View style={s.card}><Text style={s.title}>طلب قيد التحقق</Text><Text style={s.text}>أعد التحقق من حالة الطلب السابق لتجنب إرساله مرتين.</Text><CheckoutButton busy={busy} label="التحقق من الطلب" onPress={confirm}/><CheckoutButton busy={busy} label="طلب جديد بعد التحقق" secondary onPress={abandon}/></View>:<View style={s.card}><Text style={s.title}>عنوان التوصيل</Text>{!token&&<><Text style={s.label}>الاسم الثنائي</Text><TextInput style={s.input} value={name} onChangeText={setName}/></>}<Text style={s.label}>مدينة 15 مايو – القاهرة</Text><Text style={s.label}>المجاورة</Text><View style={s.input}><Picker selectedValue={form.neighborhood} onValueChange={v=>set("neighborhood",v)}><Picker.Item label="اختر المجاورة" value=""/>{neighborhoods.map(v=><Picker.Item key={v} label={String(v)} value={String(v)}/>)}</Picker></View>{fields.map(([k,label])=><View key={k}><Text style={s.label}>{label}</Text><TextInput style={s.input} value={form[k]} onChangeText={v=>set(k,v)} keyboardType={k.startsWith("phone")?"phone-pad":"default"}/></View>)}<Text style={s.title}>موعد التوصيل</Text><Text style={s.text}>{date||"جاري تحميل المواعيد"}</Text>{windows.map(w=>{const k=w.startMinute+"-"+w.endMinute;return <TouchableOpacity key={k} onPress={()=>setSlot(k)} style={[s.input,slot===k&&{borderColor:COLORS.primary,backgroundColor:"#e1eee5"}]}><Text style={s.text}>{clock(w.startMinute)} – {clock(w.endMinute)}</Text></TouchableOpacity>})}<CheckoutButton busy={busy} label="مراجعة الطلب" onPress={quote}/></View>}
 {!!error&&<Text style={{color:COLORS.danger,textAlign:"right",fontWeight:"700"}}>{error}</Text>}{busy&&<ActivityIndicator color={COLORS.primary}/>}
 </ScrollView></View>
}
function CheckoutButton({label,onPress,busy,secondary=false}){return <TouchableOpacity disabled={busy} onPress={onPress} style={[s.button,secondary&&{backgroundColor:"#e1eee5"},busy&&{opacity:.55}]}><Text style={{color:secondary?COLORS.primary:"white",fontSize:16,fontWeight:"800"}}>{label}</Text></TouchableOpacity>}
const s=StyleSheet.create({content:{padding:16,gap:12,paddingBottom:40},steps:{flexDirection:"row-reverse",justifyContent:"space-between",backgroundColor:"white",borderRadius:12,padding:12},step:{fontSize:12,color:"#64776b"},card:{backgroundColor:"white",borderWidth:1,borderColor:"#dbe7df",borderRadius:16,padding:16,gap:10},title:{fontSize:20,fontWeight:"900",color:COLORS.primary,textAlign:"right"},label:{textAlign:"right",fontWeight:"700",color:COLORS.textDark,marginBottom:5},input:{borderWidth:1,borderColor:"#dbe7df",borderRadius:10,padding:10,textAlign:"right",color:COLORS.textDark},text:{textAlign:"right",color:COLORS.textDark,fontSize:15,lineHeight:23},line:{flexDirection:"row-reverse",justifyContent:"space-between",alignItems:"center",borderBottomWidth:1,borderColor:"#eee",paddingVertical:9},button:{backgroundColor:COLORS.primary,borderRadius:12,padding:13,alignItems:"center",marginTop:6},code:{fontSize:27,fontWeight:"900",color:COLORS.primary,textAlign:"center"}});
