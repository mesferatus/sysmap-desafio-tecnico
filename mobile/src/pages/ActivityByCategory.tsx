import { useEffect, useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Calendar, CaretDown, CaretLeft, LockKey, Users } from 'phosphor-react-native';
import { THEME } from '../assets/THEME';
import { HomeStackParamList } from '../routes/types';
import useAppContext from '../hooks/useAppContext';
import { Activity } from '../types/models';
import CategoryPhoto from '../components/CategoryPhoto/CategoryPhoto';

type Nav = StackNavigationProp<HomeStackParamList, 'ActivityByCategory'>;
type Route = RouteProp<HomeStackParamList, 'ActivityByCategory'>;

const defaultCover = require('../assets/images/activity-cover.png');

function ActivityCard({ item, onPress }: { item: Activity; onPress: () => void }) {
    const scheduledDate = new Date(item.scheduledDate);
    const [imageFailed, setImageFailed] = useState(false);

    return (
        <Pressable style={styles.card} onPress={onPress}>
            <View style={styles.cardImageWrap}>
                <Image
                    source={!imageFailed && item.image ? { uri: item.image } : defaultCover}
                    style={styles.cardImage}
                    onError={() => setImageFailed(true)}
                />
                {item.visibility === 'private' && (
                    <View style={styles.lockBadge}>
                        <LockKey size={16} color="#fff" weight="bold" />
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

export default function ActivityByCategory() {
    const navigation = useNavigation<Nav>();
    const route = useRoute<Route>();
    const { auth: { user }, activity: { activities, categories, loadActivities, loadCategories } } = useAppContext();

    const initialId = route.params?.typeId ?? user?.preferences?.[0] ?? '';
    const [selectedId, setSelectedId] = useState(initialId);
    const [showOwn, setShowOwn] = useState(true);

    useEffect(() => {
        loadCategories().catch(() => {});
        loadActivities().catch(() => {});
    }, []);

    const selectedCategory = categories.find(c => c.id === selectedId);
    const filtered = (arr: Activity[]) => selectedId ? arr.filter(a => a.typeId === selectedId) : arr;
    const myActivities = filtered(activities.filter(a => a.organizerId === user?.id));
    const communityActivities = filtered(activities.filter(a => a.organizerId !== user?.id));

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            <View style={styles.header}>
                <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
                    <CaretLeft size={22} color="#171717" />
                </Pressable>
                <Text style={styles.headerTitle}>
                    {selectedCategory?.name ?? 'Atividades'}
                </Text>
                <View style={{ width: 22 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.section}>CATEGORIAS</Text>
                <FlatList
                    horizontal
                    data={categories}
                    keyExtractor={c => c.id}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chips}
                    renderItem={({ item }) => {
                        const selected = item.id === selectedId;
                        return (
                            <Pressable style={styles.catItem} onPress={() => setSelectedId(item.id)}>
                                <View style={[styles.catCircle, selected && styles.catCircleSelected]}>
                                    <CategoryPhoto category={item} style={styles.catImage} />
                                </View>
                                <Text style={styles.catName}>{item.name}</Text>
                            </Pressable>
                        );
                    }}
                />

                <Pressable style={styles.sectionRow} onPress={() => setShowOwn(v => !v)}>
                    <Text style={styles.section}>SUAS ATIVIDADES</Text>
                    <CaretDown size={18} color="#171717" style={{ transform: [{ rotate: showOwn ? '0deg' : '-90deg' }] }} />
                </Pressable>
                {showOwn && (
                    myActivities.length > 0
                        ? myActivities.map(item => (
                            <ActivityCard
                                key={item.id}
                                item={item}
                                onPress={() => navigation.navigate('ActivityDetail', { activityId: item.id })}
                            />
                        ))
                        : <Text style={styles.empty}>Nenhuma atividade sua nesta categoria.</Text>
                )}

                <Text style={[styles.section, { marginTop: 12 }]}>ATIVIDADES DA COMUNIDADE</Text>
                {communityActivities.length > 0
                    ? communityActivities.map(item => (
                        <ActivityCard
                            key={item.id}
                            item={item}
                            onPress={() => navigation.navigate('ActivityDetail', { activityId: item.id })}
                        />
                    ))
                    : <Text style={styles.empty}>Nenhuma atividade disponivel.</Text>}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#fff' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        fontFamily: THEME.FONTS.bebasNeue,
        fontSize: 22,
        color: '#171717',
    },
    scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },
    sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    section: { fontFamily: THEME.FONTS.bebasNeue, fontSize: 22, color: '#171717', marginBottom: 14 },
    chips: { paddingBottom: 20, gap: 8 },
    catItem: { alignItems: 'center', width: 72, marginRight: 4 },
    catCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        overflow: 'hidden',
        backgroundColor: '#E8F5E9',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    catCircleSelected: { borderColor: THEME.COLORS.primary },
    catImage: { width: 64, height: 64 },
    catName: { fontSize: 11, color: '#171717', marginTop: 5, textAlign: 'center' },
    card: { marginBottom: 20 },
    cardImageWrap: { width: '100%', height: 170, borderRadius: 8, overflow: 'hidden', backgroundColor: '#eee' },
    cardImage: { width: '100%', height: '100%', resizeMode: 'cover' },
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
    cardTitle: { fontSize: 14, fontFamily: THEME.FONTS.dmSans.medium, color: '#171717', marginTop: 10 },
    cardMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
    cardMeta: { fontSize: 12, color: '#737373' },
    cardSeparator: { fontSize: 12, color: '#737373', marginHorizontal: 2 },
    empty: { color: '#A1A1A1', fontSize: 14, marginBottom: 16 },
});
