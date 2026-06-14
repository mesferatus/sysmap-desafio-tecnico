import { createStackNavigator } from '@react-navigation/stack';
import { AppStackParamList } from './types';
import HomeStackNavigator from './HomeStackNavigator';

const Stack = createStackNavigator<AppStackParamList>();

export default function AppNavigator() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="HomeStack" component={HomeStackNavigator} />
        </Stack.Navigator>
    );
}
