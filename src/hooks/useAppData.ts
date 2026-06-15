import { useEffect } from 'react';
import { useAppStore } from '@/store';
import { memberApi, serviceItemApi, rechargeApi } from '@/api';
import { useAppStore as useStore } from '@/store';

export function useAppData() {
  const { setMembers, setServiceItems, setRechargeRules, setLoading } = useStore();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [members, serviceItems, rechargeRules] = await Promise.all([
          memberApi.getAll(),
          serviceItemApi.getAll(),
          rechargeApi.getRules(),
        ]);
        setMembers(members);
        setServiceItems(serviceItems);
        setRechargeRules(rechargeRules);
      } catch (error) {
        console.error('Failed to load app data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [setMembers, setServiceItems, setRechargeRules, setLoading]);

  const refreshMembers = async () => {
    try {
      const members = await memberApi.getAll();
      setMembers(members);
      return members;
    } catch (error) {
      console.error('Failed to refresh members:', error);
    }
  };

  const refreshServiceItems = async () => {
    try {
      const items = await serviceItemApi.getAll();
      setServiceItems(items);
      return items;
    } catch (error) {
      console.error('Failed to refresh service items:', error);
    }
  };

  const refreshRechargeRules = async () => {
    try {
      const rules = await rechargeApi.getRules();
      setRechargeRules(rules);
      return rules;
    } catch (error) {
      console.error('Failed to refresh recharge rules:', error);
    }
  };

  return {
    refreshMembers,
    refreshServiceItems,
    refreshRechargeRules,
  };
}

export function useMembers() {
  return useAppStore((state) => state.members);
}

export function useServiceItems() {
  return useAppStore((state) => state.serviceItems);
}

export function useRechargeRules() {
  return useAppStore((state) => state.rechargeRules);
}
