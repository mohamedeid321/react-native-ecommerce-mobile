import React from "react";
import {useLocalSearchParams} from "expo-router";
import Catalog from "../components/home/Catalog";
export default function CatalogScreen(){const {offers,q}=useLocalSearchParams();return <Catalog key={String(q||"")+String(offers||"")} offers={offers==="1"} initialQuery={typeof q==="string"?q:""}/>}
