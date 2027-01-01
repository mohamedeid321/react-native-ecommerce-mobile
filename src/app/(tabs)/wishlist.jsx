import React from "react";
import {View,FlatList,TouchableOpacity} from "react-native";
import Text from "../../components/home/CairoText";
import {useRouter} from "expo-router";
import useWishlistStore from "../../store/wishlistStore";
import {useAuthStore} from "../../store/authStore";
import useGoToProduct from "../../hooks/useGoToProduct";
import ProductCard from "../../components/home/ProductCard";
import ScreenHeader from "../../components/common/ScreenHeader";
import COLORS from "../../constants/colors";
export default function WishlistScreen(){
 const router=useRouter(),token=useAuthStore(s=>s.token),products=useWishlistStore(s=>s.products),go=useGoToProduct();
 return <View style={{flex:1,backgroundColor:COLORS.background}}><ScreenHeader title="المفضلة" onBackPress={()=>router.canGoBack()?router.back():router.navigate("/(tabs)")}/><FlatList data={products} numColumns={2} keyExtractor={p=>p._id} contentContainerStyle={{padding:16}} columnWrapperStyle={{flexDirection:"row-reverse",justifyContent:"space-between"}} renderItem={({item})=><ProductCard item={item} onPress={()=>go(item)}/>} ListEmptyComponent={<View style={{alignItems:"center",padding:35,gap:12}}><Text>{token?"لم تضف أي منتجات للمفضلة بعد":"سجّل الدخول لحفظ منتجاتك المفضلة"}</Text><TouchableOpacity onPress={()=>router.push(token?"/(tabs)/categories":"/(auth)")}><Text style={{color:COLORS.primary,fontWeight:"800"}}>{token?"تسوق الفاكهة":"تسجيل الدخول"}</Text></TouchableOpacity></View>}/></View>
}
