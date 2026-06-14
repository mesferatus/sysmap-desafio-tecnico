import { useEffect, useState } from 'react';
import {
    Alert, Image, Pressable, ScrollView,
    StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Calendar, CaretLeft, Heart, PencilSimple, Users, X } from 'phosphor-react-native';
import MapView, { Marker } from 'react-native-maps';
import Toast from 'react-native-toast-message';
import { THEME } from '../assets/THEME';
import { HomeStackParamList } from '../routes/types';
import useAppContext from '../hooks/useAppContext';
import Button from '../components/Button/Button';
import { Activity } from '../types/models';
import api, { getAuthHeaders } from '../api/api';
import { normalizeActivity } from '../utils/apiData';

type Nav = StackNavigationProp<HomeStackParamList, 'ActivityDetail'>;
type Route = RouteProp<HomeStackParamList, 'ActivityDetail'>;

const defaultCover = require('../assets/images/activity-cover.png');
const defaultAvatar = require('../assets/images/default-avatar.png');

export default function ActivityDetail() {
    const navigation = useNavigation<Nav>();
    const route = useRoute<Route>();
    const { activityId } = route.params;

    const {
        auth: { user, token },
        activity: { activities, loadActivities, subscribe, unsubscribe, approveParticipant, checkIn, conclude },
    } = useAppContext();

    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [participants, setParticipants] = useState<Activity['participants']>([]);
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => { loadActivities().catch(() => {}); }, []);

    const act: Activity | undefined = activities.find(a => a.id === activityId);

    useEffect(() => {
        if (!token || !act) return;
        api.get(`/activities/${act.id}/participants`, { headers: getAuthHeaders(token) })
            .then(({ data }) => setParticipants(normalizeActivity({ ...act, participants: data.value ?? data.participants ?? data }).participants))
            .catch(() => {});
    }, [act?.id, token]);

    if (!act) {
        return (
            <SafeAreaView style={styles.screen} edges={['top']}>
                <Pressable
                    style={styles.floatBack}
                    onPress={() => navigation.goBack()}
                    accessibilityRole="button"
                    accessibilityLabel="Voltar"
                >
                    <CaretLeft size={22} color="#171717" />
                </Pressable>
                <Text style={styles.notFound}>Atividade nao encontrada.</Text>
            </SafeAreaView>
        );
    }

    const activity = act;
    const activityWithParticipants = {
        ...activity,
        participants: participants.length ? participants : activity.participants,
    };

    const isOrganizer = activity.organizerId === user?.id;
    const now = new Date();
    const actDate = new Date(activity.scheduledDate);
    const isToday = actDate.toDateString() === now.toDateString();
    const isPast = actDate < now;
    const isFinished = activity.status === 'finished';
    const myPart = activityWithParticipants.participants?.find(p => p.userId === user?.id);
    const isApprovedParticipant = myPart?.status === 'approved' || myPart?.status === 'confirmed';
    const canManage = isOrganizer && !isPast && !isFinished;

    type ScreenState =
        | 'org_before'
        | 'org_finish'
        | 'org_finished'
        | 'part_before'
        | 'part_today'
        | 'part_finished';

    function getState(): ScreenState {
        if (isOrganizer) {
            if (isFinished) return 'org_finished';
            if (isPast || isToday) return 'org_finish';
            return 'org_before';
        }
        if (isFinished) return 'part_finished';
        if (isToday) return 'part_today';
        return 'part_before';
    }

    const state = getState();
    const metaStatus = activity.visibility === 'private' ? 'Privado' : 'Publico';

    async function doSubscribe() {
        setLoading(true);
        try {
            await subscribe(activity.id);
            await loadActivities();
            Toast.show({ type: 'success', text1: 'Inscricao realizada!' });
        } catch {
            Toast.show({ type: 'error', text1: 'Erro ao se inscrever' });
        } finally {
            setLoading(false);
        }
    }

    async function doUnsubscribe() {
        setLoading(true);
        try {
            await unsubscribe(activity.id);
            await loadActivities();
            Toast.show({ type: 'success', text1: 'Voce saiu da atividade' });
        } catch {
            Toast.show({ type: 'error', text1: 'Erro ao sair' });
        } finally {
            setLoading(false);
        }
    }

    async function doApprove(uid: string, approved: boolean) {
        try {
            await approveParticipant(activity.id, uid, approved);
            await loadActivities();
        } catch {
            Toast.show({ type: 'error', text1: 'Erro ao atualizar participante' });
        }
    }

    async function doCheckIn() {
        if (!code.trim()) {
            Toast.show({ type: 'error', text1: 'Informe o codigo' });
            return;
        }
        setLoading(true);
        try {
            await checkIn(activity.id, code.trim());
            await loadActivities();
            Toast.show({ type: 'success', text1: 'Presenca confirmada!' });
        } catch {
            Toast.show({ type: 'error', text1: 'Codigo invalido' });
        } finally {
            setLoading(false);
        }
    }

    async function doConclude() {
        Alert.alert('Finalizar atividade', 'Deseja finalizar?', [
            { text: 'Cancelar', style: 'cancel' },
            {
                text: 'Finalizar',
                onPress: async () => {
                    setLoading(true);
                    try {
                        await conclude(activity.id);
                        await loadActivities();
                        Toast.show({ type: 'success', text1: 'Atividade finalizada!' });
                    } catch {
                        Toast.show({ type: 'error', text1: 'Erro ao finalizar' });
                    } finally {
                        setLoading(false);
                    }
                },
            },
        ]);
    }

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.coverWrap}>
                    <Image
                        source={!imageFailed && activity.image ? { uri: activity.image } : defaultCover}
                        style={styles.cover}
                        onError={() => setImageFailed(true)}
                        accessibilityRole="image"
                        accessibilityLabel={`Foto da atividade ${activity.title}`}
                    />

                    <Pressable
                        style={styles.floatBack}
                        onPress={() => navigation.goBack()}
                        accessibilityRole="button"
                        accessibilityLabel="Voltar"
                    >
                        <CaretLeft size={24} color="#171717" />
                    </Pressable>

                    {isOrganizer && !isFinished && (
                        <Pressable
	                            style={styles.floatEdit}
	                            onPress={() => navigation.navigate('EditActivity', { activityId: activity.id })}
                                accessibilityRole="button"
                                accessibilityLabel="Editar atividade"
	                        >
                            <PencilSimple size={22} color="#171717" />
                        </Pressable>
                    )}
                </View>

                <View style={styles.metaBar}>
                    <View style={styles.metaRow}>
                        <Calendar size={14} color={THEME.COLORS.primary} weight="regular" />
                        <Text style={styles.metaText}>
                            {actDate.toLocaleDateString('pt-BR')}{' '}
                            {actDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                        <Text style={styles.metaSeparator}>|</Text>
                        <Text style={styles.metaText}>{metaStatus}</Text>
                        <Text style={styles.metaSeparator}>|</Text>
                        <Users size={14} color={THEME.COLORS.primary} weight="regular" />
                        <Text style={styles.metaText}>{activityWithParticipants.participants?.length ?? 0}</Text>
                    </View>
                </View>

                <View style={styles.body}>
                    {state === 'org_finish' && activity.confirmationCode ? (
                        <View style={styles.codeBox}>
                            <Text style={styles.codeLabel}>Codigo de Confirmacao</Text>
                            <Text style={styles.codeValue}>{activity.confirmationCode}</Text>
                        </View>
                    ) : null}

                    {state === 'part_today' && isApprovedParticipant && (
                        <View style={styles.checkInWrap}>
                            <Text style={styles.checkInLabel}>Codigo de Confirmacao</Text>
                            <View style={styles.codeInputWrap}>
                                <TextInput
                                    style={styles.codeInput}
	                                    value={code}
	                                    onChangeText={setCode}
	                                    placeholderTextColor="#A1A1A1"
                                        accessibilityLabel="Codigo de confirmacao"
                                        accessibilityHint="Digite o codigo informado pelo organizador"
	                                />
                            </View>
	                            <Button onPress={doCheckIn} disabled={loading} accessibilityLabel="Confirmar presenca">Confirmar Presenca</Button>
                        </View>
                    )}

	                    <Text style={styles.actTitle} accessibilityRole="header">{activity.title}</Text>
                    <Text style={styles.actDesc}>{activity.description}</Text>

                    {activity.address && (
                        <>
                            <Text style={styles.sectionTitle}>PONTO DE ENCONTRO</Text>
                            <MapView
                                style={styles.map}
                                initialRegion={{
                                    latitude: activity.address.latitude,
                                    longitude: activity.address.longitude,
                                    latitudeDelta: 0.01,
                                    longitudeDelta: 0.01,
                                }}
	                                scrollEnabled={false}
	                                zoomEnabled={false}
                                    accessibilityLabel="Mapa do ponto de encontro"
	                            >
                                <Marker coordinate={activity.address} />
                            </MapView>
                        </>
                    )}

                    {activityWithParticipants.participants?.length > 0 && (
                        <>
                            <Text style={styles.sectionTitle}>PARTICIPANTES</Text>
                            {activityWithParticipants.participants.map(p => (
                                <View key={p.userId} style={styles.partRow}>
	                                    <Image
	                                        source={p.avatar ? { uri: p.avatar } : defaultAvatar}
	                                        style={styles.partAvatar}
                                            accessibilityRole="image"
                                            accessibilityLabel={`Foto de perfil de ${p.name}`}
	                                    />
                                    <View style={styles.partInfo}>
                                        <Text style={styles.partName}>{p.name}</Text>
                                        {p.userId === activity.organizerId && (
                                            <Text style={styles.organizerLabel}>Organizador</Text>
                                        )}
                                    </View>

                                    {canManage && p.status === 'pending' && (
                                        <View style={styles.manageRow}>
                                            <Pressable
	                                                style={styles.manageBtn}
	                                                onPress={() => doApprove(p.id ?? p.userId, false)}
                                                    accessibilityRole="button"
                                                    accessibilityLabel={`Reprovar participante ${p.name}`}
	                                            >
                                                <X size={16} color="#fff" weight="regular" />
                                            </Pressable>
                                            <Pressable
	                                                style={styles.manageBtn}
	                                                onPress={() => doApprove(p.id ?? p.userId, true)}
                                                    accessibilityRole="button"
                                                    accessibilityLabel={`Aprovar participante ${p.name}`}
	                                            >
                                                <Heart size={16} color="#fff" weight="regular" />
                                            </Pressable>
                                        </View>
                                    )}
                                </View>
                            ))}
                        </>
                    )}

                    {state === 'org_finish' && (
	                        <Button onPress={doConclude} disabled={loading} style={styles.bottomBtn} accessibilityLabel="Finalizar atividade">
                            Finalizar Atividade
                        </Button>
                    )}
                    {(state === 'part_before' || state === 'part_today') && !myPart && (
	                        <Button onPress={doSubscribe} disabled={loading} style={styles.bottomBtn} accessibilityLabel="Participar da atividade">Participar</Button>
                    )}
                    {(state === 'part_before' || state === 'part_today') && isApprovedParticipant && (
	                        <Button onPress={doUnsubscribe} disabled={loading} style={styles.bottomBtn} accessibilityLabel="Sair da atividade">Sair</Button>
                    )}
                    {(state === 'part_before' || state === 'part_today') && myPart?.status === 'rejected' && (
                        <View style={[styles.bottomBtn, styles.deniedBanner]}>
                            <Text style={styles.deniedText}>Inscricao Negada</Text>
                        </View>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#fff' },
    scrollContent: { paddingBottom: 48 },
    coverWrap: { position: 'relative', height: 280 },
    cover: { width: '100%', height: '100%', resizeMode: 'cover' },
    floatBack: { position: 'absolute', top: 16, left: 16, padding: 4 },
    floatEdit: { position: 'absolute', top: 16, right: 16, padding: 4 },
    metaBar: {
        backgroundColor: '#fff',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
    metaText: { fontSize: 12, color: '#404040', fontFamily: THEME.FONTS.dmSans.regular },
    metaSeparator: { fontSize: 12, color: '#737373', marginHorizontal: 2 },
    body: { paddingHorizontal: 20, paddingTop: 16 },
    codeBox: {
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E5E5E5',
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 16,
    },
    codeLabel: { fontSize: 13, color: '#404040', marginBottom: 6 },
    codeValue: { fontSize: 13, fontFamily: THEME.FONTS.dmSans.medium, color: '#404040' },
    checkInWrap: { marginBottom: 16 },
    checkInLabel: { fontSize: 14, color: '#171717', marginBottom: 8 },
    codeInputWrap: {
        borderWidth: 1,
        borderColor: '#E5E5E5',
        borderRadius: 8,
        marginBottom: 12,
    },
    codeInput: { height: 52, paddingHorizontal: 16, fontSize: 14, color: '#171717' },
    actTitle: {
        fontFamily: THEME.FONTS.dmSans.medium,
        fontSize: 14,
        color: '#171717',
        marginBottom: 8,
        marginTop: 8,
    },
    actDesc: { fontSize: 14, color: '#404040', lineHeight: 22 },
    sectionTitle: {
        fontFamily: THEME.FONTS.dmSans.bold,
        fontSize: 14,
        color: '#171717',
        letterSpacing: 0.5,
        marginTop: 24,
        marginBottom: 12,
    },
    map: { width: '100%', height: 200, borderRadius: 8, marginBottom: 8 },
    partRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12 },
    partAvatar: { width: 44, height: 44, borderRadius: 22 },
    partInfo: { flex: 1 },
    partName: { fontFamily: THEME.FONTS.dmSans.bold, fontSize: 13, color: '#171717' },
    organizerLabel: { fontSize: 11, color: '#737373', marginTop: 1 },
    manageRow: { flexDirection: 'row', gap: 8 },
    manageBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: THEME.COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    manageBtnText: { color: '#fff', fontSize: 16, fontFamily: THEME.FONTS.dmSans.bold },
    bottomBtn: { marginTop: 28 },
    deniedBanner: {
        height: 48,
        borderRadius: 6,
        backgroundColor: '#E7000B',
        alignItems: 'center',
        justifyContent: 'center',
    },
    deniedText: { color: '#fff', fontFamily: THEME.FONTS.dmSans.bold, fontSize: 15 },
    notFound: { textAlign: 'center', marginTop: 80, color: '#A1A1A1' },
});
