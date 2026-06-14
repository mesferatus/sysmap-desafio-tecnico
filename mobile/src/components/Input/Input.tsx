import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View, ViewProps } from "react-native"
import { THEME } from "../../assets/THEME";

interface InputProps extends ViewProps {
    children: React.ReactElement<InputLabelProps | InputTextInputProps | InputErrorMessageProps>
    | React.ReactElement<InputLabelProps | InputTextInputProps | InputErrorMessageProps>[];
    isError?: boolean;
}

function InputRoot({ children, isError, ...rest }: InputProps) {
    return (
        <View
            {...rest}
        >
            {
                React.Children.map(children, child => {
                    if (React.isValidElement(child)) {
                        return React.cloneElement(child, { isError })
                    }
                    return child;
                })
            }
        </View>
    )
}

interface InputLabelProps {
    children: React.ReactNode;
    isError?: boolean;
    required?: boolean;
}


function InputLabel({ isError, required, children }: InputLabelProps) {

    return (
        <Text style={[
            styles.label,
            isError && styles.labelError
        ]}>
            {children}
            {required && <Text style={styles.required}> *</Text>}
        </Text>
    )

}

interface InputTextInputProps extends TextInputProps {
    isError?: boolean;
}

function InputTextInput({ isError, style, ...rest }: InputTextInputProps) {

    const [isFocused, setIsFocused] = useState(false);

    return (

        <TextInput
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholderTextColor={
                isError ? '#E7000B' : '#A1A1A1'
            }
            style={[
                styles.textInput,
                isFocused && styles.textInputFocused,
                isError && styles.textInputError,
                style,
            ]}
            {...rest}
        />
    )
}


interface InputErrorMessageProps {
    children: React.ReactNode;
    isError?: boolean;
}

function InputErrorMessage({ isError, children }: InputErrorMessageProps) {
    return (
        <View style={{ marginTop: 6 }}>
            {
                isError && (
                    <Text
                        style={[styles.label,styles.labelError]}
                        accessibilityLiveRegion="polite"
                    >
                        {children}
                    </Text>
                )
            }
        </View>
    )
}

export const Input = {
    Root: InputRoot,
    Label: InputLabel,
    TextInput: InputTextInput,
    ErrorMessage: InputErrorMessage,
}

const styles = StyleSheet.create({

    label: {
        color: '#404040',
        fontSize: 16,
        lineHeight: 20,
        fontFamily: THEME.FONTS.dmSans.semiBold,
    },
    labelError: {
        color: '#E7000B',
    },
    required: {
        color: '#E7000B',
    },
    textInput: {
        width: '100%',
        justifyContent: 'center',
        height: 56,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E5E5E5',
        borderRadius: 8,
        paddingLeft: 20,
        marginTop: 6,
        fontSize: 16,
        lineHeight: 24,
        fontFamily: THEME.FONTS.dmSans.regular,
        color: '#404040'
    },
    textInputFocused: {
        borderColor: '#D4D4D4',
    },
    textInputError: {
        borderColor: '#E7000B',
    }

});







