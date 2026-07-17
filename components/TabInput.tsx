import React, { useState } from 'react';
import { Frequency, CostItem } from '../types';
import { PlusCircle, Info } from 'lucide-react';

interface TabInputProps {
  onAddCost: (cost: CostItem) => void;
}

const CATEGORIES = [
  "Administrativo & Legal",
  "Infraestrutura & Rendas",
  "Equipamento & Tecnologia",
  "Marketing & Vendas",
  "Recursos Humanos",
  "Outros"
];

const TabInput: React.FC<TabInputProps> = ({ onAddCost }) => {
  const [designation, setDesignation] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<Frequency>(Frequency.STARTUP);
  const [category, setCategory] = useState(CATEGORIES[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!designation || !amount) return;

    const newCost: CostItem = {
      id: crypto.randomUUID(),
      designation,
      amount: parseFloat(amount),
      frequency,
      category
    };

    onAddCost(newCost);
    setDesignation('');
    setAmount('');
    setFrequency(Frequency.STARTUP);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-slate-200">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        <PlusCircle className="w-6 h-6 text-indigo-600" />
        Adicionar Novo Custo
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Designação do Custo</label>
          <input
            type="text"
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder="Ex: Constituição de Empresa, Renda Escritório..."
            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Valor (€)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Tipo de Custo</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as Frequency)}
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition bg-white"
            >
              <option value={Frequency.STARTUP}>Arranque (Único)</option>
              <option value={Frequency.MONTHLY}>Mensal (Recorrente)</option>
              <option value={Frequency.ANNUAL}>Anual (Recorrente)</option>
            </select>
          </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition bg-white"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
          >
            <PlusCircle className="w-5 h-5" />
            Adicionar Custo
          </button>
        </div>
      </form>

      <div className="mt-6 bg-blue-50 p-4 rounded-lg flex items-start gap-3 text-sm text-blue-700">
        <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <p>
          Lembre-se de adicionar custos comuns em Portugal como: Contabilista Certificado (TOC), Segurança Social, Seguros de Acidentes de Trabalho e Licenciamentos.
        </p>
      </div>
    </div>
  );
};

export default TabInput;
