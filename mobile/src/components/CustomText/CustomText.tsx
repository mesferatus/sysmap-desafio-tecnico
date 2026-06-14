

import { Text, TextProps, } from 'react-native';
import { styles } from './styles';

interface CustomTextProps extends TextProps {
    text?: string;
    children?: React.ReactNode;
}

export default function CustomText({ text, children, ...rest }: CustomTextProps) {
    return (
        <Text
            style={styles.text}
            {...rest}
        >
            {text || children}
        </Text>
    );
}