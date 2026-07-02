
import React, { useState, useEffect } from 'react';
import { getRecords } from '../services/storage';
import { SavedRecord, DiagnosisType } from '../types';
import { Clock, ChevronRight } from 'lucide-react';
import { ResultDisplay } from '../components/ResultDisplay';

export const HistoryPage: React.FC = () => {
  const [records, setRecords] = useState<SavedRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<SavedRecord | null>(null);

  useEffect(() => {
    setRecords(getRecords());
  }, []);

  if (selectedRecord) {
    return (
        <div>
            <button onClick={() => setSelectedRecord(null)} className="mb-4 text-tcm-600 font-bold flex items-center text-sm hover:underline">
                &larr; 返回历史记录
            </button>
            <ResultDisplay result={selectedRecord.result} onReset={() => setSelectedRecord(null)} />
        </div>
    );
  }

  return (
    <div className="pb-24 animate-fade-in">
      <h1 className="text-2xl font-serif font-bold text-tcm-900 mb-6">健康档案</h1>
      
      {records.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-tcm-100">
            <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4 text-stone-400">
                <Clock size={32} />
            </div>
            <p className="text-stone-500">暂无诊断记录</p>
        </div>
      ) : (
        <div className="space-y-4">
            {records.map((record) => (
                <div 
                    key={record.id}
                    onClick={() => setSelectedRecord(record)}
                    className="bg-white p-4 rounded-xl shadow-sm border border-tcm-100 flex items-center justify-between cursor-pointer hover:shadow-md hover:border-tcm-300 transition"
                >
                    <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${record.type === DiagnosisType.TONGUE ? 'bg-red-50 text-red-500' : 'bg-orange-50 text-orange-500'}`}>
                            {record.type === DiagnosisType.TONGUE ? '👅' : '✋'}
                        </div>
                        <div>
                            <h3 className="font-bold text-stone-800">{record.result.diagnosis_title}</h3>
                            <p className="text-xs text-stone-500">
                                {new Date(record.timestamp).toLocaleDateString()} {new Date(record.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </p>
                        </div>
                    </div>
                    <ChevronRight className="text-tcm-300" size={20} />
                </div>
            ))}
        </div>
      )}
    </div>
  );
};
