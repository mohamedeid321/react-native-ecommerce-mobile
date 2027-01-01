import {create} from "zustand";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {API_URL} from "../constants/api";
import {authHeaders,errorMessage,round2} from "../utils/api";
import {useAuthStore} from "./authStore";
import {useSettings} from "./settingsStore";
import {minimumQuantity,maximumQuantity,effectivePrice,imageUrl} from "../utils/catalog";
const KEY="lotta.mobile.guest.v1", EMPTY={items:[],count:0,subtotal:0,deliveryFee:0,total:0};
const signed=()=>!!useAuthStore.getState().token;
const client=axios.create({timeout:15000});
const headers=()=>({headers:authHeaders()});
const read=async()=>{try{return JSON.parse(await AsyncStorage.getItem(KEY)||"[]")}catch{return []}};
const save=items=>AsyncStorage.setItem(KEY,JSON.stringify(items.map(i=>({productId:i.product,quantity:i.quantity}))));
const line=(p,quantity)=>({product:p._id,name:p.name,category:p.category,image:imageUrl(p.image),unit:p.unit,price:Number(p.price),discount:Number(p.discount||0),unitPrice:effectivePrice(p),stock:p.stock,stockMode:p.stockMode,minimumQuantity:minimumQuantity(p),maximumQuantity:maximumQuantity(p),quantity,lineTotal:round2(effectivePrice(p)*quantity)});
const totals=items=>{const subtotal=round2(items.reduce((s,i)=>s+i.lineTotal,0)),settings=useSettings.getState().settings;const fee=items.length&&settings&&subtotal<settings.freeDeliveryThreshold?settings.deliveryFee:0;return {items,count:items.length,subtotal,deliveryFee:fee,total:round2(subtotal+fee)}};
const good=(q,p)=>Number.isFinite(q)&&q>=minimumQuantity(p)&&q<=maximumQuantity(p)&&Math.abs(q*1000-Math.round(q*1000))<1e-8;
const useCartStore=create((set,get)=>({
 ...EMPTY,loaded:false,loading:false,guest:false,error:null,
 apply:cart=>set({...cart,loaded:true,guest:false,error:null}),
 applyGuest:async items=>{await save(items);set({...totals(items),guest:true,loaded:true,error:null})},
 fetch:async()=>{set({loading:true,error:null});try{
  if(signed()){
   const guest=await read();
   if(guest.length){const {data}=await client.post(API_URL+"/cart/merge",{items:guest},headers());await AsyncStorage.removeItem(KEY);get().apply(data.cart);}
   else {const {data}=await client.get(API_URL+"/cart",headers());if(signed())get().apply(data.cart)}
  }else {
   const entries=await read();await useSettings.getState().refresh();
   const results=await Promise.all(entries.map(async entry=>{try{const {data}=await client.get(API_URL+"/products/"+entry.productId);return line(data.product,entry.quantity)}catch(e){if(e.response?.status===404)return null;throw e}}));
   if(!signed())set({...totals(results.filter(Boolean)),guest:true,loaded:true});
  }
 }catch(e){set({error:errorMessage(e,"تعذر تحميل السلة")})}finally{set({loading:false})}},
 add:async(id,q=1,product)=>{try{
  if(signed()){const {data}=await client.post(API_URL+"/cart",{productId:id,quantity:q},headers());get().apply(data.cart)}
  else{const p=product|| (await client.get(API_URL+"/products/"+id)).data.product;if(!get().loaded)await get().fetch();if(!get().loaded)throw Error("تعذر تحميل السلة الحالية");const items=get().items;const next=Math.round(((items.find(i=>i.product===id)?.quantity||0)+q)*1000)/1000;if(!good(next,p))throw Error("راجع الحد الأدنى والأقصى للكمية المتاحة");await get().applyGuest([...items.filter(i=>i.product!==id),line(p,next)])}
  return {ok:true}
 }catch(e){return {ok:false,message:errorMessage(e,e.message||"تعذرت الإضافة")}}},
 setQuantity:async(id,q)=>{try{
  if(signed()){const {data}=await client.put(API_URL+"/cart/"+id,{quantity:q},headers());get().apply(data.cart)}
  else {const item=get().items.find(i=>i.product===id);if(!item||!good(q,item))throw Error("الكمية المطلوبة غير متاحة");await get().applyGuest(get().items.map(i=>i.product===id?{...i,quantity:q,lineTotal:round2(q*i.unitPrice)}:i))}
  return {ok:true}
 }catch(e){return {ok:false,message:errorMessage(e,e.message)}}},
 remove:async id=>{try{if(signed()){const {data}=await client.delete(API_URL+"/cart/"+id,headers());get().apply(data.cart)}else await get().applyGuest(get().items.filter(i=>i.product!==id));return {ok:true}}catch(e){return {ok:false,message:errorMessage(e,"تعذر الحذف")}}},
 clearGuest:async()=>{await AsyncStorage.removeItem(KEY);set({...EMPTY,loaded:true,guest:true})},
 reset:()=>set({...EMPTY,loaded:false,error:null}),
}));
export default useCartStore;
