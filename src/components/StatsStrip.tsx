import { motion } from "framer-motion";

export default function StatsStrip(props: { stats: { label: string; value: string; hint?: string }[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {props.stats.map((s) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-deep rounded-[24px] p-5 shadow-inner border border-white/5 relative overflow-hidden"
        >
          <div className="text-[10px] text-white/30 uppercase font-black mb-1">{s.label}</div>
          <div className="text-3xl font-black text-white font-mono tracking-tighter">{s.value}</div>
          {s.hint ? <div className="text-[9px] text-white/20 mt-2 font-mono">{s.hint}</div> : null}
        </motion.div>
      ))}
    </div>
  );
}
