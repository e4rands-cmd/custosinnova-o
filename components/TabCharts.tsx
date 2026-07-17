import React from 'react';
import { CostItem, Frequency } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';

interface TabChartsProps {
  costs: CostItem[];
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const TabCharts: React.FC<TabChartsProps> = ({ costs }) => {
  if (costs.length === 0) {
    return (
      <div className="text-center py-20 text-slate-500">
        <p>Adicione custos para visualizar os gráficos.</p>
      </div>
    );
  }

  // Calculate totals for Bar Chart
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

  const summaryData = [
    { name: 'Arranque', valor: startupTotal },
    { name: 'Mensal (x12)', valor: monthlyTotal * 12 },
    { name: 'Anuais', valor: annualTotal },
  ];

  // Calculate Category Distribution for Pie Chart
  const categoryMap = costs.reduce((acc, curr) => {
     // For the pie chart, we might want to consider the weight in the first year
     const weight = curr.frequency === Frequency.MONTHLY ? curr.amount * 12 : curr.amount;
     acc[curr.category] = (acc[curr.category] || 0) + weight;
     return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-8">
      
      {/* Chart 1: Projeção 1º Ano */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Estrutura de Custos - 1º Ano Operacional</h3>
        <p className="text-slate-500 text-sm mb-6">Visualização do peso dos custos de arranque vs custos recorrentes no primeiro ano.</p>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summaryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
              <XAxis type="number" tickFormatter={(val) => `€${val}`} stroke="#64748b" />
              <YAxis dataKey="name" type="category" width={100} stroke="#64748b" />
              <Tooltip 
                formatter={(value: number) => value.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="valor" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 pt-4 border-t border-slate-100 text-right">
             <span className="text-sm text-slate-500">Total Estimado 1º Ano: </span>
             <span className="text-xl font-bold text-slate-900">{firstYearTotal.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}</span>
        </div>
      </div>

      {/* Chart 2: Distribuição por Categoria */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Distribuição por Categoria</h3>
        <p className="text-slate-500 text-sm mb-6">Baseado no impacto total anual estimado.</p>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                  const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
                  const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
                  return percent > 0.05 ? (
                    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-xs font-bold">
                      {`${(percent * 100).toFixed(0)}%`}
                    </text>
                  ) : null;
                }}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => value.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default TabCharts;
