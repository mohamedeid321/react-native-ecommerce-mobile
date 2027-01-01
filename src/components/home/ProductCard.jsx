import React,{useRef,useState} from "react";
import {View,TouchableOpacity,StyleSheet,useWindowDimensions} from "react-native";
import {Image} from "expo-image";
import {Ionicons} from "@expo/vector-icons";
import COLORS from "../../constants/colors";
import useProductActions from "../../hooks/useProductActions";
import useWishlistStore from "../../store/wishlistStore";
import {available,minimumQuantity,effectivePrice,imageUrl} from "../../utils/catalog";
import Text from "./CairoText";
const money=n=>Number(n).toLocaleString("en-EG",{minimumFractionDigits:2,maximumFractionDigits:2});
export default function ProductCard({item,onPress,storefront=false,list=false}){
 const photoRef=useRef(null),buttonRef=useRef(null),[adding,setAdding]=useState(false);
 const {width}=useWindowDimensions(),image=imageUrl(item.image),{addToCart,toggleLike}=useProductActions(),liked=useWishlistStore(s=>s.ids.includes(item._id));
 const min=minimumQuantity(item),price=effectivePrice(item),discount=Number(item.discount)||0,stock=available(item);
 const count=Number(item.reviewCount)||0,rating=count>0?Math.max(0,Math.min(5,Number(item.averageRating)||0)):0;
 const handleAdd=async(event)=>{if(adding)return;setAdding(true);try{await addToCart(item,min,photoRef,buttonRef,event)}finally{setAdding(false)}};
 return <View style={[s.card,{width:list?width-26:(width-(storefront?36:44))/2,flexDirection:list?"row-reverse":"column"}]}>
 <View ref={photoRef} collapsable={false} style={[s.photo,list&&{width:"42%",aspectRatio:undefined,justifyContent:"center",paddingVertical:14}]}><TouchableOpacity onPress={onPress} style={s.photoTouch} accessibilityLabel={item.name}>{image?<Image source={{uri:image}} style={s.image} contentFit="contain"/>:<View style={s.image}/>}</TouchableOpacity>
 {discount>0&&<View style={s.badge}><Text style={s.badgeText}>خصم {Math.round(discount)}%</Text></View>}
 <TouchableOpacity accessibilityLabel={"المفضلة: "+item.name} accessibilityState={{selected:liked}} style={s.heart} onPress={()=>toggleLike(item)}><Ionicons name={liked?"heart":"heart-outline"} size={18} color={liked?COLORS.danger:"#125e34"}/></TouchableOpacity></View>
 <View style={[s.body,list&&{flex:1}]}><TouchableOpacity onPress={onPress}><Text style={s.name} numberOfLines={2}>{item.name}</Text></TouchableOpacity>
 <Text style={s.price}>{money(price*min)} ج.م{item.minimumQuantity?" / "+min+" "+(item.unit||"كجم"):""}</Text>
 {discount>0&&<Text style={s.old}>{money(Number(item.price)*min)}</Text>}
 <View style={s.unitRow}><Text style={s.unit}>{money(price)} / ١ {item.unit||"كجم"}</Text>{item.minimumQuantity&&discount>0&&<Text style={s.old}>{money(item.price)}</Text>}</View>
 <View style={s.rating} accessibilityLabel={rating+" من ٥ نجوم، عدد التقييمات "+count}><View style={s.stars}>{Array.from({length:5},(_,i)=><Ionicons key={i} name={rating>=i+1?"star":rating>i?"star-half":"star-outline"} color="#d2a329" size={13}/>)}</View><Text style={s.unit}>({count.toLocaleString("ar-EG")})</Text></View>
 <TouchableOpacity accessibilityRole="button" ref={buttonRef} disabled={!stock||adding} onPress={handleAdd} style={[s.button,!stock&&{opacity:.5}]}><Ionicons name="cart-outline" color="white" size={17}/><Text style={s.buttonText}>{stock?"أضف للسلة":"غير متوفر"}</Text></TouchableOpacity>
 </View></View>
}
const s=StyleSheet.create({card:{backgroundColor:"white",borderColor:"#e6ece3",borderRadius:14,borderWidth:1,overflow:"hidden",marginBottom:10},photo:{aspectRatio:1.34,paddingTop:20,paddingHorizontal:8,position:"relative"},photoTouch:{flex:1,justifyContent:"center",alignItems:"center"},image:{width:"100%",height:"100%",maxHeight:120},badge:{position:"absolute",right:6,top:8,backgroundColor:"#c62e27",borderRadius:7,paddingHorizontal:6,paddingVertical:2},badgeText:{fontSize:10,fontWeight:"800",color:"white"},heart:{position:"absolute",left:5,top:5,width:27,height:27,borderRadius:14,backgroundColor:"#f8faf7",alignItems:"center",justifyContent:"center"},body:{paddingHorizontal:9,paddingTop:6,paddingBottom:12,gap:5,minHeight:195},name:{fontSize:15,fontWeight:"800",color:"#193b2a",textAlign:"right"},price:{fontWeight:"800",fontSize:16,color:"#0f6b4a",textAlign:"right"},old:{fontSize:11,color:"#c62e27",textDecorationLine:"line-through",textAlign:"right"},unitRow:{flexDirection:"row-reverse",gap:5,alignItems:"center",flexWrap:"wrap"},unit:{fontSize:11,color:"#53635a",textAlign:"right"},stars:{flexDirection:"row"},rating:{flexDirection:"row",justifyContent:"center",alignItems:"center",gap:4,marginVertical:2},button:{backgroundColor:"#0f6b4a",borderRadius:9,minHeight:36,marginTop:"auto",paddingVertical:4,flexDirection:"row-reverse",alignItems:"center",justifyContent:"center",gap:5},buttonText:{color:"white",fontWeight:"800",fontSize:12}});
