import { useEffect, useState } from 'react';
import { Alert, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { launchImageLibrary } from 'react-native-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import MapView, { Marker } from 'react-native-maps';
import { CaretLeft } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';
import { THEME } from '../assets/THEME';
import { HomeStackParamList } from '../routes/types';
import useAppContext from '../hooks/useAppContext';
import Button from '../components/Button/Button';
import { Input } from '../components/Input/Input';
import CategoryPhoto from '../components/CategoryPhoto/CategoryPhoto';

type Nav = StackNavigationProp<HomeStackParamList, 'EditActivity'>;
type Route = RouteProp<HomeStackParamList, 'EditActivity'>;
const photoPlaceholderCamera = require('../assets/images/photo-placeholder-camera.png');

export default function EditActivity() {
    const navigation = useNavigation<Nav>();
    const route = useRoute<Route>();
    const { activityId } = route.params;
    const { activity: { activities, categories, updateActivity, cancelActivity, loadActivities } } = useAppContext();

    const act = activities.find(a => a.id === activityId);
    const [imageUri, setImageUri] = useState(act?.image ?? '');
    const [title, setTitle] = useState(act?.title ?? '');
    const [titleError, setTitleError] = useState(false);
    const [description, setDescription] = useState(act?.description ?? '');
    const [descError, setDescError] = useState(false);
    const [date, setDate] = useState(act ? new Date(act.scheduledDate) : new Date());
    const [showPicker, setShowPicker] = useState(false);
    const [isPrivate, setIsPrivate] = useState(act?.visibility === 'private');
    const [selectedType, setSelectedType] = useState(act?.typeId ?? '');
    const [coords, setCoords] = useState(act?.address ?? { latitude: -23.5505, longitude: -46.6333 });
    const [loading, setLoading] = useState(false);

    async function pickImage() {
        const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
        if (result.assets?.[0]?.uri) setImageUri(result.assets[0].uri);
    }

    function validate() {
        const tOk = title.trim().length >= 3;
        const dOk = description.trim().length >= 3;
        setTitleError(!tOk); setDescError(!dOk);
        return tOk && dOk;
    }

    async function save() {
        if (!validate()) return;
        setLoading(true);
        try {
            const form = new FormData();
            if (imageUri && !imageUri.startsWith('http')) {
                form.append('image', { uri: imageUri, name: 'cover.jpg', type: 'image/jpeg' } as any);
            }
            form.append('title', title.trim());
            form.append('description', description.trim());
            form.append('typeId', selectedType);
            form.append('scheduledDate', date.toISOString());
            form.append('private', String(isPrivate));
            form.append('address', JSON.stringify(coords));
            await updateActivity(activityId, form);
            await loadActivities();
            Toast.show({ type: 'success', text1: 'Atividade atualizada!' });
            navigation.goBack();
        } catch {
            Toast.show({ type: 'error', text1: 'Erro ao atualizar' });
        } finally { setLoading(false); }
    }

    function confirmCancel() {
        Alert.alert('Cancelar Atividade', 'Tem certeza?', [
            { text: 'Não', style: 'cancel' },
            {
                text: 'Sim', style: 'destructive', onPress: async () => {
                    try {
                        await cancelActivity(activityId);
                        await loadActivities();
                        Toast.show({ type: 'success', text1: 'Atividade cancelada' });
                        navigation.goBack();
                    } catch {
                        Toast.show({ type: 'error', text1: 'Erro ao cancelar' });
                    }
                },
            },
        ]);
    }

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            {/* Header branco igual ao Figma */}
            <View style={styles.header}>
                <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
                    <CaretLeft size={22} color="#171717" />
                </Pressable>
                <Text style={styles.headerTitle}>EDITAR ATIVIDADE</Text>
                <View style={{ width: 22 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Pressable style={styles.photoBox} onPress={pickImage}>
                    {imageUri
                        ? <Image source={{ uri: imageUri }} style={styles.photoImage} />
                        : <Image source={photoPlaceholderCamera} style={styles.photoPlaceholder} />}
                </Pressable>

                <Input.Root isError={titleError}>
                    <Input.Label required>Título</Input.Label>
                    <Input.TextInput value={title} onChangeText={t => { setTitle(t); setTitleError(false); }} />
                    <Input.ErrorMessage>Informe um título</Input.ErrorMessage>
                </Input.Root>

                <Input.Root isError={descError} style={styles.mt}>
                    <Input.Label required>Descrição</Input.Label>
                    <Input.TextInput
                        value={description}
                        onChangeText={t => { setDescription(t); setDescError(false); }}
                        multiline style={styles.textArea}
                    />
                    <Input.ErrorMessage>Informe uma descrição</Input.ErrorMessage>
                </Input.Root>

                <View style={styles.mt}>
                    <Text style={styles.label}>Data do Evento *</Text>
                    <Pressable style={styles.dateBtn} onPress={() => setShowPicker(true)}>
                        <Text style={styles.dateText}>
                            {date.toLocaleDateString('pt-BR')} {date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                    </Pressable>
                </View>
                {showPicker && (
                    <DateTimePicker
                        value={date} mode="datetime" display="default"
                        onChange={(_, d) => { setShowPicker(false); if (d) setDate(d); }}
                    />
                )}

                <View style={styles.mt}>
                    <Text style={styles.label}>Ponto de Encontro</Text>
                    <MapView
                        style={styles.map}
                        initialRegion={{ ...coords, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
                        onPress={e => setCoords(e.nativeEvent.coordinate)}
                    >
                        <Marker coordinate={coords} />
                    </MapView>
                </View>

                <View style={styles.mt}>
                    <Text style={styles.label}>Visibilidade</Text>
                    <View style={styles.visRow}>
                        <Pressable style={[styles.visBtn, isPrivate && styles.visBtnActive]} onPress={() => setIsPrivate(true)}>
                            <Text style={[styles.visBtnText, isPrivate && styles.visBtnTextActive]}>Privado</Text>
                        </Pressable>
                        <Pressable style={[styles.visBtn, !isPrivate && styles.visBtnActive]} onPress={() => setIsPrivate(false)}>
                            <Text style={[styles.visBtnText, !isPrivate && styles.visBtnTextActive]}>Público</Text>
                        </Pressable>
                    </View>
                </View>

                <View style={styles.mt}>
                    <Text style={styles.label}>CATEGORIAS</Text>
                    <FlatList
                        horizontal data={categories} keyExtractor={c => c.id}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ gap: 8 }}
                        renderItem={({ item }) => {
                            const sel = item.id === selectedType;
                            return (
                                <Pressable style={styles.catItem} onPress={() => setSelectedType(item.id)}>
                                    <View style={[styles.catCircle, sel && styles.catCircleSel]}>
                                        <CategoryPhoto category={item} style={styles.catImg} />
                                    </View>
                                    <Text style={styles.catName}>{item.name}</Text>
                                </Pressable>
                            );
                        }}
                    />
                </View>

                <Button onPress={save} style={styles.mt}>{loading ? 'Salvando...' : 'Salvar'}</Button>
                <Pressable onPress={confirmCancel}>
                    <Text style={styles.cancelText}>Cancelar Atividade</Text>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#fff' },
    header: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 16, paddingVertical: 14,
        borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
    },
    headerTitle: {
        flex: 1, textAlign: 'center',
        fontFamily: THEME.FONTS.bebasNeue, fontSize: 22, color: '#171717',
    },
    scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },
    photoBox: {
        height: 180, borderRadius: 12, backgroundColor: '#F3F4F6',
        alignItems: 'center', justifyContent: 'center',
        marginBottom: 20, overflow: 'hidden',
    },
    photoImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    photoPlaceholder: { width: '100%', height: '100%', resizeMode: 'stretch' },
    mt: { marginTop: 16 },
    label: { fontSize: 16, fontFamily: THEME.FONTS.dmSans.semiBold, color: '#404040', marginBottom: 6 },
    textArea: { height: 80, textAlignVertical: 'top' },
    dateBtn: {
        height: 52, borderWidth: 1, borderColor: '#E5E5E5',
        borderRadius: 8, paddingHorizontal: 16, justifyContent: 'center',
    },
    dateText: { fontSize: 14, color: '#404040' },
    map: { width: '100%', height: 180, borderRadius: 8 },
    visRow: { flexDirection: 'row', gap: 0 },
    visBtn: {
        paddingHorizontal: 24, paddingVertical: 10,
        borderRadius: 4, borderWidth: 1, borderColor: '#E5E5E5', marginRight: 8,
    },
    visBtnActive: { backgroundColor: '#171717', borderColor: '#171717' },
    visBtnText: { fontSize: 14, color: '#404040', fontFamily: THEME.FONTS.dmSans.medium },
    visBtnTextActive: { color: '#fff' },
    catItem: { alignItems: 'center', width: 68, marginRight: 4 },
    catCircle: {
        width: 58, height: 58, borderRadius: 29,
        overflow: 'hidden', backgroundColor: '#1C1C1C',
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: 'transparent',
    },
    catCircleSel: { borderColor: THEME.COLORS.primary },
    catImg: { width: 58, height: 58 },
    catName: { fontSize: 11, color: '#171717', marginTop: 5, textAlign: 'center' },
    cancelText: {
        textAlign: 'center', marginTop: 16,
        color: THEME.COLORS.error, fontFamily: THEME.FONTS.dmSans.semiBold, fontSize: 14,
    },
});
