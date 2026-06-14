import { useEffect, useState } from 'react';
import {
    FlatList, Image, Pressable, RefreshControl,
    ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Calendar, LockKey, Plus, Star, Users } from 'phosphor-react-native';
import { THEME } from '../assets/THEME';
import { HomeStackParamList } from '../routes/types';
import useAppContext from '../hooks/useAppContext';
import { Activity } from '../types/models';
import CategoryPhoto from '../components/CategoryPhoto/CategoryPhoto';

const defaultAvatar = require('../assets/images/default-avatar.png');
const defaultCover = require('../assets/images/activity-cover.png');

type Nav = StackNavigationProp<HomeStackParamList, 'Home'>;

function ActivityCard({ item, onPress }: { item: Activity; onPress: () => void }) {
    const scheduledDate = new Date(item.scheduledDate);
    const [imageFailed, setImageFailed] = useState(false);

    return (
        <Pressable
            style={styles.card}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={`Abrir atividade ${item.title}`}
        >
            <View style={styles.cardImageWrap}>
	                <Image
	                    source={!imageFailed && item.image ? { uri: item.image } : defaultCover}
	                    style={styles.cardImage}
                        onError={() => setImageFailed(true)}
                        accessibilityRole="image"
                        accessibilityLabel={`Foto da atividade ${item.title}`}
	                />
                {item.visibility === 'private' && (
                    <View style={styles.lockBadge}>
                        <LockKey size={16} color="#FFFFFF" weight="bold" />
                    </View>
                )}
            </View>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
            <View style={styles.cardMetaRow}>
                <Calendar size={14} color={THEME.COLORS.primary} weight="regular" />
                <Text style={styles.cardMeta}>
                    {scheduledDate.toLocaleDateString('pt-BR')}{' '}
                    {scheduledDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <Text style={styles.cardSeparator}>|</Text>
                <Users size={14} color={THEME.COLORS.primary} weight="regular" />
                <Text style={styles.cardMeta}>{item.participants?.length ?? 0}</Text>
            </View>
        </Pressable>
    );
}

export default function Home() {
    const navigation = useNavigation<Nav>();
    const {
        auth: { user },
        activity: { activities, categories, loadActivities, loadCategories },
    } = useAppContext();
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadCategories().catch(() => {});
        loadActivities().catch(() => {});
    }, []);

    useEffect(() => {
        if (user && Array.isArray(user.preferences) && user.preferences.length === 0) {
            navigation.navigate('Preferences', { onboarding: true });
        }
    }, [user, navigation]);

    const preferenceMatches = user?.preferences?.length
        ? activities.filter(a => user.preferences.includes(a.typeId))
        : activities;
    const recommended = (preferenceMatches.length ? preferenceMatches : activities).slice(0, 5);

    async function onRefresh() {
        setRefreshing(true);
        try { await Promise.all([loadCategories(), loadActivities()]); }
        finally { setRefreshing(false); }
    }

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            <View style={styles.header}>
	                <View pointerEvents="none" style={styles.headerBlob} accessibilityElementsHidden importantForAccessibility="no" />
	                <View pointerEvents="none" style={styles.headerBlobSmall} accessibilityElementsHidden importantForAccessibility="no" />
                <View style={styles.headerContent}>
                    <Text style={styles.greeting}>Olá, Seja Bem Vindo</Text>
                    <Text style={styles.name}>{user?.name?.split(' ')[0] ?? 'Atleta'}!</Text>
                </View>
                <View style={styles.headerRight}>
                    <View style={styles.levelBadge}>
                        <Star size={17} color="#FACC15" weight="fill" />
                        <Text style={styles.levelText}>{user?.level ?? 1}</Text>
                    </View>
	                    <Pressable
                            onPress={() => navigation.navigate('Profile')}
                            accessibilityRole="button"
                            accessibilityLabel={`Abrir perfil de ${user?.name ?? 'atleta'}`}
                        >
	                        <Image
	                            source={user?.avatar ? { uri: user.avatar } : defaultAvatar}
	                            style={styles.avatar}
                                accessibilityRole="image"
                                accessibilityLabel={`Foto de perfil de ${user?.name ?? 'atleta'}`}
	                        />
	                    </Pressable>
                </View>
            </View>

            <ScrollView
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[THEME.COLORS.primary]} />}
                contentContainerStyle={styles.scroll}
            >
                <View style={styles.sectionRow}>
                    <Text style={styles.section}>SUAS RECOMENDAÇÕES</Text>
	                    <Pressable
                            onPress={() => navigation.navigate('ActivityByCategory')}
                            accessibilityRole="button"
                            accessibilityLabel="Ver mais atividades"
                        >
                        <Text style={styles.seeMore}>VER MAIS</Text>
                    </Pressable>
                </View>

                {recommended.length > 0
                    ? recommended.map(item => (
                        <ActivityCard
                            key={item.id}
                            item={item}
                            onPress={() => navigation.navigate('ActivityDetail', { activityId: item.id })}
                        />
                    ))
                    : <Text style={styles.empty}>Nenhuma atividade encontrada.</Text>}

                <Text style={[styles.section, { marginTop: 28 }]}>CATEGORIAS</Text>
                <FlatList
                    horizontal
                    data={categories}
                    keyExtractor={c => c.id}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.catList}
                    renderItem={({ item }) => (
	                        <Pressable
	                            style={styles.catItem}
	                            onPress={() => navigation.navigate('ActivityByCategory', { typeId: item.id, typeName: item.name })}
                                accessibilityRole="button"
                                accessibilityLabel={`Ver atividades da categoria ${item.name}`}
	                        >
                            <View style={styles.catCircle}>
                                <CategoryPhoto category={item} style={styles.catImage} />
                            </View>
                            <Text style={styles.catName} numberOfLines={1}>{item.name}</Text>
                        </Pressable>
                    )}
                />
            </ScrollView>

	            <Pressable
                    style={styles.fab}
                    onPress={() => navigation.navigate('CreateActivity')}
                    accessibilityRole="button"
                    accessibilityLabel="Adicionar atividade"
                >
                <Plus size={26} color="#fff" weight="bold" />
            </Pressable>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FFFFFF' },
    header: {
        backgroundColor: THEME.COLORS.primary,
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 28,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        overflow: 'hidden',
    },
    headerBlob: {
        position: 'absolute',
        top: -60,
        left: -60,
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: 'rgba(255,255,255,0.15)',
        zIndex: 0,
    },
    headerBlobSmall: {
        position: 'absolute',
        top: -18,
        left: -18,
        width: 82,
        height: 82,
        borderRadius: 41,
        backgroundColor: 'rgba(255,255,255,0.12)',
        zIndex: 0,
    },
    headerContent: { zIndex: 1 },
    greeting: { fontSize: 12, color: '#fff', fontFamily: THEME.FONTS.dmSans.regular },
    name: { fontSize: 24, fontFamily: THEME.FONTS.dmSans.bold, color: '#fff' },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10, zIndex: 1 },
    levelBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: 'transparent',
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 8,
        borderWidth: 1.5,
        borderColor: '#FFFFFF',
        minHeight: 30,
    },
    levelText: { color: '#FFFFFF', fontFamily: THEME.FONTS.dmSans.bold, fontSize: 14, lineHeight: 17 },
    avatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: '#fff' },
    scroll: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 100 },
    sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    section: {
        fontFamily: THEME.FONTS.bebasNeue,
        fontSize: 22,
        color: '#171717',
        letterSpacing: 0.3,
    },
    seeMore: { fontSize: 12, color: '#171717', fontFamily: THEME.FONTS.dmSans.semiBold },
    card: { marginBottom: 24 },
    cardImageWrap: { width: '100%', height: 170, borderRadius: 8, overflow: 'hidden', backgroundColor: '#eee' },
    cardImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    lockBadge: {
        position: 'absolute', top: 10, left: 10,
        width: 34, height: 34, borderRadius: 17,
        backgroundColor: THEME.COLORS.primary,
        alignItems: 'center', justifyContent: 'center',
    },
    cardTitle: {
        fontSize: 14,
        fontFamily: THEME.FONTS.dmSans.medium,
        color: '#171717',
        marginTop: 10,
    },
    cardMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
    cardMeta: { fontSize: 12, color: '#737373' },
    cardSeparator: { fontSize: 12, color: '#737373', marginHorizontal: 4 },
    empty: { color: '#A1A1A1', fontSize: 14, textAlign: 'center', paddingVertical: 24 },
    catList: { paddingVertical: 4, gap: 8 },
    catItem: { alignItems: 'center', width: 68 },
    catCircle: {
        width: 58, height: 58, borderRadius: 29,
        backgroundColor: '#E8F5E9',
        overflow: 'hidden',
        alignItems: 'center', justifyContent: 'center',
    },
    catImage: { width: 58, height: 58, borderRadius: 29 },
    catName: { fontSize: 11, color: '#171717', marginTop: 5, textAlign: 'center' },
    fab: {
        position: 'absolute', right: 20, bottom: 28,
        width: 56, height: 56, borderRadius: 28,
        backgroundColor: THEME.COLORS.primary,
        alignItems: 'center', justifyContent: 'center',
        elevation: 6,
    },
});
