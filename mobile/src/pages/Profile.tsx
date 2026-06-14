import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import {
    Calendar, CaretDown, CaretLeft, LockKey, Medal,
    PencilSimple, SignOut, Users,
} from 'phosphor-react-native';
import { useState } from 'react';
import { THEME } from '../assets/THEME';
import { HomeStackParamList } from '../routes/types';
import useAppContext from '../hooks/useAppContext';
import { Activity } from '../types/models';

type Nav = StackNavigationProp<HomeStackParamList, 'Profile'>;

const defaultAvatar = require('../assets/images/default-avatar.png');
const defaultCover = require('../assets/images/activity-cover.png');
const profileTrophies = require('../assets/images/profile-trophies.png');
const achievementMedal = require('../assets/images/profile-medal-outline.png');

function ActivityCard({ activity, onPress }: { activity: Activity; onPress: () => void }) {
    const scheduledDate = new Date(activity.scheduledDate);
    const [imageFailed, setImageFailed] = useState(false);

    return (
        <Pressable style={styles.card} onPress={onPress}>
            <View style={styles.cardImgWrap}>
                <Image
                    source={!imageFailed && activity.image ? { uri: activity.image } : defaultCover}
                    style={styles.cardImg}
                    onError={() => setImageFailed(true)}
                />
                {activity.visibility === 'private' && (
                    <View style={styles.lockBadge}>
                        <LockKey size={16} color="#fff" weight="bold" />
                    </View>
                )}
            </View>
            <Text style={styles.cardTitle} numberOfLines={1}>{activity.title}</Text>
            <View style={styles.cardMetaRow}>
                <Calendar size={14} color={THEME.COLORS.primary} weight="regular" />
                <Text style={styles.cardMeta}>
                    {scheduledDate.toLocaleDateString('pt-BR')}{' '}
                    {scheduledDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <Text style={styles.cardSeparator}>|</Text>
                <Users size={14} color={THEME.COLORS.primary} weight="regular" />
                <Text style={styles.cardMeta}>{activity.participants?.length ?? 0}</Text>
            </View>
        </Pressable>
    );
}

export default function Profile() {
    const navigation = useNavigation<Nav>();
    const { auth: { user, logout }, activity: { activities } } = useAppContext();
    const [showOwn, setShowOwn] = useState(true);
    const [showAchievements, setShowAchievements] = useState(false);

    const myActivities = activities.filter(a => a.organizerId === user?.id);
    const history = activities.filter(
        a => a.status === 'finished' && a.participants?.some(p => p.userId === user?.id),
    );

    const xp = user?.xp ?? 0;
    const level = user?.level ?? 1;
    const nextXp = level * 50;
    const progress = Math.min(xp / nextXp, 1);
    const unlocked = user?.achievements?.filter(a => a.unlocked !== false) ?? [];

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            <View style={styles.hero}>
                <View style={styles.heroNav}>
                    <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
                        <CaretLeft size={22} color="#171717" />
                    </Pressable>
                    <Text pointerEvents="none" style={styles.heroTitle}>PERFIL</Text>
                    <View style={styles.heroIcons}>
                        <Pressable onPress={() => navigation.navigate('EditProfile')} hitSlop={10}>
                            <PencilSimple size={20} color="#171717" />
                        </Pressable>
                        <Pressable onPress={logout} hitSlop={10} style={{ marginLeft: 18 }}>
                            <SignOut size={20} color="#171717" />
                        </Pressable>
                    </View>
                </View>
                <Image
                    source={user?.avatar ? { uri: user.avatar } : defaultAvatar}
                    style={styles.avatar}
                />
                <Text style={styles.userName}>{user?.name}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                {showAchievements ? (
                    <Pressable style={styles.achievementsCard} onPress={() => setShowAchievements(false)}>
                        <View style={styles.achievementsRow}>
                            {(unlocked.length ? unlocked : [{
                                id: 'first-activity',
                                title: 'Primeira conquista',
                                description: 'Crie ou participe de atividades para desbloquear medalhas.',
                            }]).map(a => (
                                <View key={a.id} style={styles.medalWrap}>
                                    <View style={styles.medalCircle}>
                                        <Image source={achievementMedal} style={styles.achievementIcon} />
                                    </View>
                                    <Text style={styles.medalLabel}>{a.description || a.title}</Text>
                                </View>
                            ))}
                        </View>
                    </Pressable>
                ) : (
                    <Pressable style={styles.xpCard} onPress={() => setShowAchievements(true)}>
                        <View style={styles.xpRow}>
                            <View style={styles.xpLeft}>
                                <Medal size={24} color="#171717" weight="regular" />
                                <Text style={styles.xpSubLabel}>Seu nível é</Text>
                                <Text style={styles.xpLevel}>{level}</Text>
                                <Text style={styles.xpNextLabel}>Pontos para o próximo nível</Text>
                                <View style={styles.xpBarWrap}>
                                    <View style={[styles.xpBarFill, { width: `${progress * 100}%` as any }]} />
                                </View>
                            </View>
                            <View style={styles.trophyRow}>
                                <Image source={profileTrophies} style={styles.trophySet} />
                            </View>
                        </View>
                        <Text style={styles.xpPoints}>{xp}/{nextXp} pts</Text>
                    </Pressable>
                )}

                <Pressable style={styles.sectionRow} onPress={() => setShowOwn(v => !v)}>
                    <Text style={styles.section}>SUAS ATIVIDADES</Text>
                    <CaretDown size={18} color="#171717" />
                </Pressable>

                {showOwn && (
                    myActivities.length > 0
                        ? myActivities.map(a => (
                            <ActivityCard
                                key={a.id}
                                activity={a}
                                onPress={() => navigation.navigate('ActivityDetail', { activityId: a.id })}
                            />
                        ))
                        : <Text style={styles.empty}>Nenhuma atividade criada.</Text>
                )}

                <Text style={[styles.section, { marginTop: 8 }]}>HISTÓRICO DE ATIVIDADES</Text>
                {history.length > 0
                    ? history.map(a => (
                        <ActivityCard
                            key={a.id}
                            activity={a}
                            onPress={() => navigation.navigate('ActivityDetail', { activityId: a.id })}
                        />
                    ))
                    : <Text style={styles.empty}>Nenhuma atividade no histórico.</Text>}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#F5F5F5' },
    hero: {
        backgroundColor: THEME.COLORS.primary,
        paddingBottom: 24,
        alignItems: 'center',
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        overflow: 'hidden',
    },
    heroNav: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        width: '100%', paddingHorizontal: 16, paddingVertical: 14,
    },
    heroTitle: {
        position: 'absolute',
        left: 0,
        right: 0,
        textAlign: 'center',
        fontFamily: THEME.FONTS.bebasNeue,
        fontSize: 22,
        color: '#171717',
        letterSpacing: 0.5,
    },
    heroIcons: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 76, height: 76, borderRadius: 38, borderWidth: 2, borderColor: '#fff', marginTop: 4 },
    userName: { fontFamily: THEME.FONTS.dmSans.bold, fontSize: 20, color: '#171717', marginTop: 10 },
    scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },
    achievementsCard: {
        backgroundColor: '#F0F0F0', borderRadius: 12,
        padding: 20, marginBottom: 20,
    },
    achievementsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, justifyContent: 'flex-start' },
    medalWrap: { alignItems: 'center', width: 100 },
    medalCircle: {
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: '#E0E0E0',
        alignItems: 'center', justifyContent: 'center',
    },
    achievementIcon: { width: 44, height: 44, resizeMode: 'contain' },
    medalLabel: { fontSize: 11, color: '#404040', textAlign: 'center', marginTop: 6, lineHeight: 14 },
    xpCard: {
        backgroundColor: '#fff', borderRadius: 8,
        padding: 16, marginBottom: 20, elevation: 1,
    },
    xpRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    xpLeft: { flex: 1 },
    xpSubLabel: { fontSize: 12, color: '#737373', marginTop: 4 },
    xpLevel: { fontSize: 32, fontFamily: THEME.FONTS.dmSans.bold, color: '#171717' },
    xpNextLabel: { fontSize: 11, color: '#737373', marginTop: 4 },
    xpBarWrap: { height: 8, backgroundColor: '#E5E5E5', borderRadius: 4, marginTop: 6, width: 160 },
    xpBarFill: { height: 8, backgroundColor: THEME.COLORS.primary, borderRadius: 4 },
    xpPoints: { fontSize: 12, color: '#737373', textAlign: 'right', marginTop: 4 },
    trophyRow: { alignItems: 'center', paddingTop: 8 },
    trophySet: { width: 132, height: 64, resizeMode: 'contain' },
    sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    section: { fontFamily: THEME.FONTS.bebasNeue, fontSize: 22, color: '#171717', letterSpacing: 0.3, marginBottom: 14 },
    card: { marginBottom: 20 },
    cardImgWrap: { width: '100%', height: 170, borderRadius: 8, overflow: 'hidden', backgroundColor: '#eee' },
    cardImg: { width: '100%', height: '100%', resizeMode: 'cover' },
    lockBadge: {
        position: 'absolute', top: 10, left: 10,
        width: 32, height: 32, borderRadius: 16,
        backgroundColor: THEME.COLORS.primary, alignItems: 'center', justifyContent: 'center',
    },
    cardTitle: { fontSize: 14, fontFamily: THEME.FONTS.dmSans.medium, color: '#171717', marginTop: 10 },
    cardMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
    cardMeta: { fontSize: 12, color: '#737373' },
    cardSeparator: { fontSize: 12, color: '#737373', marginHorizontal: 4 },
    empty: { color: '#A1A1A1', fontSize: 14, marginBottom: 20 },
});
