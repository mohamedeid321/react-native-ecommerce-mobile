import {Alert} from "react-native";
import useRequireLogin from "./useRequireLogin";
import useCartStore from "../store/cartStore";
import useWishlistStore from "../store/wishlistStore";
import {toast} from "../utils/toast";
import {usePathname} from "expo-router";
import {useCartFlight,measureCartView} from "../components/cart/CartFlight";
import {imageUrl,minimumQuantity} from "../utils/catalog";
export default function useProductActions(){
 const flight=useCartFlight(),pathname=usePathname();
 const requireLogin=useRequireLogin(),add=useCartStore(s=>s.add),toggle=useWishlistStore(s=>s.toggle);
 return {
  addToCart:async(product,quantity=minimumQuantity(product),sourceRef,buttonRef,event)=>{
    const touch=event?.nativeEvent?{x:event.nativeEvent.pageX,y:event.nativeEvent.pageY}:undefined;
    const source=measureCartView(sourceRef?.current),fallback=measureCartView(buttonRef?.current);
    const result=await add(product._id,quantity,product);
    if(result.ok){const animated=flight?await flight.fly({uri:imageUrl(product.image),source:await source,fallback:await fallback,touch,pathname}).catch(()=>false):false;if(!animated)toast("تمت الإضافة إلى السلة");}
    else Alert.alert("تنبيه",result.message);
    return result;
  },
  toggleLike:product=>requireLogin(async()=>{const r=await toggle(product);if(!r.ok)Alert.alert("تنبيه",r.message)})
 }
}
