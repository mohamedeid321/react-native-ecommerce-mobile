import test from "node:test";
import assert from "node:assert/strict";
import {effectivePrice,minimumQuantity,maximumQuantity,available,imageUrl} from "../src/utils/catalog.js";
test("same offer and pack as storefront",()=>{
 const product={price:120,discount:25,minimumQuantity:4,stockMode:"on_demand",maximumQuantity:20,stock:12,finalPrice:90};
 assert.equal(effectivePrice(product),90);assert.equal(minimumQuantity(product),4);assert.equal(effectivePrice(product)*minimumQuantity(product),360);assert.equal(maximumQuantity(product),20);assert.equal(available(product),true);
});
test("stock, hidden sales and relative image paths",()=>{
 assert.equal(available({stockMode:"stock",stock:2,minimumQuantity:4,maximumQuantity:20}),false);
 assert.equal(available({purchasable:false,minimumQuantity:1}),false);
 assert.equal(imageUrl("/assets/products-hd/lotta-eshta.webp"),"https://loqttaa.com/assets/products-hd/lotta-eshta.webp");
 assert.equal(imageUrl("https://example.com/a.webp"),"https://example.com/a.webp");
});
