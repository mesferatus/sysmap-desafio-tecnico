import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CaretLeft } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';
import { THEME } from '../assets/THEME';
import { HomeStackParamList } from '../routes/types';
import useAppContext from '../hooks/useAppContext';
import Button from '../components/Button/Button';
import CategoryPhoto from '../components/CategoryPhoto/CategoryPhoto';

type Nav = StackNavigationProp<HomeStackParamList, 'Preferences'>;
type Route = RouteProp<HomeStackParamList, 'Preferences'>;

export default function Preferences() {
    const navigation = useNavigation<Nav>();
    const route = useRoute<Route>();
    const fromEdit = route.params?.fromEdit ?? false;
    const onboarding = route.params?.onboarding ?? false;

    const { auth: { user, updatePreferences }, activity: { categories, loadCategories } } = useAppContext();
    const [selected, setSelected] = useState<string[]>(user?.preferences ?? []);

    useEffect(() => { loadCategories().catch(() => {}); }, []);

    function toggle(id: string) {
        setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    }

    async function save() {
        try {
            await updatePreferences(selected);
            Toast.show({ type: 'success', text1: 'Preferências salvas!' });
            navigation.goBack();
        } catch {
            Toast.show({ type: 'error', text1: 'Erro ao salvar' });
        }
    }

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            <View style={styles.container}>
                {/* Seta voltar apenas quando vem do EditProfile */}
                {fromEdit && (
                    <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={styles.back} accessibilityRole="button" accessibilityLabel="Voltar">
                        <CaretLeft size={24} color="#171717" />
                    </Pressable>
                )}

                <Text style={styles.title} accessibilityRole="header">SELECIONE SEU TIPO FAVORITO</Text>

                <FlatList
                    data={categories}
                    keyExtractor={c => c.id}
                    numColumns={2}
                    contentContainerStyle={styles.list}
                    columnWrapperStyle={styles.row}
                    renderItem={({ item }) => {
                        const isSelected = selected.includes(item.id);
                        return (
                            <Pressable
                                style={styles.catWrap}
                                onPress={() => toggle(item.id)}
                                accessibilityRole="button"
                                accessibilityLabel={`Selecionar categoria ${item.name}`}
                                accessibilityState={{ selected: isSelected }}
                            >
                                <View style={[styles.catCircle, isSelected && styles.catCircleSelected]}>
                                    <CategoryPhoto category={item} style={styles.catImage} fallbackSize={38} />
                                </View>
                                <Text style={styles.catName}>{item.name}</Text>
                            </Pressable>
                        );
                    }}
                />

                <Button onPress={save} accessibilityLabel="Salvar preferencias">Salvar</Button>
                {onboarding && (
                    <Pressable onPress={() => navigation.goBack()} style={styles.skipWrap} accessibilityRole="button" accessibilityLabel="Pular preferencias">
                        <Text style={styles.skip}>Pular</Text>
                    </Pressable>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#fff' },
    container: { flex: 1, paddingHorizontal: 32, paddingTop: 40, paddingBottom: 24 },
    back: { marginBottom: 8 },
    title: {
        fontFamily: THEME.FONTS.bebasNeue,
        fontSize: 26, color: '#171717',
        marginBottom: 28, lineHeight: 30,
    },
    list: { paddingBottom: 24 },
    row: { justifyContent: 'space-between', marginBottom: 28 },
    catWrap: { alignItems: 'center', width: '45%' },
    catCircle: {
        width: 110, height: 110, borderRadius: 55,
        overflow: 'hidden', backgroundColor: '#F3F4F6',
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 3, borderColor: 'transparent',
    },
    catCircleSelected: { borderColor: THEME.COLORS.primary },
    catImage: { width: 110, height: 110, resizeMode: 'cover' },
    catName: {
        marginTop: 10, fontSize: 14,
        color: '#171717', fontFamily: THEME.FONTS.dmSans.medium,
        textAlign: 'center',
    },
    skipWrap: { alignItems: 'center', marginTop: 14 },
    skip: {
        fontSize: 15, fontFamily: THEME.FONTS.dmSans.bold,
        color: '#171717',
    },
});
