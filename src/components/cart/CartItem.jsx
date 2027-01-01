import React, { memo } from "react";
import { View, Image, TouchableOpacity } from "react-native";
import Text from "../home/CairoText";
import { Ionicons } from "@expo/vector-icons";
import COLORS from "../../constants/colors";
import styles from "../../assets/styles/cart.styles";
import {imageUrl} from "../../utils/catalog";
import { money } from "../../utils/format";


// كارت منتج في السلة: صورة (يمين) + اسم + سعر الوحدة + خصم + عداد بالوحدة + إجمالي المنتج
function CartItem({ item, onChangeQuantity, onRemove, onPress }) {
  const hasDiscount = item.discount > 0 && item.unitPrice < item.price;
  const unit = item.unit ? ` / ${item.unit}` : "";
  const min = item.minimumQuantity ?? 1;
  const max = item.stockMode === "stock" ? Math.min(item.maximumQuantity ?? 20,item.stock) : item.maximumQuantity ?? 20;

  return (
    <TouchableOpacity style={styles.item} activeOpacity={0.9} onPress={() => onPress?.(item)}>
      {item.image ? (
        <Image source={{ uri: imageUrl(item.image) }} style={styles.itemImage} />
      ) : (
        <View style={styles.itemImage} />
      )}

      <View style={styles.itemBody}>
        <View style={styles.itemTopRow}>
          <Text style={styles.itemName} numberOfLines={1}>
            {item.name}
          </Text>
          <TouchableOpacity
            style={styles.trashButton}
            onPress={() => onRemove(item)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="trash-outline" size={19} color={COLORS.danger} />
          </TouchableOpacity>
        </View>

        <View style={styles.unitPriceRow}>
          <Text style={styles.unitPrice}>
            {money(item.unitPrice)}
            {unit}
          </Text>
          {hasDiscount && (
            <>
              <Text style={styles.oldPrice}>{item.price.toFixed(2)}</Text>
              <View style={styles.discountChip}>
                <Text style={styles.discountChipText}>-{Math.round(Number(item.discount))}%</Text>
              </View>
            </>
          )}
        </View>

        <View style={styles.itemBottomRow}>
          <Text style={styles.lineTotal}>{money(item.lineTotal ?? item.unitPrice * item.quantity)}</Text>

          <View style={styles.stepper}>
            <TouchableOpacity
              style={styles.stepperButton}
              onPress={() => onChangeQuantity(item, Math.max(min, item.quantity - 1))}
              disabled={item.quantity <= min}
            >
              <Ionicons
                name="remove"
                size={18}
                color={item.quantity <= min ? COLORS.border : COLORS.textDark}
              />
            </TouchableOpacity>
            <Text style={styles.stepperValue}>
              {item.quantity}
              {item.unit ? ` ${item.unit}` : ""}
            </Text>
            <TouchableOpacity
              style={styles.stepperButton}
              onPress={() => onChangeQuantity(item, Math.min(max, item.quantity + 1))}
              disabled={item.quantity >= max}
            >
              <Ionicons
                name="add"
                size={18}
                color={item.quantity >= max ? COLORS.border : COLORS.textDark}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default memo(CartItem);
