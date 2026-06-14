import { Alert, Linking, PermissionsAndroid, Platform } from 'react-native';



export async function requestLocationPermission(): Promise<boolean> {

    if (Platform.OS !== 'android') {
        return true;
    }

    const permission = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;

    const hasPermission = await PermissionsAndroid.check(permission);
    if (hasPermission) {
        return true;
    }

    const result = await PermissionsAndroid.request(permission, {
        title: 'Permissão para acessar a localização',
        message: 'Este aplicativo precisa acessar sua localização para mostrar pontos de interesse próximos.',
        buttonPositive: 'Permitir',
        buttonNegative: 'Negar',
    });

    if (result === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
    }

    if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        Alert.alert(
            'Permissão necessária',
            'Você negou a permissão para acessar a localização e selecionou "Não perguntar novamente". Por favor, vá para as configurações do aplicativo para habilitar a permissão manualmente.',
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Configurações', onPress: () => Linking.openSettings() },
            ]
        );
    }

    return false;
}