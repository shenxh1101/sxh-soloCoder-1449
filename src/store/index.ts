import { create } from 'zustand';
import type { ToastMessage, Member, ServiceItem, RechargeRule, Appointment } from '../types';

interface AppState {
  toasts: ToastMessage[];
  members: Member[];
  serviceItems: ServiceItem[];
  rechargeRules: RechargeRule[];
  loading: boolean;
  
  addToast: (type: ToastMessage['type'], message: string) => void;
  removeToast: (id: number) => void;
  setMembers: (members: Member[]) => void;
  setServiceItems: (items: ServiceItem[]) => void;
  setRechargeRules: (rules: RechargeRule[]) => void;
  setLoading: (loading: boolean) => void;
}

let toastId = 0;

export const useAppStore = create<AppState>((set) => ({
  toasts: [],
  members: [],
  serviceItems: [],
  rechargeRules: [],
  loading: false,
  
  addToast: (type, message) => {
    const id = ++toastId;
    set((state) => ({
      toasts: [...state.toasts, { id, type, message }],
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 3000);
  },
  
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  
  setMembers: (members) => set({ members }),
  setServiceItems: (serviceItems) => set({ serviceItems }),
  setRechargeRules: (rechargeRules) => set({ rechargeRules }),
  setLoading: (loading) => set({ loading }),
}));
