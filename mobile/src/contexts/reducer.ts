import { Activity, Category, UserProfile } from '../types/models';
import { AppState } from './state';

export enum ActionType {
    LOGIN = 'LOGIN',
    LOGOUT = 'LOGOUT',
    SET_USER = 'SET_USER',
    SET_ACTIVITIES = 'SET_ACTIVITIES',
    SET_CATEGORIES = 'SET_CATEGORIES',
}

type Action = {
    type: ActionType;
    payload?: any;
}

export const reducer = (state: AppState, action: Action): AppState => {
    switch (action.type) {
        case ActionType.LOGIN:
            return {
                ...state,
                auth: {
                    ...state.auth,
                    token: action.payload.token,
                    user: action.payload.user,
                    isAuthenticated: true,
                },
            };
        case ActionType.LOGOUT:
            return {
                ...state,
                auth: {
                    ...state.auth,
                    token: null,
                    user: null,
                    isAuthenticated: false,
                },
            };
        case ActionType.SET_USER:
            return {
                ...state,
                auth: {
                    ...state.auth,
                    user: action.payload,
                },
            };
        case ActionType.SET_ACTIVITIES:
            return {
                ...state,
                activity: {
                    ...state.activity,
                    activities: action.payload,
                },
            };
        case ActionType.SET_CATEGORIES:
            return {
                ...state,
                activity: {
                    ...state.activity,
                    categories: action.payload,
                },
            };
        default:
            return state;
    }
};
