import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, User, Phone, PawPrint, Wallet, StickyNote } from 'lucide-react';
import { memberApi } from '@/api';
import { useAppStore } from '@/store';
import { useAppData } from '@/hooks/useAppData';
import type { CreateMemberData } from '@/types';

export default function NewMember() {
  const navigate = useNavigate();
  const { addToast } = useAppStore();
  const { refreshMembers } = useAppData();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<CreateMemberData>({
    name: '',
    phone: '',
    pet_name: '',
    pet_breed: '',
    pet_gender: '',
    balance: 0,
    remark: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = '请输入姓名';
    if (!formData.phone.trim()) newErrors.phone = '请输入电话';
    if (formData.phone && !/^1[3-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = '请输入有效的手机号码';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await memberApi.create({
        ...formData,
        balance: formData.balance || 0,
      });
      if (result.success) {
        addToast('success', '会员创建成功');
        refreshMembers();
        navigate('/members');
      } else {
        addToast('error', '创建失败');
      }
    } catch (error) {
      addToast('error', '创建失败');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof CreateMemberData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/members" className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-zinc-600" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold font-display text-zinc-900">新增会员</h2>
          <p className="text-zinc-500 mt-1">填写会员信息注册新会员</p>
        </div>
      </div>

      <div className="card p-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                <User className="w-4 h-4 inline mr-1" />
                姓名 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="请输入会员姓名"
                className={`w-full px-4 py-3 bg-zinc-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  errors.name ? 'border-red-300' : 'border-zinc-200'
                }`}
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                <Phone className="w-4 h-4 inline mr-1" />
                电话 <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="请输入手机号码"
                className={`w-full px-4 py-3 bg-zinc-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  errors.phone ? 'border-red-300' : 'border-zinc-200'
                }`}
              />
              {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                <PawPrint className="w-4 h-4 inline mr-1" />
                宠物名
              </label>
              <input
                type="text"
                value={formData.pet_name || ''}
                onChange={(e) => handleChange('pet_name', e.target.value)}
                placeholder="请输入宠物名称"
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                <PawPrint className="w-4 h-4 inline mr-1" />
                宠物品种
              </label>
              <input
                type="text"
                value={formData.pet_breed || ''}
                onChange={(e) => handleChange('pet_breed', e.target.value)}
                placeholder="请输入宠物品种"
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                宠物性别
              </label>
              <div className="flex gap-4">
                {['公', '母'].map((gender) => (
                  <label key={gender} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="pet_gender"
                      value={gender}
                      checked={formData.pet_gender === gender}
                      onChange={(e) => handleChange('pet_gender', e.target.value)}
                      className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-zinc-700">{gender}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                <Wallet className="w-4 h-4 inline mr-1" />
                初始余额
              </label>
              <input
                type="number"
                value={formData.balance || ''}
                onChange={(e) => handleChange('balance', parseFloat(e.target.value) || 0)}
                placeholder="请输入初始余额"
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">
              <StickyNote className="w-4 h-4 inline mr-1" />
              备注
            </label>
            <textarea
              value={formData.remark || ''}
              onChange={(e) => handleChange('remark', e.target.value)}
              placeholder="请输入备注信息"
              rows={3}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Link to="/members" className="flex-1 btn-secondary text-center">
              取消
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn-primary disabled:opacity-50"
            >
              {loading ? '提交中...' : '创建会员'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
