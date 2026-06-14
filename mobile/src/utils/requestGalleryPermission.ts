import { Alert, Linking, PermissionsAndroid, Platform } from 'react-native';

const ANDROID_VERSION = 33;

export async function requestGalleryPermission(): Promise<boolean> {
    
    if (Platform.OS !== 'android') {
        return true;
    }

    const permission =
        Platform.Version >= ANDROID_VERSION
            ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
            : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

    const hasPermission = await PermissionsAndroid.check(permission);

    if (hasPermission) {
        return true;
    }

    const result = await PermissionsAndroid.request(permission, {
        title: 'Permissão para acessar a galeria',
        message: 'Este aplicativo precisa acessar a galeria para selecionar fotos.',
        buttonPositive: 'Permitir',
        buttonNegative: 'Negar',
    });

    if (result === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
    }

    if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        Alert.alert(
            'Permissão necessaria',
            'Você negou a permissão para acessar a galeria e selecionou "Não perguntar novamente". Por favor, vá para as configurações do aplicativo para habilitar a permissão manualmente.',
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Configurações', onPress: () => Linking.openSettings() },
            ]
        )
    }

    return false;
}
