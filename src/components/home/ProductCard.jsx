import React from "react";
import {View,Text,Image,TouchableOpacity,StyleSheet} from "react-native";
import {Ionicons} from "@expo/vector-icons";
import COLORS from "../../constants/colors";
import styles from "../../assets/styles/productCard.styles";
import useProductActions from "../../hooks/useProductActions";
import useWishlistStore from "../../store/wishlistStore";
import {available,minimumQuantity,effectivePrice,money,imageUrl} from "../../utils/catalog";
export default function ProductCard({item,onPress}){
 const image=imageUrl(item.image),{addToCart,toggleLike}=useProductActions(),liked=useWishlistStore(s=>s.ids.includes(item._id));
 const min=minimumQuantity(item),price=effectivePrice(item),discount=Number(item.discount)||0,stock=available(item);
 return <View style={[styles.card,{backgroundColor:"white",borderColor:"#e1ebe4",borderRadius:14,padding:9}]}>
  <TouchableOpacity onPress={onPress} activeOpacity={.85}>{image?<Image source={{uri:image}} style={[styles.image,{height:108,marginTop:16}]}/>:<View style={[styles.image,styles.imagePlaceholder]}/>}<Text style={[styles.name,{marginBottom:5}]} numberOfLines={2}>{item.name}</Text></TouchableOpacity>
  <View style={[styles.topRow,{top:8}]}>{discount>0?<View style={styles.badge}><Text style={styles.badgeText}>خصم {Math.ceil(discount)}%</Text></View>:<View/>}<TouchableOpacity accessibilityLabel="المفضلة" style={styles.heartButton} onPress={()=>toggleLike(item)}><Ionicons name={liked?"heart":"heart-outline"} size={20} color={liked?COLORS.danger:COLORS.primary}/></TouchableOpacity></View>
  <Text style={c.price}>{money(price*min)}{min>1?" / "+min+" "+(item.unit||"كجم"):""}</Text>
  {discount>0&&<Text style={[styles.oldPrice,{color:COLORS.danger}]}>بدلاً من {money(Number(item.price)*min)}</Text>}
  <Text style={c.unit}>{money(price)} / 1 {item.unit||"كجم"}</Text>
  <Text style={c.rating}>{item.reviewCount>0?"★ "+Number(item.averageRating).toFixed(1)+" ("+item.reviewCount+")":"لا توجد تقييمات"}</Text>
  <TouchableOpacity disabled={!stock} onPress={()=>addToCart(item,min)} style={[c.button,!stock&&{opacity:.45}]}><Ionicons name="cart-outline" color="white" size={17}/><Text style={{color:"white",fontWeight:"800",fontSize:12}}>{stock?"أضف للسلة":"غير متوفر"}</Text></TouchableOpacity>
 </View>
}
const c=StyleSheet.create({price:{fontWeight:"900",fontSize:16,color:COLORS.primary,textAlign:"right"},unit:{textAlign:"right",fontSize:11,color:COLORS.textSecondary,marginTop:4},rating:{textAlign:"right",color:"#8c6a15",fontSize:11,marginTop:5,marginBottom:8},button:{backgroundColor:COLORS.primary,borderRadius:9,paddingVertical:9,flexDirection:"row-reverse",alignItems:"center",justifyContent:"center",gap:5}})
