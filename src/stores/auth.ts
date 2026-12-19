import { create } from 'zustand';
import type { DemoUser, UserRole } from '@/types';
import { safeReadStorage, safeRemoveStorage, safeWriteStorage } from '@/utils/storage';

const AUTH_KEY = 'saes-user';

const DEFAULT_DEMO_USERS: Record<UserRole, DemoUser> = {
  customer: {
    id: 'u1',
    name: 'Aarav Sundaram (Demo)',
    email: 'demo@saestravels.com',
    phone: '+91 98400 12345',
    city: 'Chennai',
    role: 'customer',
    preferences: ['Beach', 'Mountains', 'Luxury'],
  },
  agent: {
    id: 'agt-1',
    name: 'Ravi Chandran (Agent Demo)',
    email: 'agent@saestravels.com',
    phone: '+91 98410 11223',
    city: 'Chennai',
    role: 'agent',
    agentId: 'AGT-00142',
    agencyName: 'Zolo Partner Holidays (Demo)',
  },
  admin: {
    id: 'adm-1',
    name: 'Zolo Operations Lead (Admin Demo)',
    email: 'admin@saestravels.com',
    phone: '+91 98400 00001',
    city: 'Chennai',
    role: 'admin',
  },
};

interface AuthState {
  user: DemoUser | null;
  loginDemo: (role: UserRole, overrides?: Partial<DemoUser>) => DemoUser;
  registerDemo: (input: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  }) => DemoUser;
  updateProfile: (updates: Partial<DemoUser>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: typeof window !== 'undefined' ? safeReadStorage<DemoUser | null>(AUTH_KEY, null) : null,

  loginDemo: (role, overrides) => {
    const base = DEFAULT_DEMO_USERS[role];
    const nextUser: DemoUser = { ...base, ...overrides, role };
    safeWriteStorage(AUTH_KEY, nextUser);
    set({ user: nextUser });
    return nextUser;
  },

  registerDemo: ({ firstName, lastName, email, phone }) => {
    const nextUser: DemoUser = {
      id: `u-${Date.now()}`,
      name: `${firstName} ${lastName}`.trim(),
      email,
      phone,
      city: 'Chennai',
      role: 'customer',
      preferences: ['Beach', 'Mountains'],
    };
    safeWriteStorage(AUTH_KEY, nextUser);
    set({ user: nextUser });
    return nextUser;
  },

  updateProfile: (updates) => {
    const current = get().user || DEFAULT_DEMO_USERS.customer;
    const nextUser = { ...current, ...updates };
    safeWriteStorage(AUTH_KEY, nextUser);
    set({ user: nextUser });
  },

  logout: () => {
    safeRemoveStorage(AUTH_KEY);
    set({ user: null });
  },
}));
