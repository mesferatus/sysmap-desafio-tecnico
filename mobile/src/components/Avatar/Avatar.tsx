import { Image, ImageStyle, StyleProp, StyleSheet, View } from 'react-native';
const defaultAvatar = require('../../assets/images/default-avatar.png');

interface Props {
    uri?: string;
    size?: number;
    style?: StyleProp<ImageStyle>;
}

export default function Avatar({ uri, size = 48, style }: Props) {
    return (
        <Image
            source={uri ? { uri } : defaultAvatar}
            style={[{ width: size, height: size, borderRadius: size / 2 }, style]}
        />
    );
}
