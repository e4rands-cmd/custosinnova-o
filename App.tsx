import React, { useState } from 'react';
import { CostItem } from './types';
import TabInput from './components/TabInput';
import TabList from './components/TabList';
import TabCharts from './components/TabCharts';
import TabSummary from './components/TabSummary';
import { LayoutDashboard, ListTodo, PieChart, FileText, Briefcase } from 'lucide-react';

function App() {
  const [costs, setCosts] = useState<CostItem[]>([]);
  const [activeTab, setActiveTab] = useState<'input' | 'list' | 'charts' | 'summary'>('input');

  const handleAddCost = (cost: CostItem) => {
    setCosts([...costs, cost]);
  };

  const handleDeleteCost = (id: string) => {
    setCosts(costs.filter(cost => cost.id !== id));
  };

  const tabs = [
    { id: 'input', label: 'Inserir Custos', icon: LayoutDashboard },
    { id: 'list', label: 'Lista Detalhada', icon: ListTodo },
    { id: 'charts', label: 'Gráficos', icon: PieChart },
    { id: 'summary', label: 'Resumo & Análise', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">Custos de Inovação</h1>
                <p className="text-xs text-slate-500 hidden sm:block">Calculadora de Custos de Negócio</p>
              </div>
            </div>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`
                      flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                    `}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
        
        {/* Mobile Navigation (Bottom Tabs style mostly, but here just a scrollable bar) */}
        <div className="md:hidden overflow-x-auto scrollbar-hide border-t border-slate-100">
          <div className="flex space-x-4 px-4 py-3 min-w-max">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`
                    flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap
                    ${isActive 
                      ? 'bg-indigo-50 text-indigo-700' 
                      : 'text-slate-600'}
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === 'input' && <TabInput onAddCost={handleAddCost} />}
          {activeTab === 'list' && <TabList costs={costs} onDeleteCost={handleDeleteCost} />}
          {activeTab === 'charts' && <TabCharts costs={costs} />}
          {activeTab === 'summary' && <TabSummary costs={costs} />}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-slate-500">
          &copy; {new Date().getFullYear()} Custos de Inovação. Valores meramente indicativos.
        </div>
      </footer>
    </div>
  );
}

export default App;
