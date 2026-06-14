import { StyleSheet, Text, View } from 'react-native';
import { THEME } from '../../assets/THEME';

export default function EmptyState({ message }: { message: string }) {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>{message}</Text>
        </View>
    );
}
const styles = StyleSheet.create({
    container: { paddingVertical: 32, alignItems: 'center' },
    text: { color: THEME.COLORS.textMuted, fontSize: 14 },
});
