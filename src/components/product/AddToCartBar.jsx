import React from "react";
import { View, TouchableOpacity } from "react-native";
import Text from "../home/CairoText";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import COLORS from "../../constants/colors";
import styles from "../../assets/styles/product.styles";


// الشريط الثابت تحت:
// السعر الإجمالي (في النص وبخط كبير) + زرار "أضف إلى السلة" (يمين) + العداد بوحدة المنتج (شمال)
// unitPrice = سعر الوحدة بعد الخصم، والإجمالي = unitPrice × الكمية
export default function AddToCartBar({
  quantity,
  onChangeQuantity,
  onAddToCart,
  unit,
  unitPrice, min=1, max=20, disabled=false, buttonRef,
}) {
  const insets = useSafeAreaInsets();
  const total =
    unitPrice != null ? Math.round(unitPrice * quantity * 100) / 100 : null;

  return (
    <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
      {total !== null && (
        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>السعر الإجمالي</Text>
          <Text style={styles.totalValue}>{total.toFixed(2)} ج.م</Text>
        </View>
      )}

      <View style={styles.actionRow}>
        <TouchableOpacity
          ref={buttonRef}
          style={[styles.addButton,disabled&&{opacity:.45}]}
          disabled={disabled}
          activeOpacity={0.85}
          onPress={onAddToCart}
        >
          <Text style={styles.addButtonText}>{disabled?"غير متوفر":"أضف إلى السلة"}</Text>
        </TouchableOpacity>

        <View style={styles.stepper}>
          <TouchableOpacity
            style={styles.stepperButton}
            onPress={() => onChangeQuantity(Math.max(min, quantity - 1))}
          >
            <Ionicons name="remove" size={20} color={COLORS.textDark} />
          </TouchableOpacity>
          <Text style={styles.stepperValue}>
            {quantity}
            {unit ? ` ${unit}` : ""}
          </Text>
          <TouchableOpacity
            style={styles.stepperButton}
            onPress={() => onChangeQuantity(Math.min(max, quantity + 1))}
          >
            <Ionicons name="add" size={20} color={COLORS.textDark} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.featuresRow}>
        <View style={styles.feature}>
          <Ionicons name="leaf" size={16} color={COLORS.primary} />
          <Text style={styles.featureText}>طازجة يومياً</Text>
        </View>
        <View style={styles.feature}>
          <Ionicons name="leaf" size={16} color={COLORS.primary} />
          <Text style={styles.featureText}>من المزرعة مباشرة</Text>
        </View>
      </View>
    </View>
  );
}
