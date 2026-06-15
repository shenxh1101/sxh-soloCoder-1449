import { useState, useEffect, useCallback } from 'react';
import { Wallet, Gift, Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Check } from 'lucide-react';
import { rechargeApi, memberApi } from '@/api';
import { useAppStore } from '@/store';
import { useMembers, useAppData } from '@/hooks/useAppData';
import type { RechargeRule } from '@/types';
import { formatCurrency } from '@/utils';
import Modal from '@/components/Modal';

type TabType = 'recharge' | 'rules';

export default function Recharge() {
  const [activeTab, setActiveTab] = useState<TabType>('recharge');
  const [selectedMemberId, setSelectedMemberId] = useState<number | ''>('');
  const [amount, setAmount] = useState('');
  const [bonus, setBonus] = useState(0);
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [rules, setRules] = useState<RechargeRule[]>([]);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [editingRule, setEditingRule] = useState<RechargeRule | null>(null);
  const [ruleForm, setRuleForm] = useState({ recharge_amount: '', bonus_amount: '' });
  const [confirmId, setConfirmId] = useState<'delete' | 'recharge' | number | null>(null);

  const { addToast } = useAppStore();
  const members = useMembers();
  const { refreshMembers, refreshRechargeRules } = useAppData();

  const selectedMember = members.find((m) => m.id === selectedMemberId);
  const currentBalance = selectedMember?.balance || 0;
  const rechargeAmount = parseFloat(amount) || 0;
  const newBalance = currentBalance + rechargeAmount + bonus;

  const loadRules = useCallback(async () => {
    try { setRules(await rechargeApi.getRules(false)); }
    catch { addToast('error', '加载规则失败'); }
  }, [addToast]);

  useEffect(() => { if (activeTab === 'rules') loadRules(); }, [activeTab, loadRules]);

  useEffect(() => {
    if (!rechargeAmount || rechargeAmount <= 0) { setBonus(0); return; }
    const timer = setTimeout(async () => {
      setCalculating(true);
      try { setBonus((await rechargeApi.calculateBonus(rechargeAmount)).bonus); }
      catch { addToast('error', '计算赠送金额失败'); }
      finally { setCalculating(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [rechargeAmount, addToast]);

  const handleRecharge = async () => {
    if (!selectedMemberId || !rechargeAmount) return;
    setLoading(true);
    try {
      const r = await memberApi.recharge(selectedMemberId as number, rechargeAmount);
      if (r.success) {
        addToast('success', `充值成功！赠送 ${formatCurrency(r.bonus)}，新余额 ${formatCurrency(r.newBalance)}`);
        setAmount(''); setBonus(0); setSelectedMemberId(''); refreshMembers();
      } else addToast('error', r.error || '充值失败');
    } catch { addToast('error', '充值失败'); }
    finally { setLoading(false); setConfirmId(null); }
  };

  const handleSaveRule = async () => {
    const rechargeAmountVal = parseFloat(ruleForm.recharge_amount);
    const bonusAmountVal = parseFloat(ruleForm.bonus_amount);
    if (!rechargeAmountVal || !bonusAmountVal || rechargeAmountVal <= 0 || bonusAmountVal < 0) {
      addToast('error', '请输入有效的金额'); return;
    }
    setLoading(true);
    try {
      if (editingRule) await rechargeApi.updateRule(editingRule.id, { recharge_amount: rechargeAmountVal, bonus_amount: bonusAmountVal });
      else await rechargeApi.createRule({ recharge_amount: rechargeAmountVal, bonus_amount: bonusAmountVal, is_active: 1 });
      addToast('success', editingRule ? '规则更新成功' : '规则创建成功');
      setShowRuleModal(false); setEditingRule(null); setRuleForm({ recharge_amount: '', bonus_amount: '' });
      loadRules(); refreshRechargeRules();
    } catch { addToast('error', '保存失败'); }
    finally { setLoading(false); }
  };

  const handleToggleRule = async (rule: RechargeRule) => {
    try {
      await rechargeApi.updateRule(rule.id, { is_active: rule.is_active ? 0 : 1 });
      addToast('success', rule.is_active ? '规则已禁用' : '规则已启用');
      loadRules(); refreshRechargeRules();
    } catch { addToast('error', '操作失败'); }
  };

  const handleDeleteRule = async (id: number) => {
    try { await rechargeApi.deleteRule(id); addToast('success', '规则已删除'); loadRules(); refreshRechargeRules(); }
    catch { addToast('error', '删除失败'); }
    finally { setConfirmId(null); }
  };

  const openRuleModal = (rule?: RechargeRule) => {
    if (rule) { setEditingRule(rule); setRuleForm({ recharge_amount: String(rule.recharge_amount), bonus_amount: String(rule.bonus_amount) }); }
    else { setEditingRule(null); setRuleForm({ recharge_amount: '', bonus_amount: '' }); }
    setShowRuleModal(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold font-display text-zinc-900">充值管理</h2>
        <p className="text-zinc-500 mt-1">会员充值和充值规则管理</p>
      </div>

      <div className="flex gap-2 border-b border-zinc-200">
        {[{ key: 'recharge' as TabType, label: '会员充值', icon: Wallet }, { key: 'rules' as TabType, label: '充值规则', icon: Gift }].map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setActiveTab(key)} className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors ${activeTab === key ? 'border-primary-500 text-primary-600' : 'border-transparent text-zinc-500 hover:text-zinc-700'}`}>
            <Icon className="w-5 h-5" />{label}
          </button>
        ))}
      </div>

      {activeTab === 'recharge' && (
        <div className="card p-6">
          <div className="grid gap-6 max-w-xl">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">选择会员</label>
              <select value={selectedMemberId} onChange={(e) => setSelectedMemberId(e.target.value ? Number(e.target.value) : '')} className="input">
                <option value="">请选择会员</option>
                {members.map((m) => <option key={m.id} value={m.id}>{m.name} - {m.phone} (余额: {formatCurrency(m.balance)})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">充值金额</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">¥</span>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="请输入充值金额" className="input pl-10" />
              </div>
            </div>
            {selectedMember && (
              <div className="bg-zinc-50 rounded-xl p-5 space-y-3">
                <div className="flex justify-between"><span className="text-zinc-600">当前余额</span><span className="font-semibold">{formatCurrency(currentBalance)}</span></div>
                <div className="flex justify-between"><span className="text-zinc-600">充值金额</span><span className="font-semibold">{formatCurrency(rechargeAmount)}</span></div>
                <div className="flex justify-between"><span className="text-zinc-600">赠送金额 {calculating && <span className="text-xs">(计算中...)</span>}</span><span className="font-semibold text-green-600">+ {formatCurrency(bonus)}</span></div>
                <div className="border-t border-zinc-200 pt-3 flex justify-between">
                  <span className="font-medium">充值后余额</span>
                  <span className="text-xl font-bold text-primary-600">{formatCurrency(newBalance)}</span>
                </div>
              </div>
            )}
            <button onClick={() => setConfirmId('recharge')} disabled={!selectedMemberId || !rechargeAmount || loading} className="btn-primary w-full disabled:opacity-50">
              {loading ? '处理中...' : '确认充值'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'rules' && (
        <div className="card p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-zinc-900">充值规则列表</h3>
            <button onClick={() => openRuleModal()} className="btn-primary flex items-center gap-2"><Plus className="w-5 h-5" />新增规则</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-600">充值金额</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-600">赠送金额</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-600">状态</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-zinc-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <tr key={rule.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                    <td className="py-4 px-4 font-medium">{formatCurrency(rule.recharge_amount)}</td>
                    <td className="py-4 px-4 text-green-600 font-medium">{formatCurrency(rule.bonus_amount)}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${rule.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {rule.is_active ? '已启用' : '已禁用'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleToggleRule(rule)} className="p-2 hover:bg-zinc-100 rounded-lg">
                          {rule.is_active ? <ToggleRight className="w-5 h-5 text-green-500" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
                        </button>
                        <button onClick={() => openRuleModal(rule)} className="p-2 hover:bg-zinc-100 rounded-lg"><Edit2 className="w-5 h-5 text-zinc-500" /></button>
                        <button onClick={() => setConfirmId(rule.id)} className="p-2 hover:bg-red-100 rounded-lg"><Trash2 className="w-5 h-5 text-red-500" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {rules.length === 0 && <tr><td colSpan={4} className="py-12 text-center text-zinc-500">暂无充值规则</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={showRuleModal} onClose={() => setShowRuleModal(false)} title={editingRule ? '编辑规则' : '新增规则'} size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">充值金额</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">¥</span>
              <input type="number" value={ruleForm.recharge_amount} onChange={(e) => setRuleForm({ ...ruleForm, recharge_amount: e.target.value })} placeholder="请输入充值金额" className="input pl-10" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">赠送金额</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">¥</span>
              <input type="number" value={ruleForm.bonus_amount} onChange={(e) => setRuleForm({ ...ruleForm, bonus_amount: e.target.value })} placeholder="请输入赠送金额" className="input pl-10" />
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <button onClick={() => setShowRuleModal(false)} className="btn-secondary">取消</button>
            <button onClick={handleSaveRule} disabled={loading} className="btn-primary">{loading ? '保存中...' : '保存'}</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={confirmId !== null} onClose={() => setConfirmId(null)} title={confirmId === 'recharge' ? '确认充值' : '确认删除'} size="sm">
        {confirmId === 'recharge' ? (
          <div className="space-y-3 mb-6">
            <p className="text-zinc-600">确定要为 <span className="font-semibold">{selectedMember?.name}</span> 充值 <span className="font-semibold text-primary-600">{formatCurrency(rechargeAmount)}</span> 吗？</p>
            <div className="bg-green-50 rounded-lg p-3">
              <p className="text-sm text-green-700">赠送金额：<span className="font-semibold">{formatCurrency(bonus)}</span></p>
              <p className="text-sm text-green-700">充值后余额：<span className="font-semibold">{formatCurrency(newBalance)}</span></p>
            </div>
          </div>
        ) : <p className="text-zinc-600 mb-6">确定要删除这个充值规则吗？此操作无法撤销。</p>}
        <div className="flex gap-3 justify-end">
          <button onClick={() => setConfirmId(null)} className="btn-secondary">取消</button>
          <button onClick={() => confirmId === 'recharge' ? handleRecharge() : typeof confirmId === 'number' && handleDeleteRule(confirmId)} disabled={loading} className="btn-primary">
            <Check className="w-4 h-4 mr-1" />{loading ? '处理中...' : confirmId === 'recharge' ? '确认充值' : '确认删除'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
