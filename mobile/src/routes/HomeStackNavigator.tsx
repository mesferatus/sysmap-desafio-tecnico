import { createStackNavigator } from '@react-navigation/stack';
import { HomeStackParamList } from './types';
import Home from '../pages/Home';
import Preferences from '../pages/Preferences';
import ActivityByCategory from '../pages/ActivityByCategory';
import ActivityDetail from '../pages/ActivityDetail';
import CreateActivity from '../pages/CreateActivity';
import EditActivity from '../pages/EditActivity';
import Profile from '../pages/Profile';
import EditProfile from '../pages/EditProfile';

const Stack = createStackNavigator<HomeStackParamList>();

export default function HomeStackNavigator() {
    return (
        <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={Home} />
            <Stack.Screen name="Preferences" component={Preferences} />
            <Stack.Screen name="ActivityByCategory" component={ActivityByCategory} />
            <Stack.Screen name="ActivityDetail" component={ActivityDetail} />
            <Stack.Screen name="CreateActivity" component={CreateActivity} />
            <Stack.Screen name="EditActivity" component={EditActivity} />
            <Stack.Screen name="Profile" component={Profile} />
            <Stack.Screen name="EditProfile" component={EditProfile} />
        </Stack.Navigator>
    );
}
