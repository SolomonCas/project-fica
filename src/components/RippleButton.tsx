import { Pressable, type StyleProp, type ViewStyle, Platform } from "react-native";
import type { ReactNode } from "react";
import { useTheme } from "../hooks/useTheme";

type Props = {
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  disabled?: boolean;
  rippleColor?: string;
  borderless?: boolean;
};

export default function RippleButton({
  onPress,
  style,
  children,
  disabled,
  rippleColor,
  borderless = false,
}: Props) {
  const { Colors } = useTheme();
  const ripple = rippleColor ?? Colors.primary + "33";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      android_ripple={{ color: ripple, borderless, foreground: borderless }}
      style={({ pressed }) => [
        style,
        Platform.OS === "ios" && pressed && { opacity: 0.6 },
        disabled && { opacity: 0.4 },
      ]}
    >
      {children}
    </Pressable>
  );
}
