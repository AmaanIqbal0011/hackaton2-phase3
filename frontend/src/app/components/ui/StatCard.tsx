import React from 'react';

interface StatCardProps {
  icon: React.ReactNode;
  value: number | string | React.ReactNode;
  label: string;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, value, label, className = '' }) => {
  return (
    <div className={`relative overflow-hidden rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${className}`}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-white/80 shadow-sm">
          {icon}
        </div>
        <div>
          <div className="text-3xl font-bold text-gray-900 leading-none">{value}</div>
          <div className="text-sm text-gray-500 mt-1 font-medium">{label}</div>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
