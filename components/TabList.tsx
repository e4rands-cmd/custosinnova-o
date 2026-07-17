import React from 'react';
import { CostItem, Frequency } from '../types';
import { Trash2, TrendingUp, Calendar, Zap } from 'lucide-react';

interface TabListProps {
  costs: CostItem[];
  onDeleteCost: (id: string) => void;
}

const TabList: React.FC<TabListProps> = ({ costs, onDeleteCost }) => {
  if (costs.length === 0) {
    return (
      <div className="text-center py-20 text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200">
        <p className="text-xl">Ainda não adicionou custos.</p>
        <p className="text-sm mt-2">Vá à aba "Inserir Custos" para começar.</p>
      </div>
    );
  }

  const getFrequencyIcon = (freq: Frequency) => {
    switch (freq) {
      case Frequency.STARTUP: return <Zap className="w-4 h-4 text-amber-500" />;
      case Frequency.MONTHLY: return <Calendar className="w-4 h-4 text-blue-500" />;
      case Frequency.ANNUAL: return <TrendingUp className="w-4 h-4 text-green-500" />;
    }
  };

  const getFrequencyBadgeColor = (freq: Frequency) => {
    switch (freq) {
      case Frequency.STARTUP: return 'bg-amber-100 text-amber-800 border-amber-200';
      case Frequency.MONTHLY: return 'bg-blue-100 text-blue-800 border-blue-200';
      case Frequency.ANNUAL: return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm uppercase tracking-wider">
              <th className="p-4 font-semibold">Designação</th>
              <th className="p-4 font-semibold">Categoria</th>
              <th className="p-4 font-semibold">Frequência</th>
              <th className="p-4 font-semibold text-right">Valor</th>
              <th className="p-4 font-semibold text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {costs.map((cost) => (
              <tr key={cost.id} className="hover:bg-slate-50 transition duration-150">
                <td className="p-4 font-medium text-slate-800">{cost.designation}</td>
                <td className="p-4 text-slate-600">{cost.category}</td>
                <td className="p-4">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${getFrequencyBadgeColor(cost.frequency)}`}>
                    {getFrequencyIcon(cost.frequency)}
                    {cost.frequency}
                  </span>
                </td>
                <td className="p-4 text-right font-semibold text-slate-700">
                  {cost.amount.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
                </td>
                <td className="p-4 text-center">
                  <button
                    onClick={() => onDeleteCost(cost.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition"
                    title="Remover custo"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TabList;
