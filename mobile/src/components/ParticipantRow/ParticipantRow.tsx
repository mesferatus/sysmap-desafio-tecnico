import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Heart, X } from 'phosphor-react-native';
import { Participant } from '../../types/models';
import { THEME } from '../../assets/THEME';
const defaultAvatar = require('../../assets/images/default-avatar.png');

interface Props {
    participant: Participant;
    canManage?: boolean;
    onApprove?: () => void;
    onReject?: () => void;
}

export default function ParticipantRow({ participant, canManage, onApprove, onReject }: Props) {
    return (
        <View style={styles.row}>
            <Image
                source={participant.avatar ? { uri: participant.avatar } : defaultAvatar}
                style={styles.avatar}
            />
            <Text style={styles.name} numberOfLines={1}>{participant.name}</Text>
            <View style={styles.actions}>
                {canManage && participant.status === 'pending' ? (
                    <>
                        <Pressable style={[styles.btn, styles.reject]} onPress={onReject}>
                            <X size={16} color="#fff" weight="regular" />
                        </Pressable>
                        <Pressable style={[styles.btn, styles.approve]} onPress={onApprove}>
                            <Heart size={16} color="#fff" weight="regular" />
                        </Pressable>
                    </>
                ) : canManage && participant.status !== 'pending' ? (
                    <View style={[styles.btn, participant.status === 'rejected' ? styles.reject : styles.approve]}>
                        {participant.status === 'rejected'
                            ? <X size={16} color="#fff" weight="regular" />
                            : <Heart size={16} color="#fff" weight="regular" />}
                    </View>
                ) : null}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12 },
    avatar: { width: 40, height: 40, borderRadius: 20 },
    name: { flex: 1, fontSize: 14, fontFamily: THEME.FONTS.dmSans.medium, color: THEME.COLORS.text },
    actions: { flexDirection: 'row', gap: 8 },
    btn: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
    approve: { backgroundColor: THEME.COLORS.primary },
    reject: { backgroundColor: THEME.COLORS.error },
});
