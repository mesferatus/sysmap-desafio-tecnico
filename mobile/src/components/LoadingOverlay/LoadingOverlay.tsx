import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { THEME } from '../../assets/THEME';

export default function LoadingOverlay() {
    return (
        <View style={styles.overlay}>
            <ActivityIndicator color={THEME.COLORS.primary} size="large" />
        </View>
    );
}
const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFill,
        backgroundColor: 'rgba(255,255,255,0.7)',
        alignItems: 'center', justifyContent: 'center',
    },
});
