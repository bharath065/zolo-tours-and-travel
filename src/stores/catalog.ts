import { create } from 'zustand';
import type {
  AdminUserRecord,
  BlogArticle,
  EnquiryRecord,
  MarkupRule,
  MediaAsset,
  OfferCampaign,
  SubAgent,
  TravelPackage,
  WebsitePageRecord,
} from '@/types';
import { INITIAL_PACKAGES } from '@/services/mock/packages';
import { INITIAL_BLOG_ARTICLES } from '@/services/mock/blog';
import { INITIAL_OFFERS } from '@/services/mock/offers';
import {
  type B2BBookingSample,
  INITIAL_ADMIN_USERS,
  INITIAL_B2B_BOOKINGS,
  INITIAL_ENQUIRIES,
  INITIAL_MARKUP_RULES,
  INITIAL_MEDIA_ASSETS,
  INITIAL_SUB_AGENTS,
  INITIAL_WEBSITE_PAGES,
} from '@/services/mock/portalData';
import { safeReadStorage, safeWriteStorage } from '@/utils/storage';

const STORAGE_KEYS = {
  packages: 'saes-demo-packages',
  blogs: 'saes-demo-blogs',
  offers: 'saes-demo-offers',
  enquiries: 'saes-demo-enquiries',
  users: 'saes-demo-admin-users',
  markup: 'saes-demo-b2b-markup',
  subAgents: 'saes-demo-b2b-subagents',
  b2bBookings: 'saes-demo-b2b-bookings',
  media: 'saes-demo-media',
  pages: 'saes-demo-pages',
  adminSettings: 'saes-demo-admin-settings',
};

export interface AdminSettingsState {
  siteName: string;
  defaultCurrency: 'INR' | 'USD' | 'EUR';
  defaultLanguage: 'English' | 'Tamil' | 'Hindi';
  timezone: 'IST' | 'UTC';
  notifyNewBooking: boolean;
  notifyRecoveryAlert: boolean;
  notifySystemUpdates: boolean;
  smtpHost: string;
  smtpEmail: string;
  twoFactorEnabled: boolean;
  rateLimitEnabled: boolean;
  autoLogoutMinutes: number;
  logRetentionDays: number;
}

const DEFAULT_ADMIN_SETTINGS: AdminSettingsState = {
  siteName: 'Zolo tours & travels',
  defaultCurrency: 'INR',
  defaultLanguage: 'English',
  timezone: 'IST',
  notifyNewBooking: true,
  notifyRecoveryAlert: true,
  notifySystemUpdates: false,
  smtpHost: 'smtp.demo.saestravels.local',
  smtpEmail: 'noreply-demo@saestravels.example',
  twoFactorEnabled: true,
  rateLimitEnabled: true,
  autoLogoutMinutes: 30,
  logRetentionDays: 90,
};

interface CatalogState {
  packages: TravelPackage[];
  blogs: BlogArticle[];
  offers: OfferCampaign[];
  enquiries: EnquiryRecord[];
  users: AdminUserRecord[];
  markupRules: MarkupRule[];
  subAgents: SubAgent[];
  b2bBookings: B2BBookingSample[];
  mediaAssets: MediaAsset[];
  websitePages: WebsitePageRecord[];
  adminSettings: AdminSettingsState;

  // Package actions
  addPackage: (pkg: TravelPackage) => void;
  updatePackage: (id: string, updates: Partial<TravelPackage>) => void;
  deletePackage: (id: string) => void;

  // Blog actions
  addBlog: (post: BlogArticle) => void;
  updateBlog: (id: string, updates: Partial<BlogArticle>) => void;
  deleteBlog: (id: string) => void;

  // Offer actions
  addOffer: (offer: OfferCampaign) => void;
  updateOffer: (id: string, updates: Partial<OfferCampaign>) => void;
  deleteOffer: (id: string) => void;

  // Enquiry actions
  addEnquiry: (enquiry: Omit<EnquiryRecord, 'id' | 'reference' | 'status' | 'assignedAgent' | 'createdAt' | 'internalNotes'>) => EnquiryRecord;
  updateEnquiry: (id: string, updates: Partial<EnquiryRecord>) => void;

  // Admin User actions
  addUser: (user: Omit<AdminUserRecord, 'id' | 'bookingCount' | 'joinDate'>) => void;
  updateUser: (id: string, updates: Partial<AdminUserRecord>) => void;

  // B2B actions
  saveMarkupRules: (rules: MarkupRule[]) => void;
  resetMarkupRules: () => void;
  addSubAgent: (agent: Omit<SubAgent, 'id' | 'bookingsCount' | 'joinedDate'>) => void;
  updateSubAgent: (id: string, updates: Partial<SubAgent>) => void;
  deleteSubAgent: (id: string) => void;

  // Media & Page CMS actions
  addMediaAsset: (asset: Omit<MediaAsset, 'id' | 'addedAt'>) => void;
  deleteMediaAsset: (id: string) => void;
  updateWebsitePage: (id: string, updates: Partial<WebsitePageRecord>) => void;

  // Settings & backup
  saveAdminSettings: (settings: AdminSettingsState) => void;
  exportBackupJson: () => string;
  restoreBackupJson: (rawJson: string) => boolean;
  resetAllDemoData: () => void;
}

function read<T>(key: string, fallback: T): T {
  return typeof window !== 'undefined' ? safeReadStorage<T>(key, fallback) : fallback;
}

export const useCatalogStore = create<CatalogState>((set, get) => ({
  packages: read(STORAGE_KEYS.packages, INITIAL_PACKAGES),
  blogs: read(STORAGE_KEYS.blogs, INITIAL_BLOG_ARTICLES),
  offers: read(STORAGE_KEYS.offers, INITIAL_OFFERS),
  enquiries: read(STORAGE_KEYS.enquiries, INITIAL_ENQUIRIES),
  users: read(STORAGE_KEYS.users, INITIAL_ADMIN_USERS),
  markupRules: read(STORAGE_KEYS.markup, INITIAL_MARKUP_RULES),
  subAgents: read(STORAGE_KEYS.subAgents, INITIAL_SUB_AGENTS),
  b2bBookings: read(STORAGE_KEYS.b2bBookings, INITIAL_B2B_BOOKINGS),
  mediaAssets: read(STORAGE_KEYS.media, INITIAL_MEDIA_ASSETS),
  websitePages: read(STORAGE_KEYS.pages, INITIAL_WEBSITE_PAGES),
  adminSettings: read(STORAGE_KEYS.adminSettings, DEFAULT_ADMIN_SETTINGS),

  addPackage: (pkg) => {
    const next = [pkg, ...get().packages];
    safeWriteStorage(STORAGE_KEYS.packages, next);
    set({ packages: next });
  },
  updatePackage: (id, updates) => {
    const next = get().packages.map((p) => (p.id === id ? { ...p, ...updates } : p));
    safeWriteStorage(STORAGE_KEYS.packages, next);
    set({ packages: next });
  },
  deletePackage: (id) => {
    const next = get().packages.filter((p) => p.id !== id);
    safeWriteStorage(STORAGE_KEYS.packages, next);
    set({ packages: next });
  },

  addBlog: (post) => {
    const next = [post, ...get().blogs];
    safeWriteStorage(STORAGE_KEYS.blogs, next);
    set({ blogs: next });
  },
  updateBlog: (id, updates) => {
    const next = get().blogs.map((b) => (b.id === id ? { ...b, ...updates } : b));
    safeWriteStorage(STORAGE_KEYS.blogs, next);
    set({ blogs: next });
  },
  deleteBlog: (id) => {
    const next = get().blogs.filter((b) => b.id !== id);
    safeWriteStorage(STORAGE_KEYS.blogs, next);
    set({ blogs: next });
  },

  addOffer: (offer) => {
    const next = [offer, ...get().offers];
    safeWriteStorage(STORAGE_KEYS.offers, next);
    set({ offers: next });
  },
  updateOffer: (id, updates) => {
    const next = get().offers.map((o) => (o.id === id ? { ...o, ...updates } : o));
    safeWriteStorage(STORAGE_KEYS.offers, next);
    set({ offers: next });
  },
  deleteOffer: (id) => {
    const next = get().offers.filter((o) => o.id !== id);
    safeWriteStorage(STORAGE_KEYS.offers, next);
    set({ offers: next });
  },

  addEnquiry: (input) => {
    const refNum = Math.floor(100 + Math.random() * 899);
    const created: EnquiryRecord = {
      ...input,
      id: `enq-${Date.now()}`,
      reference: `ENQ-2026-${refNum}`,
      status: 'Open',
      assignedAgent: 'Zolo Holidays Desk (Unassigned)',
      createdAt: new Date().toISOString().split('T')[0],
      internalNotes: ['Frontend demonstration enquiry captured locally.'],
    };
    const next = [created, ...get().enquiries];
    safeWriteStorage(STORAGE_KEYS.enquiries, next);
    set({ enquiries: next });
    return created;
  },
  updateEnquiry: (id, updates) => {
    const next = get().enquiries.map((e) => (e.id === id ? { ...e, ...updates } : e));
    safeWriteStorage(STORAGE_KEYS.enquiries, next);
    set({ enquiries: next });
  },

  addUser: (user) => {
    const record: AdminUserRecord = {
      ...user,
      id: `usr-${Date.now()}`,
      bookingCount: 0,
      joinDate: new Date().toISOString().split('T')[0],
    };
    const next = [record, ...get().users];
    safeWriteStorage(STORAGE_KEYS.users, next);
    set({ users: next });
  },
  updateUser: (id, updates) => {
    const next = get().users.map((u) => (u.id === id ? { ...u, ...updates } : u));
    safeWriteStorage(STORAGE_KEYS.users, next);
    set({ users: next });
  },

  saveMarkupRules: (rules) => {
    safeWriteStorage(STORAGE_KEYS.markup, rules);
    set({ markupRules: rules });
  },
  resetMarkupRules: () => {
    safeWriteStorage(STORAGE_KEYS.markup, INITIAL_MARKUP_RULES);
    set({ markupRules: INITIAL_MARKUP_RULES });
  },

  addSubAgent: (agent) => {
    const record: SubAgent = {
      ...agent,
      id: `sub-${Date.now()}`,
      bookingsCount: 0,
      joinedDate: new Date().toISOString().split('T')[0],
    };
    const next = [record, ...get().subAgents];
    safeWriteStorage(STORAGE_KEYS.subAgents, next);
    set({ subAgents: next });
  },
  updateSubAgent: (id, updates) => {
    const next = get().subAgents.map((s) => (s.id === id ? { ...s, ...updates } : s));
    safeWriteStorage(STORAGE_KEYS.subAgents, next);
    set({ subAgents: next });
  },
  deleteSubAgent: (id) => {
    const next = get().subAgents.filter((s) => s.id !== id);
    safeWriteStorage(STORAGE_KEYS.subAgents, next);
    set({ subAgents: next });
  },

  addMediaAsset: (asset) => {
    const record: MediaAsset = {
      ...asset,
      id: `med-${Date.now()}`,
      addedAt: new Date().toISOString().split('T')[0],
    };
    const next = [record, ...get().mediaAssets];
    safeWriteStorage(STORAGE_KEYS.media, next);
    set({ mediaAssets: next });
  },
  deleteMediaAsset: (id) => {
    const next = get().mediaAssets.filter((m) => m.id !== id);
    safeWriteStorage(STORAGE_KEYS.media, next);
    set({ mediaAssets: next });
  },
  updateWebsitePage: (id, updates) => {
    const next = get().websitePages.map((p) => (p.id === id ? { ...p, ...updates } : p));
    safeWriteStorage(STORAGE_KEYS.pages, next);
    set({ websitePages: next });
  },

  saveAdminSettings: (adminSettings) => {
    safeWriteStorage(STORAGE_KEYS.adminSettings, adminSettings);
    set({ adminSettings });
  },

  exportBackupJson: () => {
    const state = get();
    return JSON.stringify(
      {
        version: '3.0-demo',
        exportedAt: new Date().toISOString(),
        packages: state.packages,
        blogs: state.blogs,
        offers: state.offers,
        enquiries: state.enquiries,
        users: state.users,
        markupRules: state.markupRules,
        subAgents: state.subAgents,
        mediaAssets: state.mediaAssets,
        websitePages: state.websitePages,
        adminSettings: state.adminSettings,
      },
      null,
      2,
    );
  },

  restoreBackupJson: (rawJson) => {
    try {
      const parsed = JSON.parse(rawJson);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.packages)) {
        return false;
      }
      if (Array.isArray(parsed.packages)) safeWriteStorage(STORAGE_KEYS.packages, parsed.packages);
      if (Array.isArray(parsed.blogs)) safeWriteStorage(STORAGE_KEYS.blogs, parsed.blogs);
      if (Array.isArray(parsed.offers)) safeWriteStorage(STORAGE_KEYS.offers, parsed.offers);
      if (Array.isArray(parsed.enquiries)) safeWriteStorage(STORAGE_KEYS.enquiries, parsed.enquiries);
      if (Array.isArray(parsed.users)) safeWriteStorage(STORAGE_KEYS.users, parsed.users);
      if (Array.isArray(parsed.markupRules)) safeWriteStorage(STORAGE_KEYS.markup, parsed.markupRules);
      if (Array.isArray(parsed.subAgents)) safeWriteStorage(STORAGE_KEYS.subAgents, parsed.subAgents);
      if (Array.isArray(parsed.mediaAssets)) safeWriteStorage(STORAGE_KEYS.media, parsed.mediaAssets);
      if (Array.isArray(parsed.websitePages)) safeWriteStorage(STORAGE_KEYS.pages, parsed.websitePages);
      if (parsed.adminSettings) safeWriteStorage(STORAGE_KEYS.adminSettings, parsed.adminSettings);

      set({
        packages: parsed.packages || INITIAL_PACKAGES,
        blogs: parsed.blogs || INITIAL_BLOG_ARTICLES,
        offers: parsed.offers || INITIAL_OFFERS,
        enquiries: parsed.enquiries || INITIAL_ENQUIRIES,
        users: parsed.users || INITIAL_ADMIN_USERS,
        markupRules: parsed.markupRules || INITIAL_MARKUP_RULES,
        subAgents: parsed.subAgents || INITIAL_SUB_AGENTS,
        mediaAssets: parsed.mediaAssets || INITIAL_MEDIA_ASSETS,
        websitePages: parsed.websitePages || INITIAL_WEBSITE_PAGES,
        adminSettings: parsed.adminSettings || DEFAULT_ADMIN_SETTINGS,
      });
      return true;
    } catch {
      return false;
    }
  },

  resetAllDemoData: () => {
    safeWriteStorage(STORAGE_KEYS.packages, INITIAL_PACKAGES);
    safeWriteStorage(STORAGE_KEYS.blogs, INITIAL_BLOG_ARTICLES);
    safeWriteStorage(STORAGE_KEYS.offers, INITIAL_OFFERS);
    safeWriteStorage(STORAGE_KEYS.enquiries, INITIAL_ENQUIRIES);
    safeWriteStorage(STORAGE_KEYS.users, INITIAL_ADMIN_USERS);
    safeWriteStorage(STORAGE_KEYS.markup, INITIAL_MARKUP_RULES);
    safeWriteStorage(STORAGE_KEYS.subAgents, INITIAL_SUB_AGENTS);
    safeWriteStorage(STORAGE_KEYS.media, INITIAL_MEDIA_ASSETS);
    safeWriteStorage(STORAGE_KEYS.pages, INITIAL_WEBSITE_PAGES);
    safeWriteStorage(STORAGE_KEYS.adminSettings, DEFAULT_ADMIN_SETTINGS);
    set({
      packages: INITIAL_PACKAGES,
      blogs: INITIAL_BLOG_ARTICLES,
      offers: INITIAL_OFFERS,
      enquiries: INITIAL_ENQUIRIES,
      users: INITIAL_ADMIN_USERS,
      markupRules: INITIAL_MARKUP_RULES,
      subAgents: INITIAL_SUB_AGENTS,
      mediaAssets: INITIAL_MEDIA_ASSETS,
      websitePages: INITIAL_WEBSITE_PAGES,
      adminSettings: DEFAULT_ADMIN_SETTINGS,
    });
  },
}));
