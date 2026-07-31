import Image from "next/image";
import clsx from "clsx";

type StatCardProps = {
  type: "appointments" | "pending" | "cancelled";
  count: number;
  label: string;
  icon: string;
};

const StatCard = ({ count = 0, label, icon, type }: StatCardProps) => {
  return (
    <div
      className={clsx("flex flex-1 flex-col gap-4 rounded-2xl p-6 shadow-md border transition-all", {
        "bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 text-white border-blue-400": type === "appointments",
        "bg-gradient-to-br from-amber-500 via-amber-600 to-orange-700 text-white border-amber-400": type === "pending",
        "bg-gradient-to-br from-rose-500 via-rose-600 to-red-700 text-white border-rose-400": type === "cancelled",
      })}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-md shrink-0">
            <Image
              src={icon}
              height={28}
              width={28}
              alt={label}
              className="size-7"
            />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">{count}</h2>
        </div>
      </div>

      <p className="text-xs font-bold text-white/95 uppercase tracking-wide">{label}</p>
    </div>
  );
};

export default StatCard;
