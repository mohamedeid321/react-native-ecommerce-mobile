import React,{createContext,useCallback,useEffect,useRef} from "react";
import {Keyboard,KeyboardAvoidingView,Platform,ScrollView,TextInput} from "react-native";
import Animated,{scrollTo,useAnimatedKeyboard,useAnimatedReaction,useAnimatedRef,useAnimatedScrollHandler,useAnimatedStyle,useSharedValue} from "react-native-reanimated";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import styles from "../../assets/styles/auth.styles";

export const AuthScrollContext=createContext(null);

// The existing native Reanimated module follows the IME's actual frame on
// modern Android. No second KeyboardAvoidingView or delayed JS scroll is used.
function SynchronizedScroll({children}){
 const insets=useSafeAreaInsets(),scrollRef=useAnimatedRef();
 const keyboard=useAnimatedKeyboard({isStatusBarTranslucentAndroid:true,isNavigationBarTranslucentAndroid:true});
 const offset=useSharedValue(0),baseline=useSharedValue(0),focusedBottom=useSharedValue(0),viewport=useSharedValue(0);
 const onScroll=useAnimatedScrollHandler(event=>{offset.value=event.contentOffset.y});
 const focus=useCallback(input=>{
  const inner=scrollRef.current?.getInnerViewRef?.();
  if(!input||!inner)return;
  input.measureLayout(inner,(_x,y,_w,h)=>{
   baseline.set(Math.max(0,offset.get()));
   focusedBottom.set(y+h);
  },()=>{});
 },[scrollRef,baseline,offset,focusedBottom]);
 const spacerStyle=useAnimatedStyle(()=>({height:Math.max(0,keyboard.height.value)}));
 useAnimatedReaction(()=>({h:keyboard.height.value,b:focusedBottom.value,v:viewport.value,base:baseline.value}), (current,previous)=>{
  if(!current.v||!current.b)return;
  // Only react to keyboard progress or a new focused input. Manual scrolling
  // while the keyboard is fully open remains under the user's control.
  if(previous&&current.h===previous.h&&current.b===previous.b&&current.v===previous.v)return;
  if(current.h===0&&(!previous||previous.h===0))return;
  const y=current.h>0?Math.max(current.base,current.b+20-(current.v-current.h)):current.base;
  scrollTo(scrollRef,0,Math.max(0,y),false);
 });
 return <Animated.ScrollView ref={scrollRef} style={styles.flex} onLayout={e=>viewport.set(e.nativeEvent.layout.height)}
  contentContainerStyle={[styles.scroll,{paddingBottom:insets.bottom}]} onScroll={onScroll} scrollEventThrottle={16}
  scrollsChildToFocus={false} keyboardDismissMode="none" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
  <AuthScrollContext.Provider value={focus}>{children}</AuthScrollContext.Provider>
  <Animated.View pointerEvents="none" style={spacerStyle}/>
 </Animated.ScrollView>;
}
// Keep a conventional fallback on older Android and iOS; do not schedule
// a second delayed movement after the keyboard layout has already settled.
function ClassicScroll({children}){
 const insets=useSafeAreaInsets(),scrollRef=useRef(null);
 const focus=useCallback(input=>{
  if(Keyboard.isVisible()&&input)scrollRef.current?.scrollResponderScrollNativeHandleToKeyboard(input,20,true);
 },[]);
 useEffect(()=>{
  const show=Keyboard.addListener(Platform.OS==="ios"?"keyboardWillShow":"keyboardDidShow",()=>{
   const input=TextInput.State.currentlyFocusedInput();
   if(input)scrollRef.current?.scrollResponderScrollNativeHandleToKeyboard(input,20,true);
  });
  return()=>show.remove();
 },[]);
 return <KeyboardAvoidingView style={styles.flex} behavior="padding"><ScrollView ref={scrollRef} contentContainerStyle={[styles.scroll,{paddingBottom:insets.bottom}]} keyboardDismissMode={Platform.OS==="ios"?"interactive":"on-drag"} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}><AuthScrollContext.Provider value={focus}>{children}</AuthScrollContext.Provider></ScrollView></KeyboardAvoidingView>;
}
export default function AuthKeyboardScroll({children}){
 return Platform.OS==="android"&&Number(Platform.Version)>=30?<SynchronizedScroll>{children}</SynchronizedScroll>:<ClassicScroll>{children}</ClassicScroll>;
}
