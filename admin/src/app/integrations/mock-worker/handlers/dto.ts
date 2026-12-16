/** Типы ответов мок-API (контракт для клиентских модулей). */
import type { MediaItem } from "@/common/types/media";

import type { Role } from "../data/types";

export interface CurrentUser {
  id: string;
  name: string;
  username: string;
}

export interface AdminUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: Role;
  banned: boolean;
  bannedReason: string;
  registered: string;
  lastSeen: string;
  items: MediaItem[];
}

export interface ShareInfo {
  code: string;
  owner: string;
  ownerUsername: string;
  includeTodo: boolean;
  includeNotes: boolean;
  created: string;
  views: number;
  active: boolean;
}

export interface AuditEntry {
  at: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
}

export interface FriendUser {
  id: string;
  name: string;
  username: string;
}
