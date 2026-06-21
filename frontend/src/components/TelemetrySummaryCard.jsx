import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const TelemetrySummaryCard = ({ 
  title, 
  value, 
  unit, 
  icon: Icon, 
  color, 
  trend, 
  trendType = 'neutral', 
  trendDirection = 'up', 
  sparklineData, 
  subtitle 
}) => {
  const colorMap = {
    purple: { text: 'text-brand-purple', bg: 'bg-brand-purple/10', border: 'border-brand-purple/20', glow: 'shadow-neon-purple-sm' },
    green: { text: 'text-brand-green', bg: 'bg-brand-green/10', border: 'border-brand-green/20', glow: 'shadow-neon-green' },
    blue: { text: 'text-brand-blue', bg: 'bg-brand-blue/10', border: 'border-brand-blue/20', glow: 'shadow-neon-blue' },
    orange: { text: 'text-brand-orange', bg: 'bg-brand-orange/10', border: 'border-brand-orange/20', glow: 'shadow-neon-yellow' },
    red: { text: 'text-brand-red', bg: 'bg-brand-red/10', border: 'border-brand-red/20', glow: 'shadow-neon-red' },
  };

  const c = colorMap[color] || colorMap.purple;

  const trendColorMap = {
    success: 'text-brand-green',
    warning: 'text-brand-orange',
    danger: 'text-brand-red',
    neutral: 'text-brand-text-muted',
  };

  const trendColorClass = trendColorMap[trendType] || trendColorMap.neutral;
  const TrendIcon = trendDirection === 'down' ? TrendingDown : TrendingUp;

  return (
    <motion.div
      whileHover={{ y: -2, borderColor: 'rgba(129,85,255,0.35)' }}
      className="glass-card rounded-3xl p-5 relative overflow-hidden group"
    >
      {/* Glow on hover */}
      <div className="absolute -inset-20 bg-gradient-radial from-brand-purple/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="flex items-start justify-between mb-3">
        <div className={`w-12 h-12 rounded-2xl ${c.bg} ${c.border} border flex items-center justify-center ${c.text}`}>
          <Icon size={20} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-mono ${trendColorClass}`}>
            <TrendIcon size={14} />
            {trend}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-[11px] font-mono uppercase tracking-[0.25em] text-brand-text-muted">{title}</p>
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-semibold text-brand-text">{value}</span>
          {unit && <span className="text-sm font-mono text-brand-text-muted">{unit}</span>}
        </div>
        {subtitle && <p className="text-[11px] text-brand-text-muted/80">{subtitle}</p>}
      </div>

      {/* Sparkline SVG */}
      {sparklineData && sparklineData.length > 0 && (
        <div className="absolute bottom-0 right-0 opacity-20">
          <svg width="120" height="40" viewBox={`0 0 ${sparklineData.length - 1} 40`} className="opacity-30 group-hover:opacity-60 transition-opacity">
            <defs>
              <linearGradient id={`spark-${title}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color === 'green' ? 'var(--success)' : color === 'blue' ? 'var(--primary-light)' : color === 'orange' ? 'var(--warning)' : color === 'red' ? 'var(--danger)' : 'var(--primary)'} stopOpacity="0.8" />
                <stop offset="100%" stopColor={color === 'green' ? 'var(--success)' : color === 'blue' ? 'var(--primary-light)' : color === 'orange' ? 'var(--warning)' : color === 'red' ? 'var(--danger)' : 'var(--primary)'} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={`M0,${40 - (sparklineData[0] / Math.max(...sparklineData)) * 35} ${sparklineData.slice(1).map((d, i) => `L${i + 1},${40 - (d / Math.max(...sparklineData)) * 35}`).join(' ')}`}
              fill="none"
              stroke={color === 'green' ? 'var(--success)' : color === 'blue' ? 'var(--primary-light)' : color === 'orange' ? 'var(--warning)' : color === 'red' ? 'var(--danger)' : 'var(--primary)'}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M0,40 ${sparklineData.map((d, i) => `L${i},${40 - (d / Math.max(...sparklineData)) * 35}`).join(' ')} L${sparklineData.length - 1},40 Z`}
              fill={`url(#spark-${title})`}
              opacity="0.3"
            />
          </svg>
        </div>
      )}
    </motion.div>
  );
};

export default TelemetrySummaryCard;
