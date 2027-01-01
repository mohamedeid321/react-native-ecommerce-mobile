import React, { useCallback, useRef } from "react";
import {
  View,
  FlatList,
  Alert,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import Text from "../../components/home/CairoText";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import COLORS from "../../constants/colors";
import styles from "../../assets/styles/cart.styles";
import { useAuthStore } from "../../store/authStore";
import useCartStore from "../../store/cartStore";
import CartItem from "../../components/cart/CartItem";
import CartSummary from "../../components/cart/CartSummary";
import useGoToProduct from "../../hooks/useGoToProduct";
import {useSettings} from "../../store/settingsStore";

// السلة: المنتجات بتتسكرول، والمجموع + التوصيل + الإجمالي + زرار الطلب ثابتين تحت
export default function CartScreen() {
  const token = useAuthStore((s) => s.token);
  const router = useRouter();
  const goToProduct = useGoToProduct();
  const checkingOrders = useRef(false);
  const startCheckout = async () => {
    if (checkingOrders.current) return;
    checkingOrders.current = true;
    try {
      await useSettings.getState().refresh();
      const {settings,error} = useSettings.getState();
      if (error || typeof settings?.acceptingOrders !== "boolean") {
        Alert.alert("تعذر التحقق من استقبال الطلبات، حاول مرة أخرى");
        return;
      }
      if (!settings.acceptingOrders) {
        Alert.alert("استقبال الطلبات متوقف مؤقتاً");
        return;
      }
      router.push("/checkout");
    } finally { checkingOrders.current = false; }
  };

  const { items, count, subtotal, deliveryFee, total, loading, loaded, error } = useCartStore();
  const { fetch, setQuantity, remove } = useCartStore.getState();

  const handleQuantity = useCallback(async (item, quantity) => {
    const result = await setQuantity(item.product, quantity);
    if (!result.ok) Alert.alert("تنبيه", result.message);
  }, []);

  const handleRemove = useCallback((item) => {
    Alert.alert("حذف من السلة", `هل تريد حذف "${item.name}" من السلة؟`, [
      { text: "إلغاء", style: "cancel" },
      { text: "حذف", style: "destructive", onPress: () => remove(item.product) },
    ]);
  }, []);

  const renderItem = useCallback(
    ({ item }) => (
      <CartItem
        item={item}
        onChangeQuantity={handleQuantity}
        onRemove={handleRemove}
        onPress={(i) =>
          goToProduct({ _id: i.product, name: i.name, category: i.category, price: i.price,
            discount: i.discount, finalPrice: i.unitPrice, image: i.image, unit: i.unit })
        }
      />
    ),
    [handleQuantity, handleRemove],
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>سلة التسوق</Text>
        {!!error && <Text style={{color:COLORS.danger,textAlign:"center"}} onPress={fetch}>{error} — اضغط لإعادة المحاولة</Text>}
        {count > 0 && (
          <Text style={styles.subtitle}>
            {count} {count === 1 ? "منتج" : count === 2 ? "منتجان" : count <= 10 ? "منتجات" : "منتج"}
          </Text>
        )}
      </View>

      {!loaded && loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.product}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={loading && loaded}
              onRefresh={fetch}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <View style={styles.emptyIcon}>
                <Ionicons name="cart-outline" size={44} color={COLORS.primary} />
              </View>
              <Text style={styles.emptyTitle}>السلة فاضية</Text>
              <Text style={styles.emptyText}>أضف منتجات من الرئيسية وابدأ التسوق</Text>
            </View>
          }
        />
      )}

      {count > 0 && (
        <View style={styles.footer}>
          {token ? <CartSummary subtotal={subtotal} deliveryFee={deliveryFee} total={total} /> : <Text style={{textAlign:"right",marginBottom:10,color:COLORS.primary,fontWeight:"800"}}>المجموع: {subtotal.toFixed(2)} ج.م — رسوم التوصيل النهائية عند المراجعة</Text>}
          <TouchableOpacity
            style={styles.orderButton}
            activeOpacity={0.85}
            onPress={startCheckout}
          >
            <Text style={styles.orderButtonText}>إتمام الطلب</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
