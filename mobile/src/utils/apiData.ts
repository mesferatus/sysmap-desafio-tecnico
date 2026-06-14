import { Platform } from 'react-native';
import { Activity, Category, Participant } from '../types/models';

function normalizeUrl(value?: string) {
    if (!value) return value;
    if (Platform.OS !== 'android') return value;
    return value.replace('http://localhost:', 'http://10.0.2.2:');
}

export function normalizeCategory(raw: any): Category {
    return {
        ...raw,
        image: normalizeUrl(raw.image ?? raw.imageUrl ?? raw.icon),
    };
}

export function normalizeUser(raw: any) {
    return {
        ...raw,
        avatar: normalizeUrl(raw.avatar ?? raw.avatarUrl),
        achievements: (raw.achievements ?? []).map((achievement: any, index: number) => ({
            id: achievement.id ?? achievement.name ?? `achievement-${index}`,
            title: achievement.title ?? achievement.name ?? 'Conquista desbloqueada',
            description: achievement.description ?? achievement.criterion ?? '',
            unlocked: achievement.unlocked ?? true,
        })),
    };
}

function participantPlaceholders(count: number): Participant[] {
    return Array.from({ length: count }, (_, index) => ({
        userId: `participant-${index}`,
        name: `Participante ${index + 1}`,
        status: 'approved',
    }));
}

function normalizeParticipants(rawParticipants: any[] | undefined, count: number): Participant[] {
    if (!rawParticipants?.length) return participantPlaceholders(count);
    return rawParticipants.map((participant, index) => {
        const rawStatus = participant.status ?? participant.subscriptionStatus;
        const status = rawStatus === 'WAITING' ? 'pending' : rawStatus?.toLowerCase?.() ?? 'approved';
        return {
            id: participant.id,
            userId: participant.userId ?? participant.user?.id ?? `participant-${index}`,
            name: participant.name ?? participant.user?.name ?? `Participante ${index + 1}`,
            avatar: normalizeUrl(participant.avatar ?? participant.user?.avatar),
            status,
        };
    });
}

export function normalizeActivity(raw: any, categories: Category[] = []): Activity {
    const scheduledDate = raw.scheduledDate ?? raw.date ?? new Date().toISOString();
    const participantCount = raw.participantCount ?? raw.participants?.length ?? 0;
    const completedAt = raw.completedAt ?? raw.finishedAt;
    const typeId = raw.typeId
        ?? raw.activityTypeId
        ?? raw.type?.id
        ?? categories.find(category => category.name === raw.type)?.id
        ?? raw.type;

    return {
        ...raw,
        image: normalizeUrl(raw.image ?? raw.imageUrl),
        scheduledDate,
        visibility: raw.visibility ?? (raw.private ? 'private' : 'public'),
        status: raw.status ?? (completedAt || new Date(scheduledDate) < new Date() ? 'finished' : 'scheduled'),
        typeId,
        organizerId: raw.organizerId ?? raw.creator?.id ?? raw.creatorId,
        organizerName: raw.organizerName ?? raw.creator?.name ?? '',
        confirmationCode: raw.confirmationCode ?? '',
        participants: normalizeParticipants(raw.participants, participantCount),
        address: raw.address ?? {
            latitude: Number(raw.latitude ?? 0),
            longitude: Number(raw.longitude ?? 0),
        },
    };
}
