import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Calendar, LockKey, Users } from 'phosphor-react-native';
import { Activity } from '../../types/models';
import { THEME } from '../../assets/THEME';

const defaultCover = require('../../assets/images/activity-cover.png');

interface Props {
    activity: Activity;
    onPress: () => void;
}

export default function ActivityCard({ activity, onPress }: Props) {
    const isPrivate = activity.visibility === 'private';
    const scheduledDate = new Date(activity.scheduledDate);
    const [imageFailed, setImageFailed] = useState(false);

    return (
        <Pressable style={styles.card} onPress={onPress}>
            <View style={styles.imageWrap}>
                <Image
                    source={!imageFailed && activity.image ? { uri: activity.image } : defaultCover}
                    style={styles.image}
                    onError={() => setImageFailed(true)}
                />
                {isPrivate && (
                    <View style={styles.lockBadge}>
                        <LockKey size={16} color="#fff" weight="bold" />
                    </View>
                )}
            </View>
            <Text style={styles.title} numberOfLines={1}>{activity.title}</Text>
            <View style={styles.metaRow}>
                <Calendar size={14} color={THEME.COLORS.primary} weight="regular" />
                <Text style={styles.meta}>{scheduledDate.toLocaleDateString('pt-BR')}</Text>
                <Text style={styles.separator}>|</Text>
                <Users size={14} color={THEME.COLORS.primary} weight="regular" />
                <Text style={styles.meta}>{activity.participants?.length ?? 0}</Text>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: { marginBottom: 20, backgroundColor: '#fff', borderRadius: 8, elevation: 2 },
    imageWrap: { width: '100%', height: 160, borderRadius: 8, overflow: 'hidden' },
    image: { width: '100%', height: '100%', resizeMode: 'cover' },
    lockBadge: {
        position: 'absolute',
        top: 10,
        left: 10,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: THEME.COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 14,
        fontFamily: THEME.FONTS.dmSans.medium,
        color: THEME.COLORS.text,
        marginTop: 10,
        paddingHorizontal: 6,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
        paddingHorizontal: 6,
        marginBottom: 10,
    },
    meta: { fontSize: 12, color: THEME.COLORS.textMuted },
    separator: { fontSize: 12, color: THEME.COLORS.textMuted, marginHorizontal: 2 },
});
