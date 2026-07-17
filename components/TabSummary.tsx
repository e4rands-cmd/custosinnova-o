import React from 'react';
import { CostItem, Frequency } from '../types';
import { Calculator, Rocket, Calendar, Coins, Printer, Tag, Layers } from 'lucide-react';

interface TabSummaryProps {
  costs: CostItem[];
}

const FREQUENCIES: { key: Frequency; label: string }[] = [
  { key: Frequency.STARTUP, label: 'Arranque' },
  { key: Frequency.MONTHLY, label: 'Mensal' },
  { key: Frequency.ANNUAL, label: 'Anual' },
];

const TabSummary: React.FC<TabSummaryProps> = ({ costs }) => {
  const startupTotal = costs
    .filter(c => c.frequency === Frequency.STARTUP)
    .reduce((acc, curr) => acc + curr.amount, 0);

  const monthlyTotal = costs
    .filter(c => c.frequency === Frequency.MONTHLY)
    .reduce((acc, curr) => acc + curr.amount, 0);

  const annualTotal = costs
    .filter(c => c.frequency === Frequency.ANNUAL)
    .reduce((acc, curr) => acc + curr.amount, 0);

  const firstYearTotal = startupTotal + (monthlyTotal * 12) + annualTotal;

  const handlePrint = () => {
    window.print();
  };

  const format = (v: number) => v.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' });

  // Anualização: mensal × 12, arranque e anual mantêm o valor
  const annualize = (c: CostItem) =>
    c.frequency === Frequency.MONTHLY ? c.amount * 12 : c.amount;

  // Totais por Categoria (cross-tab, valores anualizados)
  const categories = [...new Set(costs.map(c => c.category))].sort();
  const categoryRows = categories.map(cat => {
    const items = costs.filter(c => c.category === cat);
    const cells = FREQUENCIES.map(f =>
      items.filter(c => c.frequency === f.key).reduce((a, c) => a + annualize(c), 0)
    );
    const total = cells.reduce((a, b) => a + b, 0);
    return { category: cat, cells, total };
  });
  const categoryColTotals = FREQUENCIES.map((_, i) => categoryRows.reduce((a, r) => a + r.cells[i], 0));
  const grandTotal = categoryRows.reduce((a, r) => a + r.total, 0);

  // Detalhe por Designação
  const sortedCosts = [...costs].sort((a, b) => {
    if (a.frequency !== b.frequency) {
      const order = { [Frequency.STARTUP]: 0, [Frequency.MONTHLY]: 1, [Frequency.ANNUAL]: 2 };
      return order[a.frequency] - order[b.frequency];
    }
    return a.category.localeCompare(b.category);
  });

  const Card = ({ title, value, icon: Icon, colorClass, subtitle }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center text-center hover:shadow-md transition print:shadow-none print:border print:border-slate-300">
      <div className={`p-3 rounded-full mb-3 ${colorClass.bg}`}>
        <Icon className={`w-6 h-6 ${colorClass.text}`} />
      </div>
      <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wide">{title}</h3>
      <p className="text-2xl font-bold text-slate-800 mt-1">{format(value)}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card title="Custos de Arranque" value={startupTotal} icon={Rocket} colorClass={{ bg: 'bg-amber-100', text: 'text-amber-600' }} />
        <Card title="Fixo Mensal" value={monthlyTotal} icon={Calendar} colorClass={{ bg: 'bg-blue-100', text: 'text-blue-600' }} subtitle={`${format(monthlyTotal * 12)} / ano`} />
        <Card title="Fixo Anual" value={annualTotal} icon={Coins} colorClass={{ bg: 'bg-green-100', text: 'text-green-600' }} />
        <Card title="Total 1º Ano" value={firstYearTotal} icon={Calculator} colorClass={{ bg: 'bg-indigo-100', text: 'text-indigo-600' }} subtitle="Estimativa global" />
      </div>

      {/* Totais por Categoria */}
      {costs.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden print:shadow-none print:border print:border-slate-300">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center gap-2">
            <Tag className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-800">Totais por Categoria</h2>
            <span className="text-xs text-slate-500 ml-2">(estimativa anual — mensal × 12 meses)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100">
                  <th className="text-left px-6 py-3 font-semibold text-slate-700">Categoria</th>
                  {FREQUENCIES.map(f => (
                    <th key={f.key} className="text-right px-6 py-3 font-semibold text-slate-700">
                      {f.key === Frequency.MONTHLY ? 'Mensal (×12)' : f.label}
                    </th>
                  ))}
                  <th className="text-right px-6 py-3 font-semibold text-slate-800 bg-slate-200">Total Anual</th>
                </tr>
              </thead>
              <tbody>
                {categoryRows.map(row => (
                  <tr key={row.category} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-3 font-medium text-slate-700">{row.category}</td>
                    {row.cells.map((v, i) => (
                      <td key={i} className="text-right px-6 py-3 text-slate-600">{v > 0 ? format(v) : '—'}</td>
                    ))}
                    <td className="text-right px-6 py-3 font-semibold text-slate-800 bg-slate-50">{format(row.total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-300 bg-slate-100 font-bold">
                  <td className="px-6 py-3 text-slate-800">Total</td>
                  {categoryColTotals.map((v, i) => (
                    <td key={i} className="text-right px-6 py-3 text-slate-800">{format(v)}</td>
                  ))}
                  <td className="text-right px-6 py-3 text-indigo-700 bg-slate-200 text-base">{format(grandTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Detalhe por Designação */}
      {costs.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden print:shadow-none print:border print:border-slate-300">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-800">Detalhe por Designação</h2>
            <span className="text-xs text-slate-500 ml-2">(mensal × 12 meses)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100">
                  <th className="text-left px-6 py-3 font-semibold text-slate-700">Designação</th>
                  <th className="text-left px-6 py-3 font-semibold text-slate-700">Categoria</th>
                  <th className="text-left px-6 py-3 font-semibold text-slate-700">Frequência</th>
                  <th className="text-right px-6 py-3 font-semibold text-slate-700">Valor Unitário</th>
                  <th className="text-right px-6 py-3 font-semibold text-slate-800 bg-slate-200">Impacto 1º Ano</th>
                </tr>
              </thead>
              <tbody>
                {sortedCosts.map(cost => {
                  const freqLabel = FREQUENCIES.find(f => f.key === cost.frequency)?.label ?? cost.frequency;
                  const freqColor = cost.frequency === Frequency.STARTUP
                    ? 'bg-amber-100 text-amber-700'
                    : cost.frequency === Frequency.MONTHLY
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-green-100 text-green-700';
                  const impact = annualize(cost);
                  return (
                    <tr key={cost.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-6 py-3 font-medium text-slate-700">{cost.designation}</td>
                      <td className="px-6 py-3 text-slate-600">{cost.category}</td>
                      <td className="px-6 py-3">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${freqColor}`}>
                          {freqLabel}
                        </span>
                      </td>
                      <td className="text-right px-6 py-3 text-slate-600">{format(cost.amount)}</td>
                      <td className="text-right px-6 py-3 font-semibold text-slate-800 bg-slate-50">{format(impact)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-300 bg-slate-100 font-bold">
                  <td colSpan={3} className="px-6 py-3 text-slate-800">Total Geral</td>
                  <td className="text-right px-6 py-3 text-slate-600"></td>
                  <td className="text-right px-6 py-3 text-indigo-700 bg-slate-200 text-base">{format(grandTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Print Button */}
      <div className="flex justify-center print:hidden">
        <button
          onClick={handlePrint}
          disabled={costs.length === 0}
          className={`
            flex items-center gap-2 px-8 py-3 rounded-lg font-semibold text-sm transition shadow-lg
            ${costs.length === 0
              ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'}
          `}
        >
          <Printer className="w-5 h-5" />
          Imprimir / Guardar PDF
        </button>
      </div>
    </div>
  );
};

export default TabSummary;
