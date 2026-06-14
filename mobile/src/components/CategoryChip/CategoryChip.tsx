import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Category } from '../../types/models';
import { THEME } from '../../assets/THEME';

interface Props {
    category: Category;
    selected?: boolean;
    onPress: () => void;
}

export default function CategoryChip({ category, selected, onPress }: Props) {
    return (
        <Pressable style={styles.item} onPress={onPress}>
            <View style={[styles.circle, selected && styles.circleSelected]}>
                <Text style={styles.emoji}>🏃</Text>
            </View>
            <Text style={[styles.name, selected && styles.nameSelected]} numberOfLines={1}>
                {category.name}
            </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    item: { alignItems: 'center', width: 68, marginRight: 12 },
    circle: {
        width: 56, height: 56, borderRadius: 28,
        backgroundColor: '#E8F5E9',
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: 'transparent',
    },
    circleSelected: { borderColor: THEME.COLORS.primary },
    emoji: { fontSize: 24 },
    name: { fontSize: 11, color: THEME.COLORS.text, marginTop: 4, textAlign: 'center' },
    nameSelected: { color: THEME.COLORS.primary, fontFamily: THEME.FONTS.dmSans.semiBold },
});
