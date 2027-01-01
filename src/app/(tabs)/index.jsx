import React from "react";
import { View, FlatList, ActivityIndicator, RefreshControl } from "react-native";
import {useRouter} from "expo-router";
import Text from "../../components/home/CairoText";
import COLORS from "../../constants/colors";
import styles from "../../assets/styles/home.styles";
import useProducts from "../../hooks/useProducts";
import useGoToProduct from "../../hooks/useGoToProduct";
import ProductCard from "../../components/home/ProductCard";
import {Header,Hero,Benefits,FruitTiles,Promo,SectionTitle,HomeFooter} from "../../components/home/Storefront";
export default function HomeScreen() {
 const router=useRouter(),{products,loading,refreshing,refresh}=useProducts({category:"fruits"});
 const goToProduct=useGoToProduct();
 return <View style={styles.container}><FlatList data={products.slice(0,6)} keyExtractor={p=>p._id} numColumns={2} columnWrapperStyle={styles.productsRow} contentContainerStyle={[styles.scrollContent,{paddingHorizontal:13,paddingBottom:0}]} renderItem={({item})=><ProductCard storefront item={item} onPress={()=>goToProduct(item)}/>} ListHeaderComponent={<View><Header full/><Hero/><Benefits/><FruitTiles/><Promo products={products}/><View style={{marginTop:20}}><SectionTitle icon="flash" title={products.some(p=>p.discount>0)?"عروض اليوم":"فاكهة طازجة كل يوم"} label="عرض الكل" action={()=>router.navigate("/(tabs)/categories")}/></View></View>} ListEmptyComponent={loading?<ActivityIndicator color={COLORS.primary}/>:<Text style={{textAlign:"center",padding:20,color:COLORS.textSecondary}}>لا توجد منتجات حالياً. اسحب للتحديث.</Text>} ListFooterComponent={<HomeFooter/>} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[COLORS.primary]}/>} showsVerticalScrollIndicator={false}/></View>
}
