import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sliders } from 'lucide-react';

const PREFERENCES = [
  'Women',
  'Men',
  'Non-binary',
  'Genderqueer',
  'Genderfluid',
  'Agender',
  'Two-Spirit',
  'Transgender',
  'Intersex',
  'Everyone',
];

const SEXUALITIES = [
  'Straight',
  'Gay',
  'Lesbian',
  'Bisexual',
  'Pansexual',
  'Queer',
  'Asexual',
  'Demisexual',
  'Fluid',
  'Questioning',
];

interface DiscoverSettingsProps {
  open: boolean;
  onClose: () => void;
}

export function DiscoverSettings({ open, onClose }: DiscoverSettingsProps) {
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>(['Everyone']);
  const [selectedSexuality, setSelectedSexuality] = useState<string[]>([]);

  const toggleChip = (
    value: string,
    list: string[],
    setter: (v: string[]) => void
  ) => {
    setter(
      list.includes(value) ? list.filter(v => v !== value) : [...list, value]
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md overflow-y-auto"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            style={{
              background: 'rgba(10, 10, 20, 0.85)',
              backdropFilter: 'blur(24px)',
              borderLeft: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '-20px 0 60px rgba(0,0,0,0.5)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div className="flex items-center gap-3">
                <Sliders size={18} className="text-amber-400" />
                <h2 className="text-lg font-black text-white tracking-tight">
                  Discovery Settings
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/5 rounded-xl transition-colors"
              >
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* â”€â”€â”€ Show Me (Gender Preferences) â”€â”€â”€ */}
              <div>
                <span className="text-sm font-bold text-white block mb-3">
                  Show Me
                </span>
                <div className="flex flex-wrap gap-2">
                  {PREFERENCES.map(pref => {
                    const active = selectedPrefs.includes(pref);
                    return (
                      <button
                        key={pref}
                        onClick={() =>
                          toggleChip(pref, selectedPrefs, setSelectedPrefs)
                        }
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                          active
                            ? 'text-white shadow-[0_0_12px_rgba(236,72,153,0.3)]'
                            : 'text-gray-400 hover:text-white border border-white/10 hover:border-white/20'
                        }`}
                        style={
                          active
                            ? {
                                background:
                                  'linear-gradient(135deg, rgba(236,72,153,0.6), rgba(234,179,8,0.6))',
                                border: '1px solid rgba(236,72,153,0.4)',
                                color: '#ffffff',
                              }
                            : {
                                background: 'rgba(255,255,255,0.03)',
                                color: '#9ca3af',
                              }
                        }
                      >
                        {pref}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* â”€â”€â”€ Sexuality â”€â”€â”€ */}
              <div>
                <span className="text-sm font-bold text-white block mb-1">
                  My Sexuality
                </span>
                <span className="text-[11px] text-gray-500 block mb-3">
                  Select all that apply. Visible only to you.
                </span>
                <div className="flex flex-wrap gap-2">
                  {SEXUALITIES.map(s => {
                    const active = selectedSexuality.includes(s);
                    return (
                      <button
                        key={s}
                        onClick={() =>
                          toggleChip(s, selectedSexuality, setSelectedSexuality)
                        }
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                          active
                            ? 'text-white shadow-[0_0_12px_rgba(139,92,246,0.3)]'
                            : 'text-gray-400 hover:text-white border border-white/10 hover:border-white/20'
                        }`}
                        style={
                          active
                            ? {
                                background:
                                  'linear-gradient(135deg, rgba(139,92,246,0.6), rgba(79,70,229,0.6))',
                                border: '1px solid rgba(139,92,246,0.4)',
                                color: '#ffffff',
                              }
                            : {
                                background: 'rgba(255,255,255,0.03)',
                                color: '#9ca3af',
                              }
                        }
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Save */}
              <button
                onClick={onClose}
                className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  background:
                    'linear-gradient(135deg, rgb(236,72,153), rgb(168,85,247))',
                  boxShadow: '0 0 20px rgba(236,72,153,0.3)',
                }}
              >
                Save Preferences
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
