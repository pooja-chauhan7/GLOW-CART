
function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "bg-pink-50 text-pink-600",
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-extrabold text-gray-800">
            {value ?? 0}
          </h3>
          {subtitle && (
            <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
          )}
        </div>

        {Icon && (
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${tone}`}>
            <Icon size={23} />
          </div>
        )}
      </div>
    </div>
  );
}

export default StatCard;