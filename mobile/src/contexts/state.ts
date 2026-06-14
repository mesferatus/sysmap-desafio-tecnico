import { Activity, Category, UserProfile } from '../types/models';

type AuthState = {
    token: string | null;
    user: UserProfile | null;
    isAuthenticated: boolean | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    register: (name: string, cpf: string, email: string, password: string) => Promise<void>;
    updateProfile: (data: Partial<UserProfile> & { password?: string }) => Promise<void>;
    updateAvatar: (uri: string) => Promise<void>;
    updatePreferences: (ids: string[]) => Promise<void>;
    deactivate: () => Promise<void>;
}

type ActivityState = {
    activities: Activity[];
    categories: Category[];
    loadActivities: (typeId?: string) => Promise<void>;
    loadCategories: () => Promise<void>;
    createActivity: (body: FormData) => Promise<void>;
    updateActivity: (id: string, body: FormData) => Promise<void>;
    cancelActivity: (id: string) => Promise<void>;
    subscribe: (id: string) => Promise<void>;
    unsubscribe: (id: string) => Promise<void>;
    approveParticipant: (activityId: string, participantId: string, approved: boolean) => Promise<void>;
    checkIn: (activityId: string, code: string) => Promise<void>;
    conclude: (activityId: string) => Promise<void>;
}

export type AppState = {
    auth: AuthState;
    activity: ActivityState;
}

export const initialAppState: AppState = {
    auth: {
        token: null,
        user: null,
        isAuthenticated: null,
        login: async () => {},
        logout: async () => {},
        register: async () => {},
        updateProfile: async () => {},
        updateAvatar: async () => {},
        updatePreferences: async () => {},
        deactivate: async () => {},
    },
    activity: {
        activities: [],
        categories: [],
        loadActivities: async () => {},
        loadCategories: async () => {},
        createActivity: async () => {},
        updateActivity: async () => {},
        cancelActivity: async () => {},
        subscribe: async () => {},
        unsubscribe: async () => {},
        approveParticipant: async () => {},
        checkIn: async () => {},
        conclude: async () => {},
    },
};
