import {create} from "zustand";
import axios from "axios";
import {API_URL} from "../constants/api";
export const useSettings = create((set)=>({
  settings:null, windows:[], date:null, error:false, loading:false,
  refresh:async()=>{set({loading:true});try {
    const {data}=await axios.get(API_URL+"/settings",{timeout:15000});
    set({settings:data.settings,windows:data.deliveryWindows||[],date:data.nextWindowDeliveryDate||data.nextDeliveryDate,error:false});
  } catch {set({error:true});} finally {set({loading:false});}}
}));
