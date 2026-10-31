import React, { ReactNode, useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { tokens } from '../lib/tokens';

interface InputProps extends TextInputProps {
  label?: string;
  icon?: ReactNode;
  error?: string;
  helperText?: string;
  containerStyle?: ViewStyle;
}

export function Input({
  label,
  icon,
  error,
  helperText,
  secureTextEntry,
  containerStyle,
  style,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordHidden, setIsPasswordHidden] = useState(secureTextEntry);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label && (
        <Text
          style={[
            styles.label,
            {
              color: error
                ? tokens.colors.coralInk
                : isFocused
                ? tokens.colors.brand
                : tokens.colors.ink,
            },
          ]}
        >
          {label}
        </Text>
      )}

      <View
        style={[
          styles.container,
          {
            borderColor: error
              ? tokens.colors.coralInk
              : isFocused
              ? tokens.colors.brand
              : tokens.colors.sand,
            borderWidth: isFocused ? 2 : 1,
          },
        ]}
      >
        {icon && <View style={styles.iconContainer}>{icon}</View>}

        <TextInput
          placeholderTextColor={tokens.colors.faint}
          secureTextEntry={isPasswordHidden}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            {
              paddingLeft: icon ? 10 : 16,
              paddingRight: secureTextEntry ? 44 : 16,
            },
            style,
          ]}
          {...props}
        />

        {secureTextEntry && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setIsPasswordHidden(!isPasswordHidden)}
            style={styles.eyeButton}
          >
            {isPasswordHidden ? (
              <Eye size={20} color={tokens.colors.faint} strokeWidth={1.8} />
            ) : (
              <EyeOff size={20} color={tokens.colors.faint} strokeWidth={1.8} />
            )}
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    fontFamily: tokens.typography.interSemiBold,
  },
  container: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
  },
  iconContainer: {
    paddingLeft: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: tokens.colors.ink,
    fontFamily: tokens.typography.interRegular,
  },
  eyeButton: {
    position: 'absolute',
    right: 14,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 12,
    color: tokens.colors.coralInk,
    marginTop: 4,
    fontFamily: tokens.typography.interRegular,
  },
  helperText: {
    fontSize: 12,
    color: tokens.colors.muted,
    marginTop: 4,
    fontFamily: tokens.typography.interRegular,
  },
});

export default Input;
