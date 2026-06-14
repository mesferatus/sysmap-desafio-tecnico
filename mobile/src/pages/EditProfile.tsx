import { useState } from 'react';
import { Alert, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { launchImageLibrary } from 'react-native-image-picker';
import { CaretLeft, PencilSimple } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';
import { THEME } from '../assets/THEME';
import { HomeStackParamList } from '../routes/types';
import useAppContext from '../hooks/useAppContext';
import Button from '../components/Button/Button';
import { Input } from '../components/Input/Input';
import CategoryPhoto from '../components/CategoryPhoto/CategoryPhoto';

type Nav = StackNavigationProp<HomeStackParamList, 'EditProfile'>;
const defaultAvatar = require('../assets/images/default-avatar.png');
const cameraIcon = require('../assets/images/camera-icon.png');

export default function EditProfile() {
    const navigation = useNavigation<Nav>();
    const {
        auth: { user, updateProfile, updateAvatar, deactivate },
        activity: { categories },
    } = useAppContext();

    const [name, setName] = useState(user?.name ?? '');
    const [nameError, setNameError] = useState(false);
    const [email, setEmail] = useState(user?.email ?? '');
    const [emailError, setEmailError] = useState(false);
    const [password, setPassword] = useState('');
    const [passwordError, setPasswordError] = useState(false);
    const [avatarUri, setAvatarUri] = useState('');
    const [loading, setLoading] = useState(false);

    async function pickAvatar() {
        const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
        const uri = result.assets?.[0]?.uri;
        if (!uri) return;
        setAvatarUri(uri);
        try { await updateAvatar(uri); }
        catch { Toast.show({ type: 'error', text1: 'Erro ao atualizar foto' }); }
    }

    function validate() {
        const nOk = name.trim().length >= 3;
        const eOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
        const pOk = !password || password.length >= 6;
        setNameError(!nOk); setEmailError(!eOk); setPasswordError(!pOk);
        return nOk && eOk && pOk;
    }

    async function save() {
        if (!validate()) return;
        setLoading(true);
        try {
            const data: any = { name: name.trim(), email: email.trim() };
            if (password) data.password = password;
            await updateProfile(data);
            Toast.show({ type: 'success', text1: 'Perfil atualizado!' });
            navigation.goBack();
        } catch {
            Toast.show({ type: 'error', text1: 'Erro ao salvar' });
        } finally { setLoading(false); }
    }

    function confirmDeactivate() {
        Alert.alert('Desativar Conta', 'Tem certeza? Sua conta será desativada.', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Desativar', style: 'destructive', onPress: deactivate },
        ]);
    }

    const avatarSource = avatarUri ? { uri: avatarUri }
        : user?.avatar ? { uri: user.avatar }
        : defaultAvatar;

    const myPreferredCategories = categories.filter(c => user?.preferences?.includes(c.id));

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            {/* Header branco igual ao Figma */}
            <View style={styles.header}>
                <Pressable onPress={() => navigation.goBack()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Voltar">
                    <CaretLeft size={22} color="#171717" />
                </Pressable>
                <Text style={styles.headerTitle} accessibilityRole="header">ATUALIZAR PERFIL</Text>
                <View style={{ width: 22 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                {/* Avatar grande com fundo circular — igual ao Figma */}
                <Pressable style={styles.avatarWrap} onPress={pickAvatar} accessibilityRole="button" accessibilityLabel="Alterar foto de perfil">
                    <Image source={avatarSource} style={styles.avatar} accessibilityRole="image" accessibilityLabel={`Foto de perfil de ${user?.name ?? 'usuario'}`} />
                    <View style={styles.cameraOverlay}>
                        <Image source={cameraIcon} style={styles.cameraIcon} accessibilityRole="image" accessibilityLabel="Icone de camera" />
                    </View>
                </Pressable>

                <Input.Root isError={nameError}>
                    <Input.Label required>Nome Completo</Input.Label>
                    <Input.TextInput
                        value={name}
                        onChangeText={t => { setName(t); setNameError(false); }}
                        autoCapitalize="words"
                        placeholder="Ex.: Joao Pessoa"
                        accessibilityLabel="Nome completo"
                    />
                    <Input.ErrorMessage>Nome deve ter ao menos 3 caracteres</Input.ErrorMessage>
                </Input.Root>

                <Input.Root style={styles.mt}>
                    <Input.Label required>CPF</Input.Label>
                    <Input.TextInput
                        value={user?.cpf ?? ''}
                        editable={false}
                        placeholder="Ex.: 111.111.111-12"
                        style={styles.disabled}
                        accessibilityLabel="CPF"
                    />
                </Input.Root>

                <Input.Root isError={emailError} style={styles.mt}>
                    <Input.Label required>E-mail</Input.Label>
                    <Input.TextInput
                        value={email}
                        onChangeText={t => { setEmail(t); setEmailError(false); }}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholder="Ex.: nome@email.com"
                        accessibilityLabel="E-mail"
                    />
                    <Input.ErrorMessage>Informe um e-mail válido</Input.ErrorMessage>
                </Input.Root>

                <Input.Root isError={passwordError} style={styles.mt}>
                    <Input.Label required>Senha</Input.Label>
                    <Input.TextInput
                        value={password}
                        onChangeText={t => { setPassword(t); setPasswordError(false); }}
                        secureTextEntry
                        placeholder="Ex.: nome123"
                        accessibilityLabel="Senha"
                    />
                    <Input.ErrorMessage>Senha deve ter ao menos 6 caracteres</Input.ErrorMessage>
                </Input.Root>

                <View style={styles.prefHeader}>
                    <Text style={styles.prefTitle}>PREFERÊNCIAS</Text>
                    <Pressable
                        hitSlop={10}
                        onPress={() => navigation.navigate('Preferences', { fromEdit: true })}
                        accessibilityRole="button"
                        accessibilityLabel="Editar preferencias"
                    >
                        <PencilSimple size={18} color="#171717" />
                    </Pressable>
                </View>

                {myPreferredCategories.length > 0 ? (
                    <FlatList
                        horizontal
                        data={myPreferredCategories}
                        keyExtractor={c => c.id}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ gap: 8, paddingBottom: 8 }}
                        renderItem={({ item }) => (
                            <View style={styles.catItem}>
                                <View style={styles.catCircle}>
                                    <CategoryPhoto category={item} style={styles.catImg} />
                                </View>
                                <Text style={styles.catName} numberOfLines={1}>{item.name}</Text>
                            </View>
                        )}
                    />
                ) : (
                    <Text style={styles.emptyPref}>Nenhuma preferência selecionada.</Text>
                )}

                <Button onPress={save} style={styles.mt} accessibilityLabel="Salvar perfil">{loading ? 'Salvando...' : 'Salvar'}</Button>

                <Pressable onPress={confirmDeactivate} accessibilityRole="button" accessibilityLabel="Desativar conta">
                    <Text style={styles.deactivate}>Desativar Conta</Text>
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
    scroll: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 40 },
    /* Avatar circular grande com câmera — igual ao Figma */
    avatarWrap: { alignSelf: 'center', marginBottom: 32 },
    avatar: {
        width: 110, height: 110, borderRadius: 55,
        backgroundColor: '#D4A017',
    },
    cameraOverlay: {
        position: 'absolute', bottom: 2, right: 2,
        width: 32, height: 32, borderRadius: 16,
        backgroundColor: 'rgba(0,0,0,0.55)',
        alignItems: 'center', justifyContent: 'center',
    },
    cameraIcon: { width: 18, height: 18, resizeMode: 'contain', tintColor: '#fff' },
    mt: { marginTop: 16 },
    disabled: { color: '#A1A1A1', backgroundColor: '#FAFAFA' },
    prefHeader: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', marginTop: 24, marginBottom: 14,
    },
    prefTitle: {
        fontFamily: THEME.FONTS.bebasNeue, fontSize: 22,
        color: '#171717', letterSpacing: 0.3,
    },
    catItem: { alignItems: 'center', width: 68 },
    catCircle: {
        width: 58, height: 58, borderRadius: 29,
        overflow: 'hidden', backgroundColor: '#1C1C1C',
        alignItems: 'center', justifyContent: 'center',
    },
    catImg: { width: 58, height: 58 },
    catName: { fontSize: 11, color: '#171717', marginTop: 5, textAlign: 'center' },
    emptyPref: { color: '#A1A1A1', fontSize: 13, marginBottom: 8 },
    deactivate: {
        textAlign: 'center', marginTop: 16,
        color: '#171717', fontFamily: THEME.FONTS.dmSans.bold, fontSize: 14,
    },
});
