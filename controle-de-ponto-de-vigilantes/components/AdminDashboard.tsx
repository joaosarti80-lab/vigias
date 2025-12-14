import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { db } from '../types';
import type { Guard, Department, Settings, TimeEntry, OvertimeRates } from '../types';
import { UserIcon, BuildingIcon, CogIcon, PlusIcon, PencilIcon, TrashIcon, LogoutIcon, DocumentTextIcon } from './icons';
import Modal from './Modal';
import GuardTimeCard from './GuardTimeCard';

// Main component props
interface AdminDashboardProps {
  onLogout: () => void;
}

// Enum for different views
type View = 'guards' | 'departments' | 'settings' | 'guard-detail' | 'reports';

const INITIAL_GUARDS_DATA = [
  { name: "Paulo Roberto Ribas", cnpj: "52.830.208/0001-31", dept: "Saúde" },
  { name: "Roberto R. de Freitas", cnpj: "47.345.206/0001-17", dept: "Educação" },
  { name: "Edivaldo de Moraes", cnpj: "35.895.422/0001-57", dept: "Administração" },
  { name: "Claudio Gonçalves de Lima", cnpj: "33.174.040/0001-09", dept: "Obras" },
  { name: "Donizete Camargo Madureira", cnpj: "36.057.878/0001-00", dept: "Assistência Social" },
  { name: "Vinicius Veloso Servilha", cnpj: "60 388 894/ 0001 - 60", dept: "Educação" },
  { name: "Nelci Pires Fernandes", cnpj: "59.032.769/ 0001-34", dept: "Educação" },
  { name: "Joao Victor Henrique", cnpj: "63.283.744/0001-80", dept: "Educação" },
  { name: "Kauan Junior de Freitas Oliveira", cnpj: "59.672.171/0001-00", dept: "Saúde" },
  { name: "Kaua E. Viera de Jesus Verneck", cnpj: "63.806.790/0001-17", dept: "Educação" },
  { name: "Davi Parente", cnpj: "55.652.097/0001-09", dept: "Saúde" },
  { name: "Jodinei Rodrigues da Assunção", cnpj: "46.265.006/0001-91", dept: "Saúde" },
  { name: "Alessandro Garcez", cnpj: "45.789.911/0001-88", dept: "Educação" },
  { name: "João Vitor de Paula Pontes", cnpj: "45.925.758/0001-79", dept: "Saúde" },
  { name: "Narciso Rodrigues Lopes", cnpj: "45.898.557/0001-20", dept: "Administração" },
  { name: "Altimar D. dos S. Pires", cnpj: "59.955.837/ 0001-37", dept: "Educação" },
  { name: "Paulo Cesar G. dos Santos", cnpj: "32.407.757/0001-90", dept: "Educação" },
  { name: "Gustavo Henrique de F. Ferreira", cnpj: "44.561.258/0001-32", dept: "Educação" },
  { name: "Rodrigo Pontes da Rocha", cnpj: "63.153.990/0001-18", dept: "Assistência Social" },
  { name: "Valter Pontes de Brito", cnpj: "45.897.597/0001-57", dept: "Educação" },
  { name: "Gesser de Pontes Farias", cnpj: "45.095.060/0001-73", dept: "Obras" },
  { name: "Kalvin Santos de Souza", cnpj: "25.987.609/0001-27", dept: "Agricultura" },
  { name: "Jeferson Alves dos Santos Stein", cnpj: "55.969.955/0001-43", dept: "Meio Ambiente" },
  { name: "Marco Antônio G. de Pontes", cnpj: "46.130.610/0001-00", dept: "Obras" },
  { name: "Jeferson Luiz de Oliveira", cnpj: "36.936.531/0001-38", dept: "Educação" },
  { name: "Paulo Cesar Coutinho da Rosa", cnpj: "60.492.183/0001-31", dept: "Meio Ambiente" },
  { name: "Fabricio Barbosa Garcia", cnpj: "52.868.804/0001-00", dept: "Educação" },
  { name: "Patricia Maria de Camargo", cnpj: "49.435.500/0001-45", dept: "Agricultura" },
  { name: "Adriano de Lima Batista", cnpj: "62.072.961/0001-69", dept: "Educação" },
  { name: "Edson Camargo de Verneck", cnpj: "57.544.559./0001-", dept: "Educação" },
  { name: "Vilker de Lima Chaga Gomes", cnpj: "62.159.933/0001-83", dept: "Meio Ambiente" },
  { name: "José Carlos Amaral Rodrigues", cnpj: "58.409.480/0001-29", dept: "Saúde" },
  { name: "Nilson dos Anjos Garces", cnpj: "60.301.002/0001-42", dept: "Saúde" },
  { name: "Donizete Siqueira de Pontes", cnpj: "60.845.383/0001-20", dept: "Educação" },
  { name: "Guilherme Notari D. Cacao", cnpj: "61.533.628/0001-47", dept: "Educação" },
  { name: "Edgar Vinicius de Souza", cnpj: "36.961.411/0001-", dept: "Agricultura" },
  { name: "Danilo de Oliveira", cnpj: "63.072.655/0001-", dept: "Saúde" },
  { name: "Reginaldo Oliveira Carvalho", cnpj: "34.130.461/0001-09", dept: "Saúde" },
  { name: "Henrique Dias de Araújo", cnpj: "54.042.838/0001-", dept: "Assistência Social" }
];

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  // State variables
  const [view, setView] = useState<View>('guards');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // State for mobile sidebar
  const [guards, setGuards] = useState<Guard[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [settings, setSettings] = useState<Settings>({ id: 1, rate50: 0, rate100: 0 });
  
  const [selectedGuard, setSelectedGuard] = useState<Guard | null>(null);
  const [reportGuard, setReportGuard] = useState<Guard | null>(null);
  
  const [isGuardModalOpen, setIsGuardModalOpen] = useState(false);
  const [editingGuard, setEditingGuard] = useState<Guard | null>(null);

  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');

  // Data fetching
  const fetchData = useCallback(async () => {
    try {
      let guardsData = await db.guards.toArray();
      let departmentsData = await db.departments.toArray();

      // Initialize default departments if list is empty
      if (departmentsData.length === 0) {
        await db.departments.bulkAdd([
          { name: 'Administração' },
          { name: 'Obras' },
          { name: 'Saúde' },
          { name: 'Educação e Esporte' },
          { name: 'Agropecuária' },
          { name: 'Meio Ambiente' },
          { name: 'Assistência Social' },
        ]);
        departmentsData = await db.departments.toArray();
      }
      
      // Initialize guards if list is empty
      if (guardsData.length === 0) {
          const guardsToInsert: Guard[] = [];
          
          for (const rawGuard of INITIAL_GUARDS_DATA) {
              // Map raw department names to DB names
              let deptName = rawGuard.dept;
              if (deptName === 'Educação') deptName = 'Educação e Esporte';
              if (deptName === 'Agricultura') deptName = 'Agropecuária';
              
              const dept = departmentsData.find(d => d.name === deptName);
              const deptId = dept ? dept.id! : (departmentsData[0]?.id || 0);

              // Calculate salary (Claudio gets 2300, others 1700)
              const baseSalary = rawGuard.name.includes('Claudio Gonçalves') ? 2300 : 1700;

              guardsToInsert.push({
                  name: rawGuard.name,
                  cnpj: rawGuard.cnpj,
                  baseSalary: baseSalary,
                  workplace: 'Municipal', // Default value
                  departmentId: deptId,
                  timeEntries: []
              });
          }
          
          await db.guards.bulkAdd(guardsToInsert);
          guardsData = await db.guards.toArray();
      }

      const settingsData = await db.settings.get(1);

      setGuards(guardsData);
      setDepartments(departmentsData);
      if (settingsData) {
        setSettings(settingsData);
      } else {
        // Initialize settings if not present
        const defaultSettings = { id: 1, rate50: 20, rate100: 30 };
        await db.settings.put(defaultSettings); 
        setSettings(defaultSettings);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  // Guard CRUD operations
  const handleSaveGuard = async (guardData: Omit<Guard, 'id' | 'timeEntries'>) => {
    try {
        if (editingGuard) {
            await db.guards.update(editingGuard.id!, guardData);
        } else {
            await db.guards.add({ ...guardData, timeEntries: [] });
        }
        fetchData();
        closeGuardModal();
    } catch (error) {
        console.error("Failed to save guard:", error);
    }
  };

  const handleDeleteGuard = async (id: number) => {
    if (window.confirm('Tem certeza que deseja excluir este vigilante?')) {
        try {
            await db.guards.delete(id);
            fetchData();
        } catch (error) {
            console.error("Failed to delete guard:", error);
        }
    }
  };
  
  const openGuardModal = (guard: Guard | null = null) => {
    setEditingGuard(guard);
    setIsGuardModalOpen(true);
  };
  
  const closeGuardModal = () => {
    setEditingGuard(null);
    setIsGuardModalOpen(false);
  };

  // Department CRUD operations
  const handleSaveDepartment = async (department: Omit<Department, 'id'>) => {
    try {
        if (editingDept) {
            await db.departments.update(editingDept.id!, department);
        } else {
            await db.departments.add(department);
        }
        fetchData();
        closeDeptModal();
    } catch (error) {
        console.error("Failed to save department:", error);
    }
  };

  const handleDeleteDepartment = async (id: number) => {
      const guardsInDept = await db.guards.where('departmentId').equals(id).count();
      if (guardsInDept > 0) {
          alert('Não é possível excluir este departamento pois existem vigilantes associados a ele.');
          return;
      }

      if (window.confirm('Tem certeza que deseja excluir este departamento?')) {
          try {
              await db.departments.delete(id);
              fetchData();
          } catch (error) {
              console.error("Failed to delete department:", error);
          }
      }
  };

  const openDeptModal = (dept: Department | null = null) => {
    setEditingDept(dept);
    setIsDeptModalOpen(true);
  };
  
  const closeDeptModal = () => {
    setEditingDept(null);
    setIsDeptModalOpen(false);
  };
  
  // Settings handler
  const handleSaveSettings = async (newRates: OvertimeRates) => {
      try {
        await db.settings.put({ id: 1, ...newRates });
        setSettings({ id: 1, ...newRates });
        alert('Configurações salvas com sucesso!');
      } catch (error) {
          console.error("Failed to save settings:", error);
      }
  };
  
  // Time entry handlers
  const handleSaveTimeEntry = async (guardId: number, entry: TimeEntry) => {
    try {
      const guard = await db.guards.get(guardId);
      if (guard) {
        const entryIndex = guard.timeEntries.findIndex(e => e.id === entry.id);
        const newTimeEntries = [...guard.timeEntries];
        if (entryIndex > -1) {
          newTimeEntries[entryIndex] = entry;
        } else {
          newTimeEntries.push(entry);
        }
        await db.guards.update(guardId, { timeEntries: newTimeEntries });
        
        // Update state locally for faster UI response
        const updatedGuard = { ...guard, timeEntries: newTimeEntries };
        setGuards(guards.map(g => g.id === guardId ? updatedGuard : g));
        if (view === 'guard-detail' && selectedGuard?.id === guardId) {
          setSelectedGuard(updatedGuard);
        }
      }
    } catch (error) {
      console.error("Failed to save time entry:", error);
    }
  };

  const handleDeleteTimeEntry = async (guardId: number, entryId: number) => {
    if (window.confirm('Tem certeza que deseja excluir este lançamento?')) {
      try {
        const guard = await db.guards.get(guardId);
        if (guard) {
          const updatedEntries = guard.timeEntries.filter(e => e.id !== entryId);
          await db.guards.update(guardId, { timeEntries: updatedEntries });

          // Update state locally
          const updatedGuard = { ...guard, timeEntries: updatedEntries };
          setGuards(guards.map(g => g.id === guardId ? updatedGuard : g));
          if (view === 'guard-detail' && selectedGuard?.id === guardId) {
            setSelectedGuard(updatedGuard);
          }
        }
      } catch (error) {
        console.error("Failed to delete time entry:", error);
      }
    }
  };

  // View selection
  const handleSelectGuard = (guard: Guard) => {
    setSelectedGuard(guard);
    setView('guard-detail');
  };

  const handleBackToList = () => {
    setSelectedGuard(null);
    setView('guards');
  };
  
  const handleOpenReport = (guard: Guard) => {
      setReportGuard(guard);
  };
  
  const handleBackToReports = () => {
      setReportGuard(null);
  };

  const handleViewChange = (targetView: View) => {
      setView(targetView);
      setIsSidebarOpen(false);
      setSelectedGuard(null);
      setReportGuard(null);
  };
  
  // Render helpers
  const getDepartmentName = (id: number) => departments.find(d => d.id === id)?.name || 'N/A';
  
  const filteredGuards = guards.filter(guard => 
    guard.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getDepartmentName(guard.departmentId).toLowerCase().includes(searchTerm.toLowerCase()) ||
    guard.workplace.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // ==========================================
  // VIEW RENDERERS
  // ==========================================

  // 1. Guard List
  const renderGuardsList = () => (
    <div className="animate-fade-in">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">Vigilantes</h2>
            <button onClick={() => openGuardModal()} className="flex items-center space-x-2 px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-900/30 transition-all transform hover:scale-105">
                <PlusIcon />
                <span>Adicionar Vigilante</span>
            </button>
        </div>
        <input 
            type="text"
            placeholder="Pesquisar por nome, departamento ou posto..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-5 py-3 mb-8 text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all backdrop-blur-sm"
        />
        <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl shadow-xl border border-slate-700/50 overflow-hidden">
            <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-900/50 border-b border-slate-700">
                    <tr>
                        <th className="p-5 font-semibold text-slate-300">Nome</th>
                        <th className="p-5 font-semibold text-slate-300 hidden md:table-cell">CNPJ/CPF</th>
                        <th className="p-5 font-semibold text-slate-300 hidden md:table-cell">Departamento</th>
                        <th className="p-5 font-semibold text-slate-300 hidden md:table-cell">Posto</th>
                        <th className="p-5 font-semibold text-slate-300 hidden lg:table-cell">Salário Base</th>
                        <th className="p-5 font-semibold text-slate-300">Ações</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                    {filteredGuards.length === 0 && (
                        <tr><td colSpan={6} className="text-center p-12 text-slate-400">Nenhum vigilante encontrado.</td></tr>
                    )}
                    {filteredGuards.map(guard => (
                        <tr key={guard.id} className="hover:bg-slate-700/30 transition-colors">
                            <td className="p-5 font-medium">
                                <div className="cursor-pointer text-indigo-300 hover:text-indigo-200" onClick={() => handleSelectGuard(guard)}>{guard.name}</div>
                                <div className="text-sm text-slate-500 md:hidden mt-1">
                                    {getDepartmentName(guard.departmentId)}
                                </div>
                            </td>
                            <td className="p-5 hidden md:table-cell text-sm text-slate-400 font-mono">{guard.cnpj}</td>
                            <td className="p-5 hidden md:table-cell">{getDepartmentName(guard.departmentId)}</td>
                            <td className="p-5 hidden md:table-cell">{guard.workplace}</td>
                            <td className="p-5 hidden lg:table-cell text-emerald-400 font-medium">{guard.baseSalary.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                            <td className="p-5">
                                <div className="flex space-x-3">
                                    <button onClick={() => openGuardModal(guard)} className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all" title="Editar"><PencilIcon/></button>
                                    <button onClick={() => handleDeleteGuard(guard.id!)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all" title="Deletar"><TrashIcon/></button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            </div>
        </div>
    </div>
  );
  
  // 2. Departments List
  const renderDepartments = () => (
      <div className="animate-fade-in">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">Departamentos</h2>
            <button onClick={() => openDeptModal()} className="flex items-center space-x-2 px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-900/30 transition-all transform hover:scale-105">
                <PlusIcon />
                <span>Adicionar Depto.</span>
            </button>
        </div>
        <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl shadow-xl border border-slate-700/50 overflow-hidden max-w-4xl mx-auto">
             <table className="w-full text-left">
                <thead className="bg-slate-900/50 border-b border-slate-700">
                    <tr>
                        <th className="p-5 font-semibold text-slate-300">Nome do Departamento</th>
                        <th className="p-5 font-semibold text-slate-300 w-32">Ações</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                     {departments.length === 0 && (
                        <tr><td colSpan={2} className="text-center p-12 text-slate-400">Nenhum departamento encontrado.</td></tr>
                    )}
                    {departments.map(dept => (
                        <tr key={dept.id} className="hover:bg-slate-700/30 transition-colors">
                            <td className="p-5 font-medium text-lg">{dept.name}</td>
                            <td className="p-5">
                                <div className="flex space-x-3">
                                    <button onClick={() => openDeptModal(dept)} className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"><PencilIcon/></button>
                                    <button onClick={() => handleDeleteDepartment(dept.id!)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"><TrashIcon/></button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );

  // 3. Settings Form
  const SettingsForm: React.FC<{ initialRates: OvertimeRates, onSave: (rates: OvertimeRates) => void }> = ({ initialRates, onSave }) => {
    const [rate50, setRate50] = useState(initialRates.rate50);
    const [rate100, setRate100] = useState(initialRates.rate100);

    useEffect(() => {
        setRate50(initialRates.rate50);
        setRate100(initialRates.rate100);
    }, [initialRates]);

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSave({ rate50, rate100 });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-md">
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Valor/Hora 50% (R$)</label>
                <input type="number" step="0.01" value={rate50} onChange={(e) => setRate50(parseFloat(e.target.value))} required className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"/>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Valor/Hora 100% (R$)</label>
                <input type="number" step="0.01" value={rate100} onChange={(e) => setRate100(parseFloat(e.target.value))} required className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"/>
            </div>
            <div className="flex justify-start pt-2">
                <button type="submit" className="px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-900/20 transition-all transform hover:scale-105">
                    Salvar Alterações
                </button>
            </div>
        </form>
    );
  };
  
  const renderSettings = () => (
    <div className="animate-fade-in">
        <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-8">Configurações</h2>
        <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl shadow-xl border border-slate-700/50 p-8 max-w-2xl">
            <h3 className="text-xl font-bold text-white mb-6 border-b border-slate-700 pb-4">Valores de Referência</h3>
            <SettingsForm initialRates={settings} onSave={handleSaveSettings} />
        </div>
    </div>
  );
  
  // 4. Reports View & Logic
  const ReportCard: React.FC<{guard: Guard}> = ({ guard }) => {
      const summary = useMemo(() => {
        let totalHours50 = 0;
        let totalHours100 = 0;
    
        guard.timeEntries.forEach(entry => {
          if (entry.clockIn && entry.clockOut) {
              const start = new Date(entry.clockIn);
              const end = new Date(entry.clockOut);
              const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    
              if (duration > 0) {
                if (entry.overtimeType === '50') totalHours50 += duration;
                if (entry.overtimeType === '100') totalHours100 += duration;
              }
          }
        });
    
        const totalPay50 = totalHours50 * settings.rate50;
        const totalPay100 = totalHours100 * settings.rate100;
        const grandTotal = guard.baseSalary + totalPay50 + totalPay100;

        return {
          totalHours50,
          totalHours100,
          totalPay50,
          totalPay100,
          grandTotal
        };
      }, [guard, settings]);

      return (
          <div className="animate-fade-in">
              <button onClick={handleBackToReports} className="mb-6 text-indigo-400 hover:text-indigo-300 transition-colors font-medium flex items-center space-x-2">
                  <span>&larr;</span><span>Voltar para Seleção</span>
              </button>
              
              <div className="bg-white text-slate-900 rounded-none md:rounded-lg shadow-2xl overflow-hidden max-w-3xl mx-auto print:shadow-none print:w-full">
                  <div className="bg-gradient-to-r from-indigo-700 to-indigo-900 p-8 text-white print:bg-none print:text-black print:p-0 print:border-b-2 print:border-black print:mb-4">
                      <h2 className="text-3xl font-bold mb-2">{guard.name}</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-indigo-100 print:text-black print:grid-cols-2">
                          <p><strong>Departamento:</strong> {getDepartmentName(guard.departmentId)}</p>
                          <p><strong>Posto:</strong> {guard.workplace}</p>
                          <p><strong>CNPJ/CPF:</strong> {guard.cnpj}</p>
                          <p><strong>Data do Relatório:</strong> {new Date().toLocaleDateString('pt-BR')}</p>
                      </div>
                  </div>
                  
                  <div className="p-8 print:p-0">
                      <h3 className="text-xl font-bold mb-6 text-slate-800 border-b pb-2">Detalhamento Financeiro</h3>
                      
                      <div className="space-y-4">
                          <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg print:bg-transparent print:border-b print:rounded-none">
                              <span className="text-slate-600 font-medium">Salário Base</span>
                              <span className="text-xl font-bold text-slate-900">{guard.baseSalary.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                          </div>
                          
                          <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg print:bg-transparent print:border-b print:rounded-none">
                              <div>
                                  <span className="text-slate-600 font-medium block">Horas Extras 50%</span>
                                  <span className="text-sm text-slate-500">Qtd: {summary.totalHours50.toFixed(2)}h x {settings.rate50.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                              </div>
                              <span className="text-xl font-bold text-emerald-600">{summary.totalPay50.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                          </div>

                          <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg print:bg-transparent print:border-b print:rounded-none">
                              <div>
                                  <span className="text-slate-600 font-medium block">Horas Extras 100%</span>
                                  <span className="text-sm text-slate-500">Qtd: {summary.totalHours100.toFixed(2)}h x {settings.rate100.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                              </div>
                              <span className="text-xl font-bold text-emerald-600">{summary.totalPay100.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                          </div>
                          
                          <div className="mt-8 pt-6 border-t-2 border-slate-200 flex justify-between items-center">
                              <span className="text-2xl font-black text-slate-800">Total Bruto</span>
                              <span className="text-3xl font-black text-indigo-700">{summary.grandTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                          </div>
                      </div>
                  </div>
                  
                  <div className="bg-slate-50 p-6 flex justify-end print:hidden">
                      <button onClick={() => window.print()} className="px-6 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 font-bold transition-colors">
                          Imprimir Relatório
                      </button>
                  </div>
              </div>
          </div>
      )
  };

  const renderReports = () => {
      if (reportGuard) {
          return <ReportCard guard={reportGuard} />;
      }

      return (
        <div className="animate-fade-in">
            <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-8">Relatórios Individuais</h2>
            <input 
                type="text"
                placeholder="Pesquisar vigilante..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-5 py-3 mb-8 text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all backdrop-blur-sm"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGuards.map(guard => (
                    <div key={guard.id} className="bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-700/50 p-6 hover:bg-slate-800/60 transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors">{guard.name}</h3>
                                <p className="text-slate-400 text-sm mt-1">{getDepartmentName(guard.departmentId)}</p>
                            </div>
                            <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-400">
                                <UserIcon />
                            </div>
                        </div>
                        <div className="mb-6">
                            <p className="text-sm text-slate-500">Salário Base: <span className="text-slate-300 font-medium">{guard.baseSalary.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span></p>
                        </div>
                        <button 
                            onClick={() => handleOpenReport(guard)}
                            className="w-full py-2.5 rounded-lg bg-indigo-600/20 text-indigo-300 font-semibold hover:bg-indigo-600 hover:text-white transition-all border border-indigo-500/30 hover:border-indigo-500"
                        >
                            Gerar Relatório
                        </button>
                    </div>
                ))}
            </div>
        </div>
      );
  };
  
  const renderGuardDetail = () => {
      if (!selectedGuard) return renderGuardsList();
      
      return (
          <GuardTimeCard 
            guard={selectedGuard}
            departmentName={getDepartmentName(selectedGuard.departmentId)}
            rates={settings}
            onBack={handleBackToList}
            onSaveEntry={handleSaveTimeEntry}
            onDeleteEntry={handleDeleteTimeEntry}
          />
      );
  };

  const GuardForm: React.FC<{
    onSubmit: (data: Omit<Guard, 'id' | 'timeEntries'>) => void;
    onClose: () => void;
    departments: Department[];
    guard?: Guard | null;
  }> = ({ onSubmit, onClose, departments, guard }) => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      const data = {
        name: formData.get('name') as string,
        cnpj: formData.get('cnpj') as string,
        baseSalary: parseFloat(formData.get('baseSalary') as string),
        workplace: formData.get('workplace') as string,
        departmentId: parseInt(formData.get('departmentId') as string, 10),
      };
      onSubmit(data);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Nome Completo</label>
          <input name="name" defaultValue={guard?.name} required className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:ring-indigo-500 focus:border-indigo-500 transition"/>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">CNPJ</label>
          <input name="cnpj" defaultValue={guard?.cnpj} required className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:ring-indigo-500 focus:border-indigo-500 transition"/>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Salário Base</label>
          <input name="baseSalary" type="number" step="0.01" defaultValue={guard?.baseSalary} required className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:ring-indigo-500 focus:border-indigo-500 transition"/>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Posto de Trabalho</label>
          <input name="workplace" defaultValue={guard?.workplace} required className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:ring-indigo-500 focus:border-indigo-500 transition"/>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Departamento</label>
          <select name="departmentId" defaultValue={guard?.departmentId || ''} required className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:ring-indigo-500 focus:border-indigo-500 transition">
            <option value="" disabled>Selecione um departamento</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        <div className="flex justify-end pt-4 space-x-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg font-semibold text-white bg-slate-600 hover:bg-slate-500 transition-colors">Cancelar</button>
            <button type="submit" className="px-4 py-2 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors">Salvar</button>
        </div>
      </form>
    );
  };
  
   const DepartmentForm: React.FC<{
    onSubmit: (data: Omit<Department, 'id'>) => void;
    onClose: () => void;
    department?: Department | null;
  }> = ({ onSubmit, onClose, department }) => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      const data = {
        name: formData.get('name') as string,
      };
      onSubmit(data);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Nome do Departamento</label>
          <input name="name" defaultValue={department?.name} required className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:ring-indigo-500 focus:border-indigo-500 transition"/>
        </div>
        <div className="flex justify-end pt-4 space-x-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg font-semibold text-white bg-slate-600 hover:bg-slate-500 transition-colors">Cancelar</button>
            <button type="submit" className="px-4 py-2 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors">Salvar</button>
        </div>
      </form>
    );
  };
  
  const NavItem: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => {
    const baseClasses = "flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all text-base w-full mb-1";
    const activeClasses = "bg-gradient-to-r from-indigo-600/90 to-violet-600/90 text-white shadow-lg shadow-indigo-900/20";
    const inactiveClasses = "text-slate-400 hover:bg-slate-800/50 hover:text-white";
    return (
      <button onClick={onClick} className={`${baseClasses} ${active ? activeClasses : inactiveClasses}`}>
        {children}
      </button>
    );
  };
  
  // Main render
  return (
    <div className="relative min-h-screen md:flex bg-slate-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-slate-300">
      {/* Backdrop for mobile */}
      {isSidebarOpen && (
          <div 
              className="fixed inset-0 bg-black bg-opacity-60 z-20 md:hidden backdrop-blur-sm"
              onClick={() => setIsSidebarOpen(false)}
              aria-hidden="true"
          ></div>
      )}

      <aside className={`fixed inset-y-0 left-0 z-30 w-72 bg-slate-900/80 backdrop-blur-xl border-r border-slate-800 p-6 flex flex-col justify-between transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div>
            <div className="mb-10 px-2 flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">CP</div>
                <h1 className="text-xl font-bold text-white tracking-wide">Admin Panel</h1>
            </div>
            
            <nav className="space-y-1">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">Menu Principal</div>
                <NavItem active={view === 'guards' || view === 'guard-detail'} onClick={() => handleViewChange('guards')}>
                    <UserIcon />
                    <span>Vigilantes</span>
                </NavItem>
                <NavItem active={view === 'reports'} onClick={() => handleViewChange('reports')}>
                    <DocumentTextIcon />
                    <span>Relatórios</span>
                </NavItem>
                
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-8 mb-4 px-2">Gerenciamento</div>
                <NavItem active={view === 'departments'} onClick={() => handleViewChange('departments')}>
                    <BuildingIcon />
                    <span>Departamentos</span>
                </NavItem>
                <NavItem active={view === 'settings'} onClick={() => handleViewChange('settings')}>
                    <CogIcon />
                    <span>Configurações</span>
                </NavItem>
            </nav>
        </div>
        <button onClick={onLogout} className="flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors text-base w-full group">
            <LogoutIcon />
            <span className="group-hover:translate-x-1 transition-transform">Sair do Sistema</span>
        </button>
      </aside>
      
      <main className="flex-1 p-4 md:p-10 overflow-y-auto">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center mb-8 bg-slate-900/50 p-4 rounded-xl backdrop-blur border border-slate-800">
            <button onClick={() => setIsSidebarOpen(true)} className="p-1 text-slate-400 hover:text-white" aria-label="Abrir menu">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>
            <span className="ml-4 font-bold text-white">Controle de Ponto</span>
        </header>
        
        <div className="max-w-7xl mx-auto">
            {view === 'guards' && renderGuardsList()}
            {view === 'reports' && renderReports()}
            {view === 'departments' && renderDepartments()}
            {view === 'settings' && renderSettings()}
            {view === 'guard-detail' && renderGuardDetail()}
        </div>
      </main>
      
      <Modal isOpen={isGuardModalOpen} onClose={closeGuardModal} title={editingGuard ? "Editar Vigilante" : "Adicionar Vigilante"}>
        <GuardForm onSubmit={handleSaveGuard} onClose={closeGuardModal} departments={departments} guard={editingGuard} />
      </Modal>

      <Modal isOpen={isDeptModalOpen} onClose={closeDeptModal} title={editingDept ? "Editar Departamento" : "Adicionar Departamento"}>
        <DepartmentForm onSubmit={handleSaveDepartment} onClose={closeDeptModal} department={editingDept} />
      </Modal>
    </div>
  );
};

export default AdminDashboard;