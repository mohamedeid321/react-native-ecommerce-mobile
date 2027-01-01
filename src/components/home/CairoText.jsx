import React from "react";
import {Text as NativeText,StyleSheet} from "react-native";
import {isLoaded} from "expo-font";

export const cairoFonts={
  LottaCairo400:require("../../assets/fonts/Cairo-400.ttf"),
  LottaCairo600:require("../../assets/fonts/Cairo-600.ttf"),
  LottaCairo700:require("../../assets/fonts/Cairo-700.ttf"),
  LottaCairo800:require("../../assets/fonts/Cairo-800.ttf"),
};
export function cairoStyle(style){
  const flat=StyleSheet.flatten(style)||{};
  if(flat.fontFamily)return style;
  const weight=flat.fontWeight==="bold"?700:Number(flat.fontWeight)||400;
  const face="LottaCairo"+(weight>=800?800:weight>=700?700:weight>=600?600:400);
  return isLoaded(face)?[style,{fontFamily:face,fontWeight:"normal"}]:style;
}
export default function CairoText({style,...props}){
  return <NativeText {...props} style={cairoStyle(style)}/>;
}
