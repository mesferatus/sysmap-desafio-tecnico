import { Image, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AxiosError } from 'axios';
import Toast from 'react-native-toast-message';
import FormScreenContainer from '../components/FormScreenContainer/FormScreenContainer';
import CustomText from '../components/CustomText/CustomText';
import { Input } from '../components/Input/Input';
import Button from '../components/Button/Button';
import { THEME } from '../assets/THEME';
import { LoginStackParamList } from '../routes/types';
import useAppContext from '../hooks/useAppContext';

const logo = require('../assets/images/logo-fitmeet.png');
type Nav = StackNavigationProp<LoginStackParamList, 'Login'>;

export default function Login() {
    const navigation = useNavigation<Nav>();
    const { auth: { login } } = useAppContext();
    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState(false);
    const [password, setPassword] = useState('');
    const [passwordError, setPasswordError] = useState(false);

    function validate() {
        const eOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
        const pOk = password.trim().length >= 6;
        setEmailError(!eOk);
        setPasswordError(!pOk);
        return eOk && pOk;
    }

    async function handleLogin() {
        if (!validate()) return;
        try {
            await login(email.trim(), password);
        } catch (error) {
            const msg = error instanceof AxiosError
                ? error.response?.data?.error ?? 'E-mail ou senha inválidos'
                : 'Erro ao realizar login';
            Toast.show({ type: 'error', text1: msg });
        }
    }

    return (
        <FormScreenContainer>
            <View style={styles.container}>
                <Image
                    source={logo}
                    style={styles.logo}
                    resizeMode="contain"
                    accessibilityRole="image"
                    accessibilityLabel="Logo do FitMeet"
                />

                <View style={styles.header}>
                    <CustomText style={styles.title}>FAÇA LOGIN E COMECE A TREINAR</CustomText>
                    <CustomText style={styles.subtitle}>
                        Encontre parceiros para treinar ao ar livre. Conecte-se e comece agora! 💪
                    </CustomText>
                </View>

                <View style={styles.form}>
                    <Input.Root isError={emailError}>
                        <Input.Label required>E-mail</Input.Label>
                        <Input.TextInput
                            value={email}
                            onChangeText={t => { setEmail(t); setEmailError(false); }}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            placeholder="Ex.: nome@email.com"
                            accessibilityLabel="E-mail"
                            accessibilityHint="Digite seu e-mail de acesso"
                        />
                        <Input.ErrorMessage>Informe um e-mail válido</Input.ErrorMessage>
                    </Input.Root>

                    <Input.Root isError={passwordError}>
                        <Input.Label required>Senha</Input.Label>
                        <Input.TextInput
                            value={password}
                            onChangeText={t => { setPassword(t); setPasswordError(false); }}
                            secureTextEntry
                            placeholder="Ex.: nome123"
                            accessibilityLabel="Senha"
                            accessibilityHint="Digite sua senha com pelo menos seis caracteres"
                        />
                        <Input.ErrorMessage>Senha deve ter ao menos 6 caracteres</Input.ErrorMessage>
                    </Input.Root>

                    <Button onPress={handleLogin}>Entrar</Button>

                    <CustomText style={styles.link}>
                        Ainda não tem uma conta?{' '}
                        <CustomText
                            style={styles.linkBold}
                            onPress={() => navigation.navigate('Register')}
                            accessibilityRole="button"
                            accessibilityLabel="Cadastrar nova conta"
                        >
                            Cadastre-se
                        </CustomText>
                    </CustomText>
                </View>
            </View>
        </FormScreenContainer>
    );
}

const styles = StyleSheet.create({
    container: { paddingHorizontal: 32 },
    logo: { width: 160, height: 56, alignSelf: 'center', marginTop: 80 },
    header: { marginTop: 40, gap: 8, paddingRight: 80 },
    title: {
        fontSize: 28, lineHeight: 32,
        fontFamily: THEME.FONTS.bebasNeue, color: '#171717',
    },
    subtitle: { fontSize: 14, lineHeight: 22, color: '#404040' },
    form: { marginTop: 28, gap: 8 },
    link: { textAlign: 'center', marginTop: 16, fontSize: 14, color: '#404040' },
    linkBold: { fontFamily: THEME.FONTS.dmSans.bold, color: '#171717' },
});
