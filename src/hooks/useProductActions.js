import {Alert} from "react-native";
import useRequireLogin from "./useRequireLogin";
import useCartStore from "../store/cartStore";
import useWishlistStore from "../store/wishlistStore";
import {useSettings} from "../store/settingsStore";
import {toast} from "../utils/toast";
import {minimumQuantity} from "../utils/catalog";
export default function useProductActions(){
 const requireLogin=useRequireLogin(),add=useCartStore(s=>s.add),toggle=useWishlistStore(s=>s.toggle);
 return {
  addToCart:async(product,quantity=minimumQuantity(product))=>{if(useSettings.getState().settings?.acceptingOrders===false){Alert.alert("استقبال الطلبات متوقف مؤقتاً");return;}const result=await add(product._id,quantity,product);if(result.ok)toast("تمت الإضافة إلى السلة");else Alert.alert("تنبيه",result.message)},
  toggleLike:product=>requireLogin(async()=>{const r=await toggle(product);if(!r.ok)Alert.alert("تنبيه",r.message)})
 }
}
