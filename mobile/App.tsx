import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import AppStateProvider from './src/contexts/AppContext';
import RootNavigator from './src/routes/RootNavigator';

export default function App() {
    return (
        <SafeAreaProvider>
            <AppStateProvider>
                <StatusBar barStyle="light-content" backgroundColor="#00BC7D" />
                <RootNavigator />
                <Toast autoHide visibilityTime={2500} />
            </AppStateProvider>
        </SafeAreaProvider>
    );
}
