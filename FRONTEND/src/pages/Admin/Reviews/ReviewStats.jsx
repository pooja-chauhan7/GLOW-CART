
import {
  LuMessageSquare,
  LuClock,
  LuCircleCheck,
 LuCircleX,
} from "react-icons/lu";

function ReviewStats({ stats }) {
  const cards = [
    {
      title: "Total Reviews",
      value: stats?.total || 0,
      icon: LuMessageSquare,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending Reviews",
      value: stats?.pending || 0,
      icon: LuClock,
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "Approved Reviews",
      value: stats?.approved || 0,
      icon: LuCircleCheck,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Rejected Reviews",
      value: stats?.rejected || 0,
      icon: LuCircleX,
      color: "bg-red-100 text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {card.title}
                </p>

                <h3 className="mt-2 text-3xl font-bold text-gray-800">
                  {card.value}
                </h3>
              </div>

              <div className={`rounded-xl p-3 ${card.color}`}>
                <Icon size={24} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ReviewStats;
