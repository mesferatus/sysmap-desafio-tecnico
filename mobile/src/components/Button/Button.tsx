

import { Pressable, PressableProps, PressableStateCallbackType, StyleSheet, Text, View } from 'react-native';
import { THEME } from '../../assets/THEME';

interface ButtonProps extends PressableProps {
  children: React.ReactNode;
}

export default function Button({ children, style, ...rest }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={typeof children === 'string' ? children : rest.accessibilityLabel}
      style={(state: PressableStateCallbackType) => {
        const externalStyle = typeof style === 'function' ? style(state) : style;
        return [
          styles.button,
          state.pressed && styles.buttonPressed,
          externalStyle,
        ];
      }}
      {...rest}
    >
      <Text
        style={styles.buttonText}
      >
        {children}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "85%",
    height: 44,
    backgroundColor: '#00BC7D',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    borderRadius: 4,
    marginTop: 35,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    lineHeight: 24,
    fontFamily: THEME.FONTS.dmSans.bold,
  }
});
