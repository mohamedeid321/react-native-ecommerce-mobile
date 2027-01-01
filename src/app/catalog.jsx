import React from "react";
import {useLocalSearchParams} from "expo-router";
import Catalog from "../components/home/Catalog";
export default function CatalogScreen(){const {offers}=useLocalSearchParams();return <Catalog offers={offers==="1"}/>}
