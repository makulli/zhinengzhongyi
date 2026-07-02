
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DiagnosisResult } from '../types';
import { Leaf, AlertCircle, HeartPulse, Soup, Download, MessageSquare, ShoppingBag, Printer } from 'lucide-react';

interface ResultDisplayProps {
  result: DiagnosisResult;
  onReset: () => void;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, onReset }) => {
  const navigate = useNavigate();

  const handlePrint = () => {
    window.print();
  };

  const handleConsult = () => {
    // Navigate to chat with context
    navigate('/chat', { state: { context: `我刚做完诊断，结果是：${result.diagnosis_title}，体质为${result.constitution}。我想咨询相关调理建议。` } });
  };

  const handleCheckout = () => {
    // Navigate to checkout with prescription data
    navigate('/checkout', { state: { prescription: result.herbal_recommendations } });
  };

  return (
    <div className="animate-fade-in w-full max-w-3xl mx-auto pb-24 print:pb-0 print:max-w-none">
      
      {/* Print Header */}
      <div className="hidden print:block text-center mb-8 border-b-2 border-black pb-4">
        <h1 className="text-3xl font-serif font-bold">中医智能辅助诊断报告</h1>
        <p className="text-sm mt-2">报告生成时间：{new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
      </div>

      {/* Header Card */}
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-tcm-200 mb-6 print:shadow-none print:border-black print:rounded-none">
        <div className="bg-tcm-700 px-6 py-8 text-white relative overflow-hidden print:bg-white print:text-black print:border-b print:border-black">
          <div className="absolute top-0 right-0 opacity-10 transform translate-x-10 -translate-y-10 print:hidden">
            <Leaf size={160} />
          </div>
          <h2 className="text-3xl font-serif font-bold mb-2">{result.diagnosis_title}</h2>
          <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur px-3 py-1 rounded-full text-sm print:bg-transparent print:px-0 print:text-black">
            <HeartPulse size={16} />
            <span>体质辨识：{result.constitution}</span>
          </div>
        </div>
        
        <div className="p-6">
          <h3 className="text-lg font-serif font-bold text-tcm-900 mb-3 flex items-center print:text-black">
            <span className="w-1 h-6 bg-tcm-500 mr-2 rounded-full print:bg-black"></span>
            辨证分析
          </h3>
          <p className="text-stone-600 leading-relaxed whitespace-pre-line mb-4 print:text-black">
            {result.analysis_details}
          </p>
          
          {result.warning && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start gap-3 text-amber-800 text-sm print:border-black print:text-black print:bg-transparent">
              <AlertCircle className="flex-shrink-0 mt-0.5" size={18} />
              <p>{result.warning}</p>
            </div>
          )}
        </div>
      </div>

      {/* Prescription Cards */}
      <div className="mb-6 page-break">
        <h3 className="text-xl font-serif font-bold text-tcm-800 mb-4 px-2 print:text-black">推荐方剂</h3>
        <div className="grid gap-4 md:grid-cols-2 print:grid-cols-1">
          {result.herbal_recommendations.map((herb, idx) => (
            <div key={idx} className="bg-white p-5 rounded-2xl shadow-sm border border-tcm-100 print:shadow-none print:border-black print:rounded-none">
              <div className="flex justify-between items-start mb-2">
                <div>
                    <h4 className="font-bold text-tcm-900 text-lg print:text-black">{herb.name}</h4>
                    <p className="text-xs text-tcm-500 italic print:text-black">{herb.pinyin}</p>
                </div>
                <Soup className="text-tcm-400 print:hidden" size={20}/>
              </div>
              <div className="text-sm text-stone-600 mb-3 print:text-black">
                <strong>组成：</strong> {herb.ingredients.join('、')}
              </div>
              <p className="text-sm text-stone-600 mb-2 print:text-black"><strong>功效：</strong> {herb.benefits}</p>
              <div className="bg-tcm-50 text-tcm-800 text-xs p-2 rounded mt-2 print:bg-transparent print:border print:border-black print:text-black">
                用法：{herb.usage}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lifestyle & Diet */}
      <div className="grid gap-6 md:grid-cols-2 print:block">
        <div className="bg-stone-100 rounded-3xl p-6 print:bg-transparent print:border print:border-black print:mb-4">
          <h3 className="text-lg font-serif font-bold text-stone-800 mb-4 print:text-black">生活调养</h3>
          <ul className="space-y-3">
            {result.lifestyle_advice.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 bg-white p-3 rounded-xl shadow-sm print:shadow-none print:border-b print:border-gray-200 print:rounded-none">
                <span className="bg-tcm-200 text-tcm-800 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider min-w-[70px] text-center mt-0.5 print:bg-gray-200 print:text-black">
                    {item.category}
                </span>
                <span className="text-sm text-stone-700 print:text-black">{item.tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-green-50/50 rounded-3xl p-6 border border-green-100 print:bg-transparent print:border print:border-black">
            <h3 className="text-lg font-serif font-bold text-stone-800 mb-4 print:text-black">食疗建议</h3>
            <ul className="space-y-2">
                {result.dietary_recommendations.map((food, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-stone-700 print:text-black">
                        <div className="w-2 h-2 rounded-full bg-green-400 print:bg-black"></div>
                        <span>{food}</span>
                    </li>
                ))}
            </ul>
        </div>
      </div>
      
      {/* Action Buttons - Hidden when printing */}
      <div className="mt-8 space-y-3 no-print">
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={handleConsult}
            className="flex items-center justify-center gap-2 py-4 rounded-xl bg-tcm-100 text-tcm-800 font-bold hover:bg-tcm-200 transition"
          >
            <MessageSquare size={18} />
            专家咨询
          </button>
          <button 
            onClick={handleCheckout}
            className="flex items-center justify-center gap-2 py-4 rounded-xl bg-tcm-700 text-white font-bold shadow-lg shadow-tcm-200 hover:bg-tcm-800 transition"
          >
            <ShoppingBag size={18} />
            抓药/代煎
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
             <button 
                onClick={handlePrint}
                className="flex items-center justify-center gap-2 py-3 rounded-xl border border-stone-300 text-stone-600 font-medium hover:bg-stone-50 transition"
            >
                <Printer size={18} />
                下载报告
            </button>
             <button 
                onClick={onReset}
                className="flex items-center justify-center gap-2 py-3 rounded-xl border border-tcm-300 text-tcm-700 font-medium hover:bg-tcm-50 transition"
            >
                <Download size={18} />
                重新诊断
            </button>
        </div>
      </div>
    </div>
  );
};
