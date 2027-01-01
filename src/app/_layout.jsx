import {
  Stack,
  useRouter,
  useSegments,
  useRootNavigationState,
} from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect, useState } from "react";
import { View, StyleSheet, AppState, Modal, Text, TouchableOpacity } from "react-native";
import SafeScreen from "../components/SafeScreen";
import COLORS from "../constants/colors";
import { useAuthStore } from "../store/authStore";
import useSyncUserData from "../hooks/useSyncUserData";
import usePushNotifications from "../hooks/usePushNotifications";
import { hasSeenWelcome } from "../utils/welcome";
import useAppUpdate from "../hooks/useAppUpdate";
import {useSettings} from "../store/settingsStore";

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  useAppUpdate();
  const {settings,refresh}=useSettings();
  useEffect(()=>{refresh();const t=setInterval(refresh,15000);const sub=AppState.addEventListener("change", state=>{if(state==="active")refresh()});return()=>{clearInterval(t);sub.remove()}},[refresh]);
  const { checkAuth, user, token, isCheckingAuth } = useAuthStore();

  // سلة / مفضلة / معلومات توصيل / طلبات العميل
  useSyncUserData();

  // إشعارات الموبايل (push): تسجيل الجهاز + فتح الطلب من الإشعار
  usePushNotifications(!isCheckingAuth);

  // لون خلفية النافذة نفسها (بيظهر تحت وفوق لو في أي فراغ)
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(COLORS.background);
  }, []);

  useEffect(() => {
    checkAuth();
  }, []);

  // أول مرة يفتح التطبيق (ومش مسجل دخول): نوديه لشاشة البداية
  const navState = useRootNavigationState();
  const [welcomeChecked, setWelcomeChecked] = useState(false);
  useEffect(() => {
    if (isCheckingAuth || !navState?.key || welcomeChecked) return;
    (async () => {
      const seen = await hasSeenWelcome();
      if (!seen && !token) router.replace("/welcome");
      setWelcomeChecked(true);
    })();
  }, [isCheckingAuth, navState?.key, welcomeChecked]);

  // اللي مسجل دخول مايفضلش في شاشات الدخول
  // الزائر (guest) حر يتصفح، وبيروح للدخول بس لما يدوس تاب "تسجيل الدخول"
  useEffect(() => {
    if (isCheckingAuth) return;
    const inAuthScreen = segments[0] === "(auth)";
    const isSignedIn = user && token;

    if (isSignedIn && inAuthScreen) {
      // نمسح شاشة البداية والدخول من الـ stack عشان الرجوع مايرجعش لهم
      if (router.canDismiss()) router.dismissAll();
      router.replace("/(tabs)");
    }
  }, [user, token, segments, isCheckingAuth]);

  // نستنى نعرف حالة تسجيل الدخول عشان ماتظهرش تابات الزائر للحظة
  if (isCheckingAuth) return null;

  return (
    <SafeAreaProvider>
      <SafeScreen>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.background },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="welcome" options={{ gestureEnabled: false }} />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="product/[id]" />
          <Stack.Screen name="edit-product/[id]" />
          <Stack.Screen name="delivery-info" />
          <Stack.Screen name="search-products" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="checkout" />
          <Stack.Screen name="catalog" />
          <Stack.Screen name="store-info" />
          <Stack.Screen name="account-settings" />
          <Stack.Screen name="recovery" />
          <Stack.Screen
            name="order-success"
            options={{ gestureEnabled: false }}
          />
          <Stack.Screen name="order/[id]" />
          <Stack.Screen name="admin-order/[id]" />
        </Stack>
        {settings?.acceptingOrders===false && (segments[0]==="catalog"||segments[0]==="checkout"||segments[0]==="product"||segments[0]==="(tabs)"&&[undefined,"index","categories","cart"].includes(segments[1])) && <Modal visible transparent animationType="fade" onRequestClose={()=>{}}><View style={{flex:1,backgroundColor:"rgba(0,30,20,.6)",justifyContent:"center",padding:24}}><View style={{backgroundColor:"white",borderRadius:22,padding:24,gap:14,alignItems:"center"}}><Text style={{fontSize:24,fontWeight:"900",color:COLORS.primary,textAlign:"center"}}>استقبال الطلبات متوقف مؤقتاً</Text><Text style={{textAlign:"center",fontSize:16,color:COLORS.textDark,lineHeight:26}}>وقفنا استقبال الطلبات مؤقتًا، وكمية جديدة في الطريق. هنفتح الطلبات تاني قريب.</Text><TouchableOpacity onPress={refresh} style={{backgroundColor:COLORS.primary,padding:14,borderRadius:12}}><Text style={{color:"white",fontWeight:"800"}}>إعادة التحقق</Text></TouchableOpacity><TouchableOpacity onPress={()=>router.navigate("/(tabs)/orders")}><Text style={{color:COLORS.primary}}>متابعة طلباتي</Text></TouchableOpacity></View></View></Modal>}
        {/* غطا بسيط لحد ما نعرف هل نعرض شاشة البداية (عشان الرئيسية ماتلمعش لحظة) */}
        {!welcomeChecked && (
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: COLORS.background },
            ]}
          />
        )}
      </SafeScreen>
      {/* أيقونات النوتش (الساعة والبطارية والإشعارات) غامقة على الخلفية الفاتحة */}
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
