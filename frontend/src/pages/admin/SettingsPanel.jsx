import { useState, useEffect } from 'react';
import { adminApi } from '@/services/api';
import { Settings, Save, CheckCircle, Sliders } from 'lucide-react';

export default function SettingsPanel() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    adminApi.getSettings()
      .then((res) => setSettings(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    try {
      await adminApi.updateSettings(settings);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 font-display">
          <Settings size={24} className="text-amber-600" />
          System Settings
        </h1>
      </div>

      {success && (
        <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/15 flex items-center gap-2 text-emerald-705 text-xs font-bold animate-slide-up">
          <CheckCircle size={16} />
          System configuration successfully updated!
        </div>
      )}

      <div className="premium-glass p-8 border-slate-200/50 bg-white/70 relative overflow-hidden shadow-sm">
        {/* Top gradient highlight */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500 to-orange-500" />

        <h2 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2 font-display">
          <Sliders size={20} className="text-amber-600" />
          SLA & Reward Game Mechanics
        </h2>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Resolution Deadline */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                IT Resolution Deadline (mins)
              </label>
              <input
                type="number"
                value={settings.itResolutionMinutes}
                onChange={(e) => handleChange('itResolutionMinutes', parseInt(e.target.value))}
                required
                min={5}
                className="premium-input border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Housekeeping Deadline (mins)
              </label>
              <input
                type="number"
                value={settings.housekeepingResolutionMinutes}
                onChange={(e) => handleChange('housekeepingResolutionMinutes', parseInt(e.target.value))}
                required
                min={5}
                className="premium-input border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Electrical Deadline (mins)
              </label>
              <input
                type="number"
                value={settings.electricalResolutionMinutes}
                onChange={(e) => handleChange('electricalResolutionMinutes', parseInt(e.target.value))}
                required
                min={5}
                className="premium-input border-slate-200"
              />
            </div>

            <div className="border-t border-slate-100 md:col-span-2 my-2" />

            {/* Reward Points */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Base Success Reward Points
              </label>
              <input
                type="number"
                value={settings.rewardPoints}
                onChange={(e) => handleChange('rewardPoints', parseInt(e.target.value))}
                required
                min={1}
                className="premium-input border-slate-200"
              />
            </div>

            {/* Penalty Points */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Base Breach Penalty Points
              </label>
              <input
                type="number"
                value={settings.penaltyPoints}
                onChange={(e) => handleChange('penaltyPoints', parseInt(e.target.value))}
                required
                min={1}
                className="premium-input border-slate-200"
              />
            </div>

            {/* Personal Reward Points */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Personal Reward Points (Employee)
              </label>
              <input
                type="number"
                value={settings.personalRewardPoints}
                onChange={(e) => handleChange('personalRewardPoints', parseInt(e.target.value))}
                required
                min={1}
                className="premium-input border-slate-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full premium-btn premium-btn-primary mt-4"
          >
            {saving ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Updating Rules...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Save size={16} />
                Save Constants
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
