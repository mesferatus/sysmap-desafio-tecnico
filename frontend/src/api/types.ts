export type ActivityStatus = "ACTIVE" | "CANCELLED" | "CLOSED";
export type ParticipationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CHECKED_IN";

export interface User {
  id: string;
  name: string;
  email: string;
  cpf: string;
  avatar?: string;
  preferences?: Array<string | ActivityType>;
  level: number;
  xp: number;
  xpToNextLevel: number;
  achievements?: Achievement[];
}

export interface Achievement {
  name: string;
  criterion: string;
}

export interface ActivityType {
  id: string;
  name: string;
  image?: string;
}

export interface Participation {
  id?: string;
  userId: string;
  status: ParticipationStatus;
  user?: User;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  image?: string;
  activityTypeId: string;
  activityType?: ActivityType;
  startDate: string;
  latitude: number;
  longitude: number;
  requiresApproval: boolean;
  status: ActivityStatus;
  organizerId: string;
  organizer?: User;
  participants?: Participation[];
  participation?: Participation;
  checkinCode?: string;
  participantsCount?: number;
}

export interface Paginated<T> {
  data?: T[];
  items?: T[];
  results?: T[];
  total?: number;
  page?: number;
  limit?: number;
}
