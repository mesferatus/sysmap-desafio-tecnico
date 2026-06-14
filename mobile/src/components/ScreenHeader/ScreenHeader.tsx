import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CaretLeft } from 'phosphor-react-native';
import { THEME } from '../../assets/THEME';

interface Props {
    title: string;
    onBack?: () => void;
    rightElements?: React.ReactNode;
}

export default function ScreenHeader({ title, onBack, rightElements }: Props) {
    return (
        <View style={styles.header}>
            <View style={styles.row}>
                {onBack ? (
                    <Pressable onPress={onBack} hitSlop={10} style={styles.back}>
                        <CaretLeft size={22} color={THEME.COLORS.textWhite} />
                    </Pressable>
                ) : <View style={styles.back} />}
                <Text style={styles.title}>{title}</Text>
                <View style={styles.right}>{rightElements}</View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: { backgroundColor: THEME.COLORS.primary },
    row: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 16, paddingVertical: 14,
    },
    back: { width: 32 },
    title: {
        flex: 1, textAlign: 'center',
        fontFamily: THEME.FONTS.bebasNeue,
        fontSize: 22, color: THEME.COLORS.textWhite,
        letterSpacing: 0.5,
    },
    right: { width: 32, alignItems: 'flex-end' },
});
