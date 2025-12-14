
import React, { useState, useMemo } from 'react';
import type { Guard, OvertimeRates, TimeEntry } from '../types';
import { PencilIcon, TrashIcon, PlusIcon } from './icons';
import Modal from './Modal';

interface GuardTimeCardProps {
  guard: Guard;
  departmentName: string;
  rates: OvertimeRates;
  onBack: () => void;
  onSaveEntry: (guardId: number, entry: TimeEntry) => void;
  onDeleteEntry: (guardId: number, entryId: number) => void;
}

const GuardTimeCard: React.FC<GuardTimeCardProps> = ({ guard, departmentName, rates, onBack, onSaveEntry, onDeleteEntry }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);

  const openModal = (entry: TimeEntry | null = null) => {
    setEditingEntry(entry);
    setIsModalOpen(true);
  };
  
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
  };
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const clockIn = formData.get('clockIn') as string;
    const clockOut = formData.get('clockOut') as string;

    if (new Date(clockOut) <= new Date(clockIn)) {
        alert('A hora de saída deve ser posterior à hora de entrada.');
        return;
    }

    const newEntry: TimeEntry = {
        id: editingEntry?.id || Date.now(),
        clockIn: clockIn,
        clockOut: clockOut,
        overtimeType: formData.get('overtimeType') as '0' | '50' | '100',
    };
    onSaveEntry(guard.id!, newEntry);
    closeModal();
  };
  
  const summary = useMemo(() => {
    let totalHoursNormal = 0;
    let totalHours50 = 0;
    let totalHours100 = 0;

    guard.timeEntries.forEach(entry => {
      if (entry.clockIn && entry.clockOut) {
          const start = new Date(entry.clockIn);
          const end = new Date(entry.clockOut);
          const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60);

          if (duration > 0) {
            if (entry.overtimeType === '50') {
              totalHours50 += duration;
            } else if (entry.overtimeType === '100') {
              totalHours100 += duration;
            } else {
              // '0' or undefined is treated as normal hours
              totalHoursNormal += duration;
            }
          }
      }
    });

    const totalPay50 = totalHours50 * rates.rate50;
    const totalPay100 = totalHours100 * rates.rate100;
    
    return {
      totalHoursNormal: parseFloat(totalHoursNormal.toFixed(2)),
      totalHours50: parseFloat(totalHours50.toFixed(2)),
      totalHours100: parseFloat(totalHours100.toFixed(2)),
      totalPay50,
      totalPay100,
      grandTotal: totalPay50 + totalPay100,
    };
  }, [guard.timeEntries, rates]);

  const InfoCard: React.FC<{title: string, value: string, className?: string}> = ({title, value, className}) => (
    <div className={`p-5 rounded-2xl shadow-lg transition-transform hover:scale-105 ${className || 'bg-slate-800/40 backdrop-blur border border-slate-700/50'}`}>
        <p className="text-sm font-medium text-slate-400 mb-1 uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );

  return (
    <div className="animate-fade-in">
        <button onClick={onBack} className="mb-8 text-indigo-400 hover:text-indigo-300 transition-colors flex items-center space-x-2 font-medium">
            <span>&larr;</span><span>Voltar para a lista</span>
        </button>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
            <div>
                <h2 className="text-4xl font-extrabold text-white mb-2">{guard.name}</h2>
                <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-sm text-slate-300">{departmentName}</span>
                    <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-sm text-slate-300">{guard.workplace}</span>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
            <InfoCard title="Carga Horária" value={`${summary.totalHoursNormal}h`} />
            <InfoCard title="Horas 50%" value={`${summary.totalHours50}h`} />
            <InfoCard title="Valor 50%" value={summary.totalPay50.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} />
            <InfoCard title="Horas 100%" value={`${summary.totalHours100}h`} />
            <InfoCard title="Valor 100%" value={summary.totalPay100.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} />
            
            <InfoCard title="Total Horas Extras" value={`${(summary.totalHours50 + summary.totalHours100).toFixed(2)}h`} className="col-span-2 lg:col-span-2 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700" />
            <InfoCard title="Valor Total Extras" value={summary.grandTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} className="col-span-2 lg:col-span-3 bg-gradient-to-r from-indigo-600 to-violet-600 border-none shadow-indigo-900/30" />
        </div>

        <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-white">Registro de Ponto</h3>
            <button onClick={() => openModal()} className="flex items-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-900/20">
                <PlusIcon />
                <span>Adicionar Ponto</span>
            </button>
        </div>

        <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl shadow-xl border border-slate-700/50 overflow-hidden">
            <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-900/50 border-b border-slate-700">
                    <tr>
                        <th className="p-5 font-semibold text-slate-300">Data</th>
                        <th className="p-5 font-semibold text-slate-300">Entrada</th>
                        <th className="p-5 font-semibold text-slate-300">Saída</th>
                        <th className="p-5 font-semibold text-slate-300">Tipo</th>
                        <th className="p-5 font-semibold text-slate-300">Duração</th>
                        <th className="p-5 font-semibold text-slate-300">Valor</th>
                        <th className="p-5 font-semibold text-slate-300">Ações</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                    {guard.timeEntries.length === 0 && (
                        <tr>
                            <td colSpan={7} className="text-center p-12 text-slate-400">Nenhum registro de ponto encontrado.</td>
                        </tr>
                    )}
                    {guard.timeEntries.sort((a,b) => b.clockIn.localeCompare(a.clockIn)).map(entry => {
                        const clockInDate = new Date(entry.clockIn);
                        const clockOutDate = new Date(entry.clockOut);
                        const duration = (clockOutDate.getTime() - clockInDate.getTime()) / (1000 * 60 * 60);
                        const rate = entry.overtimeType === '50' ? rates.rate50 : (entry.overtimeType === '100' ? rates.rate100 : 0);
                        const totalValue = duration > 0 ? duration * rate : 0;
                        
                        const formatDate = (date: Date) => date.toLocaleDateString('pt-BR');
                        const formatTime = (date: Date) => date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

                        return (
                            <tr key={entry.id} className="hover:bg-slate-700/30 transition-colors">
                                <td className="p-5">{formatDate(clockInDate)}</td>
                                <td className="p-5">{formatTime(clockInDate)}</td>
                                <td className="p-5">{formatTime(clockOutDate)}</td>
                                <td className="p-5">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                                        entry.overtimeType === '50' ? 'bg-amber-500/20 text-amber-300' :
                                        entry.overtimeType === '100' ? 'bg-emerald-500/20 text-emerald-300' :
                                        'bg-slate-500/20 text-slate-300'
                                    }`}>
                                        {entry.overtimeType === '50' ? '50%' : 
                                         entry.overtimeType === '100' ? '100%' : 
                                         'Carga Horária'}
                                    </span>
                                </td>
                                <td className="p-5 font-mono">{duration > 0 ? `${duration.toFixed(2)}h` : '0h'}</td>
                                <td className="p-5 font-medium text-emerald-400">{totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                                <td className="p-5">
                                    <div className="flex space-x-2">
                                        <button onClick={() => openModal(entry)} className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"><PencilIcon/></button>
                                        <button onClick={() => onDeleteEntry(guard.id!, entry.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"><TrashIcon/></button>
                                    </div>
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
            </div>
        </div>
        
        <Modal isOpen={isModalOpen} onClose={closeModal} title={editingEntry ? "Editar Registro de Ponto" : "Adicionar Registro de Ponto"}>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Início (Data e Hora)</label>
                    <input name="clockIn" type="datetime-local" defaultValue={editingEntry?.clockIn} required className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Fim (Data e Hora)</label>
                    <input name="clockOut" type="datetime-local" defaultValue={editingEntry?.clockOut} required className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Tipo de Hora Extra</label>
                    <select name="overtimeType" defaultValue={editingEntry?.overtimeType || '0'} required className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all">
                        <option value="0">Nenhum (Carga Horária)</option>
                        <option value="50">50%</option>
                        <option value="100">100%</option>
                    </select>
                </div>
                <div className="flex justify-end pt-4 space-x-3">
                    <button type="button" onClick={closeModal} className="px-5 py-2.5 rounded-xl font-semibold text-white bg-slate-700 hover:bg-slate-600 transition-colors">Cancelar</button>
                    <button type="submit" className="px-5 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-900/20">Salvar</button>
                </div>
            </form>
        </Modal>
    </div>
  );
};

export default GuardTimeCard;
