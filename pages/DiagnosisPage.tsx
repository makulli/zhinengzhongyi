
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CameraCapture } from '../components/CameraCapture';
import { ResultDisplay } from '../components/ResultDisplay';
import { analyzeImage } from '../services/geminiService';
import { saveRecord } from '../services/storage';
import { DiagnosisType, DiagnosisResult, SavedRecord } from '../types';
import { Camera, Upload, Loader2, Info, Eye, ScanFace, Hand } from 'lucide-react';

export const DiagnosisPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<DiagnosisType>(DiagnosisType.TONGUE);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  
  useEffect(() => {
    const modeParam = searchParams.get('mode');
    if (modeParam === 'palm') setMode(DiagnosisType.PALM);
    else if (modeParam === 'face') setMode(DiagnosisType.FACE);
    else if (modeParam === 'eye') setMode(DiagnosisType.EYE);
    else setMode(DiagnosisType.TONGUE);
  }, [searchParams]);

  const handleImageCapture = async (base64: string) => {
    setIsCameraOpen(false);
    setAnalyzing(true);
    try {
      const data = await analyzeImage(base64, mode);
      setResult(data);
      
      const record: SavedRecord = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        type: mode,
        result: data,
      };
      saveRecord(record);

    } catch (error) {
      alert("分析失败，请尝试上传更清晰的图片。");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64 = base64String.split(',')[1];
        handleImageCapture(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const getModeInfo = () => {
      switch (mode) {
          case DiagnosisType.TONGUE:
              return { icon: <span className="text-4xl">👅</span>, title: 'AI 舌象扫描', desc: '请在自然光下伸出舌头。拍摄前请避免食用咖啡或深色食物。' };
          case DiagnosisType.FACE:
              return { icon: <ScanFace size={40} className="text-tcm-500"/>, title: 'AI 面诊分析', desc: '请露出额头，保持面部清洁，素颜最佳。自然光拍摄。' };
          case DiagnosisType.EYE:
              return { icon: <Eye size={40} className="text-tcm-500"/>, title: 'AI 眼诊（目诊）', desc: '请睁大眼睛，拍摄眼部特写。确保虹膜与眼白清晰可见。' };
          case DiagnosisType.PALM:
              return { icon: <Hand size={40} className="text-tcm-500"/>, title: 'AI 手相分析', desc: '请在光线充足处张开手掌。确保掌纹和肤色清晰可见。' };
          default:
              return { icon: <span className="text-4xl">?</span>, title: '未知模式', desc: '' };
      }
  }

  const { icon, title, desc } = getModeInfo();

  if (result) {
    return <ResultDisplay result={result} onReset={() => setResult(null)} />;
  }

  return (
    <div className="h-full flex flex-col items-center">
      {isCameraOpen && (
        <CameraCapture 
          onCapture={handleImageCapture} 
          onClose={() => setIsCameraOpen(false)} 
        />
      )}

      {analyzing ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
          <div className="relative">
             <div className="w-24 h-24 rounded-full border-4 border-tcm-200 border-t-tcm-600 animate-spin"></div>
             <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="text-tcm-600 animate-pulse" size={32} />
             </div>
          </div>
          <h2 className="mt-8 text-2xl font-serif font-bold text-tcm-900">正在进行辨证分析...</h2>
          <p className="text-stone-500 mt-2">正在通过AI检索中医典籍...</p>
        </div>
      ) : (
        <div className="w-full max-w-xl animate-fade-in">
          {/* Mode Selection */}
          <div className="bg-stone-200 p-1 rounded-xl mb-8 flex overflow-x-auto no-scrollbar">
            {[
                { type: DiagnosisType.TONGUE, label: '舌诊' },
                { type: DiagnosisType.FACE, label: '面诊' },
                { type: DiagnosisType.EYE, label: '眼诊' },
                { type: DiagnosisType.PALM, label: '手诊' },
            ].map((item) => (
                <button 
                    key={item.type}
                    onClick={() => setMode(item.type)}
                    className={`flex-1 min-w-[80px] py-3 rounded-lg text-sm font-bold transition whitespace-nowrap ${mode === item.type ? 'bg-white shadow text-tcm-900' : 'text-stone-500'}`}
                >
                {item.label}
                </button>
            ))}
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-tcm-100 text-center">
            <div className="w-20 h-20 bg-tcm-50 rounded-full flex items-center justify-center mx-auto mb-6">
              {icon}
            </div>
            
            <h2 className="text-2xl font-serif font-bold text-stone-800 mb-2">
              {title}
            </h2>
            <p className="text-stone-500 mb-8 px-4">
              {desc}
            </p>

            <div className="space-y-4">
              <button 
                onClick={() => setIsCameraOpen(true)}
                className="w-full py-4 bg-tcm-700 hover:bg-tcm-800 text-white rounded-xl font-bold shadow-lg shadow-tcm-200 transition flex items-center justify-center gap-2"
              >
                <Camera size={20} />
                打开摄像头
              </button>
              
              <div className="relative">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <button className="w-full py-4 bg-white border-2 border-dashed border-tcm-300 text-tcm-700 rounded-xl font-bold hover:bg-tcm-50 transition flex items-center justify-center gap-2">
                  <Upload size={20} />
                  上传图片
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-3 p-4 bg-blue-50 text-blue-800 rounded-xl text-xs items-start">
             <Info className="flex-shrink-0" size={16} />
             <p>本功能基于人工智能视觉识别技术，诊断结果仅供健康管理参考，不作为最终医疗诊断依据。</p>
          </div>
        </div>
      )}
    </div>
  );
};
