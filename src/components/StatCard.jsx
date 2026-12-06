export default function StatCard({ icon: Icon, count, label, color }) {
  return (
    <div className={`stat-card stat-${color}`}>
      <Icon size={20} />
      <span className="stat-count">{count}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}   