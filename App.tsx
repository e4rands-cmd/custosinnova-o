import React, { useState, useEffect } from 'react';
import { CostItem } from './types';
import TabInput from './components/TabInput';
import TabList from './components/TabList';
import TabCharts from './components/TabCharts';
import TabSummary from './components/TabSummary';
import TwoFactorSetup from './components/TwoFactorSetup';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './contexts/AuthContext';
import { costsService } from './services/costsService';
import { LayoutDashboard, ListTodo, PieChart, FileText, Briefcase, Settings, LogOut, Shield } from 'lucide-react';

function AppContent() {
  const { user, signOut } = useAuth();
  const [costs, setCosts] = useState<CostItem[]>([]);
  const [activeTab, setActiveTab] = useState<'input' | 'list' | 'charts' | 'summary' | 'settings'>('input');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCosts();
  }, [user]);

  const loadCosts = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await costsService.getAll();
    if (!error) setCosts(data);
    setLoading(false);
  };

  const handleAddCost = async (cost: Omit<CostItem, 'id'>) => {
    const { data, error } = await costsService.add(cost);
    if (!error && data) {
      setCosts([data, ...costs]);
    }
  };

  const handleDeleteCost = async (id: string) => {
    const { error } = await costsService.remove(id);
    if (!error) {
      setCosts(costs.filter(cost => cost.id !== id));
    }
  };

  const tabs = [
    { id: 'input', label: 'Inserir Custos', icon: LayoutDashboard },
    { id: 'list', label: 'Lista Detalhada', icon: ListTodo },
    { id: 'charts', label: 'Gráficos', icon: PieChart },
    { id: 'summary', label: 'Resumo & Análise', icon: FileText },
    { id: 'settings', label: 'Definições', icon: Settings },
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
            <nav className="hidden md:flex items-center space-x-1">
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
              <div className="ml-4 pl-4 border-l border-slate-200">
                <button
                  onClick={signOut}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </nav>
          </div>
        </div>
        
        {/* Mobile Navigation */}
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
            <button
              onClick={signOut}
              className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500 hover:text-red-600"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === 'input' && <TabInput onAddCost={handleAddCost} />}
              {activeTab === 'list' && <TabList costs={costs} onDeleteCost={handleDeleteCost} />}
              {activeTab === 'charts' && <TabCharts costs={costs} />}
              {activeTab === 'summary' && <TabSummary costs={costs} />}
              {activeTab === 'settings' && (
                <div className="max-w-2xl mx-auto space-y-6">
                  <div className="flex items-center gap-3 mb-6">
                    <Settings className="w-6 h-6 text-slate-700" />
                    <h2 className="text-xl font-bold text-slate-800">Definições</h2>
                  </div>
                  
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        <Shield className="w-5 h-5 text-slate-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-800">Conta</h3>
                        <p className="text-sm text-slate-500">{user?.email}</p>
                      </div>
                    </div>
                  </div>

                  <TwoFactorSetup />
                </div>
              )}
            </>
          )}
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

function App() {
  return (
    <ProtectedRoute>
      <AppContent />
    </ProtectedRoute>
  );
}

export default App;