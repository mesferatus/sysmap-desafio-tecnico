export type Visibility = 'public' | 'private';
export type ParticipationStatus = 'pending' | 'approved' | 'rejected' | 'confirmed';
export type ActivityStatus = 'scheduled' | 'finished';

export interface Category {
    id: string;
    name: string;
    image?: string;
}

export interface Achievement {
    id: string;
    title: string;
    description: string;
    unlocked: boolean;
}

export interface UserProfile {
    id: string;
    name: string;
    cpf: string;
    email: string;
    avatar?: string;
    xp: number;
    level: number;
    preferences: string[];
    achievements: Achievement[];
}

export interface Participant {
    id?: string;
    userId: string;
    name: string;
    avatar?: string;
    status: ParticipationStatus;
}

export interface Activity {
    id: string;
    title: string;
    description: string;
    image?: string;
    scheduledDate: string;
    visibility: Visibility;
    status: ActivityStatus;
    confirmationCode: string;
    typeId: string;
    organizerId: string;
    organizerName: string;
    participants: Participant[];
    address: {
        latitude: number;
        longitude: number;
    };
}

export interface RegisterBody {
    name: string;
    cpf: string;
    email: string;
    password: string;
}

export interface ActivityBody {
    title: string;
    description: string;
    typeId: string;
    scheduledDate: string;
    private: boolean;
    address: { latitude: number; longitude: number };
    image?: string;
}
