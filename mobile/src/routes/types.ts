import { NavigatorScreenParams } from '@react-navigation/native';

export type HomeStackParamList = {
    Home: undefined;
    Preferences: { fromEdit?: boolean; onboarding?: boolean } | undefined;
    ActivityByCategory: { typeId?: string; typeName?: string } | undefined;
    ActivityDetail: { activityId: string };
    CreateActivity: undefined;
    EditActivity: { activityId: string };
    Profile: undefined;
    EditProfile: undefined;
}

export type LoginStackParamList = {
    Login: undefined;
    Register: undefined;
}

export type AppStackParamList = {
    HomeStack: NavigatorScreenParams<HomeStackParamList>;
}

export type RootStackParamList = {
    App: NavigatorScreenParams<AppStackParamList>;
    Login: NavigatorScreenParams<LoginStackParamList>;
}
