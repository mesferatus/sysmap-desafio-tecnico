import { createContext, useCallback, useEffect, useReducer } from 'react';
import * as Keychain from 'react-native-keychain';
import api, { getAuthHeaders, getHeaders } from '../api/api';
import { AppState, initialAppState } from './state';
import { ActionType, reducer } from './reducer';
import { normalizeActivity, normalizeCategory, normalizeUser } from '../utils/apiData';

const TOKEN_KEY = 'com.fitmeet.token';
const USER_KEY = 'com.fitmeet.user';
const SESSION_RESTORE_TIMEOUT = 5000;

export const AppContext = createContext<AppState>(initialAppState);

export default function AppStateProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(reducer, initialAppState);

    function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
        return Promise.race([
            promise,
            new Promise<T>((_, reject) => setTimeout(() => reject(new Error('Session restore timeout')), timeoutMs)),
        ]);
    }

    // — Auth helpers —
    async function saveSession(token: string, user: any) {
        await Keychain.setGenericPassword(TOKEN_KEY, token, { service: TOKEN_KEY });
        await Keychain.setGenericPassword(USER_KEY, JSON.stringify(user), { service: USER_KEY });
    }

    async function clearSession() {
        await Keychain.resetGenericPassword({ service: TOKEN_KEY });
        await Keychain.resetGenericPassword({ service: USER_KEY });
    }

    // Restaura sessão ao abrir o app
    useEffect(() => {
        (async () => {
            try {
                const tk = await withTimeout(Keychain.getGenericPassword({ service: TOKEN_KEY }), SESSION_RESTORE_TIMEOUT);
                const us = await withTimeout(Keychain.getGenericPassword({ service: USER_KEY }), SESSION_RESTORE_TIMEOUT);
                if (tk && us) {
                    const user = JSON.parse(us.password);
                    dispatch({ type: ActionType.LOGIN, payload: { token: tk.password, user } });
                } else {
                    dispatch({ type: ActionType.LOGOUT });
                }
            } catch {
                dispatch({ type: ActionType.LOGOUT });
            }
        })();
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        const { data } = await api.post('/auth/sign-in', { email, password }, { headers: getHeaders() });
        const token: string = data.token;
        const { data: profile } = await api.get('/user', { headers: getAuthHeaders(token) });
        const user = normalizeUser(profile);
        await saveSession(token, user);
        dispatch({ type: ActionType.LOGIN, payload: { token, user } });
    }, []);

    const logout = useCallback(async () => {
        await clearSession();
        dispatch({ type: ActionType.LOGOUT });
    }, []);

    const register = useCallback(async (name: string, cpf: string, email: string, password: string) => {
        await api.post('/auth/register', {
            name,
            cpf: cpf.replace(/\D/g, ''),
            email,
            password,
        }, { headers: getHeaders() });
    }, []);

    const updateProfile = useCallback(async (data: any) => {
        const tk = state.auth.token!;
        const { data: updated } = await api.put('/user/update', data, { headers: getAuthHeaders(tk) });
        const next = { ...state.auth.user, ...updated };
        await Keychain.setGenericPassword(USER_KEY, JSON.stringify(next), { service: USER_KEY });
        dispatch({ type: ActionType.SET_USER, payload: next });
    }, [state.auth.token, state.auth.user]);

    const updateAvatar = useCallback(async (uri: string) => {
        const tk = state.auth.token!;
        const form = new FormData();
        form.append('avatar', { uri, name: 'avatar.jpg', type: 'image/jpeg' } as any);
        const { data } = await api.put('/user/avatar', form, {
            headers: { ...getAuthHeaders(tk), 'Content-Type': 'multipart/form-data' },
        });
        const next = normalizeUser({ ...state.auth.user, avatar: data.avatar ?? data.avatarUrl });
        await Keychain.setGenericPassword(USER_KEY, JSON.stringify(next), { service: USER_KEY });
        dispatch({ type: ActionType.SET_USER, payload: next });
    }, [state.auth.token, state.auth.user]);

    const updatePreferences = useCallback(async (ids: string[]) => {
        const tk = state.auth.token!;
        await api.post('/user/preferences/define', ids, { headers: getAuthHeaders(tk) });
        const next = { ...state.auth.user, preferences: ids };
        await Keychain.setGenericPassword(USER_KEY, JSON.stringify(next), { service: USER_KEY });
        dispatch({ type: ActionType.SET_USER, payload: next });
    }, [state.auth.token, state.auth.user]);

    const deactivate = useCallback(async () => {
        const tk = state.auth.token!;
        await api.delete('/user/deactivate', { headers: getAuthHeaders(tk) });
        await clearSession();
        dispatch({ type: ActionType.LOGOUT });
    }, [state.auth.token]);

    // — Activity helpers —
    const loadCategories = useCallback(async () => {
        const tk = state.auth.token!;
        const { data } = await api.get('/activities/types', { headers: getAuthHeaders(tk) });
        const categories = data.activityTypes ?? data;
        dispatch({ type: ActionType.SET_CATEGORIES, payload: categories.map(normalizeCategory) });
    }, [state.auth.token]);

    const loadActivities = useCallback(async (typeId?: string) => {
        const tk = state.auth.token!;
        let categories = state.activity.categories;
        if (categories.length === 0) {
            const { data: categoryData } = await api.get('/activities/types', { headers: getAuthHeaders(tk) });
            categories = (categoryData.activityTypes ?? categoryData).map(normalizeCategory);
            dispatch({ type: ActionType.SET_CATEGORIES, payload: categories });
        }
        const params: any = { orderBy: 'createdAt', order: 'desc' };
        if (typeId) params.typeId = typeId;
        const { data } = await api.get('/activities/all', { headers: getAuthHeaders(tk), params });
        const activities = data.value ?? data.activities ?? data;
        dispatch({ type: ActionType.SET_ACTIVITIES, payload: activities.map((activity: any) => normalizeActivity(activity, categories)) });
    }, [state.auth.token, state.activity.categories]);

    const createActivity = useCallback(async (form: FormData) => {
        const tk = state.auth.token!;
        await api.post('/activities/new', form, {
            headers: { ...getAuthHeaders(tk), 'Content-Type': 'multipart/form-data' },
        });
    }, [state.auth.token]);

    const updateActivity = useCallback(async (id: string, form: FormData) => {
        const tk = state.auth.token!;
        await api.put(`/activities/${id}/update`, form, {
            headers: { ...getAuthHeaders(tk), 'Content-Type': 'multipart/form-data' },
        });
    }, [state.auth.token]);

    const cancelActivity = useCallback(async (id: string) => {
        const tk = state.auth.token!;
        await api.delete(`/activities/${id}/delete`, { headers: getAuthHeaders(tk) });
    }, [state.auth.token]);

    const subscribe = useCallback(async (id: string) => {
        const tk = state.auth.token!;
        await api.post(`/activities/${id}/subscribe`, {}, { headers: getAuthHeaders(tk) });
    }, [state.auth.token]);

    const unsubscribe = useCallback(async (id: string) => {
        const tk = state.auth.token!;
        await api.delete(`/activities/${id}/unsubscribe`, { headers: getAuthHeaders(tk) });
    }, [state.auth.token]);

    const approveParticipant = useCallback(async (activityId: string, participantId: string, approved: boolean) => {
        const tk = state.auth.token!;
        await api.put(`/activities/${activityId}/approve`, { participantId, approved }, { headers: getAuthHeaders(tk) });
    }, [state.auth.token]);

    const checkIn = useCallback(async (activityId: string, code: string) => {
        const tk = state.auth.token!;
        await api.put(`/activities/${activityId}/check-in`, { confirmationCode: code }, { headers: getAuthHeaders(tk) });
    }, [state.auth.token]);

    const conclude = useCallback(async (activityId: string) => {
        const tk = state.auth.token!;
        await api.put(`/activities/${activityId}/conclude`, {}, { headers: getAuthHeaders(tk) });
    }, [state.auth.token]);

    return (
        <AppContext.Provider value={{
            auth: {
                ...state.auth,
                login,
                logout,
                register,
                updateProfile,
                updateAvatar,
                updatePreferences,
                deactivate,
            },
            activity: {
                ...state.activity,
                loadActivities,
                loadCategories,
                createActivity,
                updateActivity,
                cancelActivity,
                subscribe,
                unsubscribe,
                approveParticipant,
                checkIn,
                conclude,
            },
        }}>
            {children}
        </AppContext.Provider>
    );
}
