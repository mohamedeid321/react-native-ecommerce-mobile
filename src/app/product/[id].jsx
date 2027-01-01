import React,{useState,useEffect,useCallback,useRef} from "react";
import {View,ScrollView,ActivityIndicator,TouchableOpacity,TextInput,Alert,StyleSheet} from "react-native";
import Text from "../../components/home/CairoText";
import {CartLink} from "../../components/cart/CartFlight";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {useLocalSearchParams,useRouter} from "expo-router";
import axios from "axios";
import {API_URL} from "../../constants/api";
import COLORS from "../../constants/colors";
import styles from "../../assets/styles/product.styles";
import ProductHero from "../../components/product/ProductHero";
import ProductInfo from "../../components/product/ProductInfo";
import AddToCartBar from "../../components/product/AddToCartBar";
import useProductActions from "../../hooks/useProductActions";
import useWishlistStore from "../../store/wishlistStore";
import {useAuthStore} from "../../store/authStore";
import {authHeaders,errorMessage} from "../../utils/api";
import {effectivePrice,minimumQuantity,maximumQuantity,imageUrl,available,money} from "../../utils/catalog";
export default function ProductDetailsScreen(){
 const insets=useSafeAreaInsets(),photoRef=useRef(null),buttonRef=useRef(null),[adding,setAdding]=useState(false);
 const params=useLocalSearchParams(),router=useRouter(),id=Array.isArray(params.id)?params.id[0]:params.id,token=useAuthStore(s=>s.token);
 const [p,setP]=useState(null),[quantity,setQuantity]=useState(1),[error,setError]=useState(false),[reviews,setReviews]=useState([]),[rating,setRating]=useState(5),[comment,setComment]=useState(""),[busy,setBusy]=useState(false);
 const liked=useWishlistStore(s=>s.ids.includes(id)),{addToCart,toggleLike}=useProductActions();
 const loadReviews=useCallback(async()=>{try{const {data}=await axios.get(API_URL+"/products/"+id+"/reviews",{timeout:15000});setReviews(data.reviews||[])}catch{}},[id]);
 const load=useCallback(async()=>{setError(false);setP(null);try{const {data}=await axios.get(API_URL+"/products/"+id,{timeout:15000});if(!data.product)throw Error();setP(data.product);setQuantity(minimumQuantity(data.product));}catch{setError(true)}},[id]);
 useEffect(()=>{const timer=setTimeout(()=>{load();loadReviews()},0);return()=>clearTimeout(timer)},[load,loadReviews]);
 const submit=async()=>{if(!comment.trim())return Alert.alert("اكتب تقييمك");setBusy(true);try{await axios.post(API_URL+"/products/"+id+"/reviews",{rating,comment:comment.trim()},{headers:authHeaders()});setComment("");await loadReviews();Alert.alert("تم حفظ التقييم")}catch(e){Alert.alert("تعذر حفظ التقييم",errorMessage(e))}finally{setBusy(false)}};
 if(!p)return <View style={{flex:1,alignItems:"center",justifyContent:"center",gap:12}}>{error?<><Text>تعذر تحميل المنتج</Text><TouchableOpacity onPress={load}><Text style={{color:COLORS.primary}}>إعادة المحاولة</Text></TouchableOpacity><TouchableOpacity onPress={()=>router.back()}><Text>رجوع</Text></TouchableOpacity></>:<ActivityIndicator color={COLORS.primary}/>}</View>;
 const min=minimumQuantity(p),max=maximumQuantity(p),price=effectivePrice(p);
 return <View style={styles.container}><ScrollView contentContainerStyle={styles.scrollContent}><ProductHero imageRef={photoRef} image={imageUrl(p.detailImage)||imageUrl(p.image)} liked={liked} onToggleLike={()=>toggleLike(p)}/><View style={styles.sheet}><ProductInfo product={{...p,price:Number(p.price),finalPrice:price,rating:Number(p.averageRating||0),reviewsCount:Number(p.reviewCount||0)}}/><Text style={s.note}>العبوة: {min} {p.unit||"كجم"} • {money(price*min)}</Text><Text style={s.note}>{available(p)?"متوفر الآن":"غير متوفر"}</Text><Text style={s.note}>حد الكمية: {max} {p.unit||"كجم"}</Text><Text style={s.title}>تقييمات العملاء</Text>{reviews.length?reviews.map((r,i)=><View key={r._id||i} style={s.review}><Text style={s.note}>{r.authorName||"عميل لقطة"} • {r.rating} ★</Text><Text style={s.note}>{r.comment}</Text>{r.adminReply&&<Text style={s.note}>رد لقطة: {typeof r.adminReply==="string"?r.adminReply:r.adminReply.text||""}</Text>}</View>):<Text style={s.note}>لا توجد تقييمات حتى الآن</Text>}{token?<><View style={{flexDirection:"row-reverse",gap:8,marginVertical:12}}>{[1,2,3,4,5].map(n=><TouchableOpacity key={n} accessibilityLabel={n+" نجوم"} onPress={()=>setRating(n)}><Text style={{fontSize:28,color:n<=rating?"#E9B927":"#ccc"}}>★</Text></TouchableOpacity>)}</View><TextInput placeholder="اكتب تجربتك" value={comment} onChangeText={setComment} multiline maxLength={1000} style={s.input}/><TouchableOpacity disabled={busy} onPress={submit} style={s.button}><Text style={{color:"white",fontWeight:"700"}}>احفظ التقييم</Text></TouchableOpacity></>:<TouchableOpacity onPress={()=>router.push("/(auth)")}><Text style={{color:COLORS.primary,textAlign:"right",padding:12}}>سجّل الدخول لكتابة تقييم</Text></TouchableOpacity>}</View></ScrollView><AddToCartBar quantity={quantity} onChangeQuantity={setQuantity} buttonRef={buttonRef} onAddToCart={async()=>{if(adding)return;setAdding(true);try{await addToCart(p,quantity,photoRef,buttonRef)}finally{setAdding(false)}}} unit={p.unit} unitPrice={price} min={min} max={max} disabled={!available(p)||adding}/><CartLink style={{position:"absolute",top:insets.top+8,right:66,zIndex:10,elevation:4}}/></View>
}
const s=StyleSheet.create({title:{fontWeight:"900",fontSize:20,color:COLORS.primary,textAlign:"right",marginTop:20},note:{textAlign:"right",color:COLORS.textDark,lineHeight:25},review:{backgroundColor:"#f1f6f2",padding:12,borderRadius:10,marginTop:10},input:{padding:12,borderWidth:1,borderColor:COLORS.border,borderRadius:12,textAlign:"right",minHeight:80},button:{padding:12,borderRadius:10,backgroundColor:COLORS.primary,alignItems:"center",marginTop:10}})
