import {useRouter} from "expo-router";
export default function useGoToProduct(){const router=useRouter();return item=>router.push({pathname:"/product/[id]",params:{id:item._id}})}
