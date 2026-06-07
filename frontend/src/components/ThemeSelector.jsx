import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Palette } from 'lucide-react';
import { useTheme } from '../themes/theme-provider';

const ThemeSelector = () => {
  const { theme, setTheme, themes } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-xl border border-brand-border/70 bg-brand-panel/80 px-3 py-2 text-sm text-brand-text shadow-glass transition hover:border-brand-purple/40 hover:bg-brand-purple/10 focus:outline-none focus:ring-2 focus:ring-brand-purple/40"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Palette size={15} className="text-brand-purple" />
        <span className="hidden text-xs font-semibold uppercase tracking-[0.25em] text-brand-text-muted sm:inline">Theme</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute right-0 z-30 mt-2 w-72 glass-panel p-2"
            role="menu"
          >
            <div className="px-2 pb-1 pt-1 text-[10px] uppercase tracking-[0.35em] text-brand-text-muted">Theme</div>
            {Object.entries(themes).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTheme(key);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-left transition ${
                  theme === key
                    ? 'border-brand-purple/40 bg-brand-purple/10'
                    : 'border-transparent hover:border-brand-border/70 hover:bg-brand-bg/60'
                }`}
                role="menuitemradio"
                aria-checked={theme === key}
              >
                <span className="flex items-center gap-3 flex-1">
                  <span className="text-lg flex-shrink-0">{item.icon}</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-brand-text truncate">{item.label}</span>
                    <span className="block text-[10px] text-brand-text-muted truncate">{item.description}</span>
                  </span>
                </span>
                
                {/* Visual Palette Swatches */}
                <div className="flex gap-1.5 mx-3 flex-shrink-0">
                  {item.swatches?.map((color, idx) => (
                    <span
                      key={idx}
                      className="w-3.5 h-3.5 rounded-full border border-brand-border/40 block shadow-inner"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                  {theme === key && <Check size={15} className="text-brand-purple" />}
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ThemeSelector;
