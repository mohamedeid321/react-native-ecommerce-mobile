export const effectivePrice = p => Number(p.finalPrice ?? Number(p.price) * (1-Number(p.discount || 0)/100));
export const minimumQuantity = p => Number(p?.minimumQuantity ?? 1);
export const maximumQuantity = p => !p || p.purchasable === false ? 0 : p.stockMode === "stock" ? Math.min(Number(p.stock), Number(p.maximumQuantity ?? 20)) : Number(p.maximumQuantity ?? 20);
export const available = p => maximumQuantity(p) >= minimumQuantity(p);
export const imageUrl = image => {const uri=typeof image === "string" ? image : image?.url;return uri?.startsWith("/")?"https://loqttaa.com"+uri:uri;};
export const money = n => Number(n).toFixed(2) + " ج.م";
