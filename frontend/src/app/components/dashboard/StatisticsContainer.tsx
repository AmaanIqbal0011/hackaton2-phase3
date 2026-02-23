import React from "react";
import StatCard from "@/app/components/ui/StatCard";
import { TaskStatistics } from "@/lib/tasks";
import CountUp from "react-countup";

interface StatisticsContainerProps {
  stats: TaskStatistics;
}

const StatisticsContainer: React.FC<StatisticsContainerProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <StatCard
        icon="📋"
        value={<CountUp end={stats.total} duration={0.8} />}
        label="Total Tasks"
        className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100/60"
      />
      <StatCard
        icon="⏳"
        value={<CountUp end={stats.active} duration={0.8} />}
        label="In Progress"
        className={`border ${
          stats.active === 0
            ? 'bg-gradient-to-br from-gray-50 to-slate-50 border-gray-100'
            : 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-100/60'
        }`}
      />
      <StatCard
        icon="✅"
        value={<CountUp end={stats.completed} duration={0.8} />}
        label="Completed"
        className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-100/60"
      />
    </div>
  );
};

export default StatisticsContainer;
