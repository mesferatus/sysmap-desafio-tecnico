import { createStackNavigator } from '@react-navigation/stack';
import { LoginStackParamList } from './types';
import Login from '../pages/Login';
import Register from '../pages/Register';

const Stack = createStackNavigator<LoginStackParamList>();

export default function LoginStackNavigator() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Register" component={Register} />
        </Stack.Navigator>
    );
}
