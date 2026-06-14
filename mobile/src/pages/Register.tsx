import { Pressable, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import { AxiosError } from 'axios';
import { CaretLeft } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';
import FormScreenContainer from '../components/FormScreenContainer/FormScreenContainer';
import CustomText from '../components/CustomText/CustomText';
import { Input } from '../components/Input/Input';
import Button from '../components/Button/Button';
import { THEME } from '../assets/THEME';
import { LoginStackParamList } from '../routes/types';
import useAppContext from '../hooks/useAppContext';

type Nav = StackNavigationProp<LoginStackParamList, 'Register'>;

function maskCPF(value: string) {
    return value
        .replace(/\D/g, '')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
        .slice(0, 14);
}

export default function Register() {
    const navigation = useNavigation<Nav>();
    const { auth: { register } } = useAppContext();

    const [name, setName] = useState('');
    const [nameError, setNameError] = useState(false);
    const [cpf, setCpf] = useState('');
    const [cpfError, setCpfError] = useState(false);
    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState(false);
    const [password, setPassword] = useState('');
    const [passwordError, setPasswordError] = useState(false);

    function validate() {
        const nameOk = name.trim().length >= 3;
        const cpfOk = cpf.replace(/\D/g, '').length === 11;
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
        const pwOk = password.length >= 6;
        setNameError(!nameOk);
        setCpfError(!cpfOk);
        setEmailError(!emailOk);
        setPasswordError(!pwOk);
        return nameOk && cpfOk && emailOk && pwOk;
    }

    async function handleRegister() {
        if (!validate()) return;
        try {
            await register(name.trim(), cpf, email.trim(), password);
            Toast.show({ type: 'success', text1: 'Conta criada com sucesso!' });
            navigation.navigate('Login');
        } catch (error) {
            const msg = error instanceof AxiosError
                ? error.response?.data?.message ?? 'Erro ao cadastrar'
                : 'Erro ao cadastrar';
            Toast.show({ type: 'error', text1: msg });
        }
    }

    return (
        <FormScreenContainer>
            <View style={styles.container}>
                <Pressable onPress={() => navigation.goBack()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Voltar">
                    <CaretLeft
                        size={24}
                        color={THEME.COLORS.text}
                    />
                </Pressable>

                <CustomText style={styles.title} accessibilityRole="header">CRIE SUA CONTA</CustomText>
                <CustomText style={styles.subtitle}>
                    Por favor, preencha os dados para prosseguir!
                </CustomText>

                <View style={styles.form}>
                    <Input.Root isError={nameError}>
                        <Input.Label required>Nome Completo</Input.Label>
                        <Input.TextInput
                            value={name}
                            onChangeText={t => { setName(t); setNameError(false); }}
                            autoCapitalize="words"
                            placeholder="Ex.: João Pessoa"
                        />
                        <Input.ErrorMessage>Nome deve ter ao menos 3 caracteres</Input.ErrorMessage>
                    </Input.Root>

                    <Input.Root isError={cpfError}>
                        <Input.Label required>CPF</Input.Label>
                        <Input.TextInput
                            value={cpf}
                            onChangeText={t => { setCpf(maskCPF(t)); setCpfError(false); }}
                            keyboardType="numeric"
                            placeholder="Ex.: 111.111.111-12"
                        />
                        <Input.ErrorMessage>CPF inválido</Input.ErrorMessage>
                    </Input.Root>

                    <Input.Root isError={emailError}>
                        <Input.Label required>E-mail</Input.Label>
                        <Input.TextInput
                            value={email}
                            onChangeText={t => { setEmail(t); setEmailError(false); }}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            placeholder="Ex.: nome@email.com"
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
                        />
                        <Input.ErrorMessage>Senha deve ter ao menos 6 caracteres</Input.ErrorMessage>
                    </Input.Root>

                    <Button onPress={handleRegister} accessibilityLabel="Cadastrar conta">Cadastrar</Button>

                    <CustomText
                        style={styles.link}
                        onPress={() => navigation.navigate('Login')}
                        accessibilityRole="button"
                        accessibilityLabel="Ir para login"
                    >
                        Já possui uma conta?{' '}
                        <CustomText style={styles.linkBold}>Login</CustomText>
                    </CustomText>
                </View>
            </View>
        </FormScreenContainer>
    );
}

const styles = StyleSheet.create({
    container: { paddingHorizontal: 32, paddingTop: 60 },
    title: {
        fontSize: 28,
        lineHeight: 32,
        fontFamily: THEME.FONTS.bebasNeue,
        color: THEME.COLORS.text,
        marginTop: 24,
    },
    subtitle: { fontSize: 14, color: THEME.COLORS.textSecondary, marginBottom: 4 },
    form: { marginTop: 16, gap: 8 },
    link: { textAlign: 'center', marginTop: 12, color: THEME.COLORS.textSecondary, fontSize: 14 },
    linkBold: { color: THEME.COLORS.primary, fontFamily: THEME.FONTS.dmSans.semiBold },
});
