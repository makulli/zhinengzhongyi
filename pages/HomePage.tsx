import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Hand, Eye, ScanFace, ArrowRight, BadgeCheck, MessageSquare, 
  QrCode, Sparkles, User, Check, ShieldCheck, ChevronRight 
} from 'lucide-react';
import { DoctorProfile, WeChatUser } from '../types';
import { getWeChatUser } from '../services/storage';

const DOCTORS: DoctorProfile[] = [
    {
        id: 'dr_zhang',
        name: '张国医',
        title: '特贴专家',
        specialty: '内科杂病、疑难重症',
        tags: ['国家特殊津贴', '50年临床'],
        avatarUrl: '',
        avatarColor: 'bg-orange-800'
    },
    {
        id: 'dr_li',
        name: '李世家',
        title: '御医传人',
        specialty: '妇科调理、气血保养',
        tags: ['中医世家', '非遗传承人'],
        avatarUrl: '',
        avatarColor: 'bg-red-700'
    },
    {
        id: 'dr_wang',
        name: '王教授',
        title: '主任医师',
        specialty: '心脑血管、老年病',
        tags: ['高层健保组', '博士生导师'],
        avatarUrl: '',
        avatarColor: 'bg-stone-600'
    },
    {
        id: 'dr_sun',
        name: '孙大夫',
        title: '针灸大师',
        specialty: '颈肩腰腿痛、神经系统',
        tags: ['针灸泰斗', '全国名医'],
        avatarUrl: '',
        avatarColor: 'bg-amber-600'
    },
     {
        id: 'dr_zhao',
        name: '赵医师',
        title: '儿科圣手',
        specialty: '小儿积食、体质调理',
        tags: ['儿科专家', '温病学派'],
        avatarUrl: '',
        avatarColor: 'bg-emerald-700'
    },
    {
        id: 'dr_chen',
        name: '陈药师',
        title: '首席药师',
        specialty: '药膳食疗、方剂研究',
        tags: ['中药鉴别师', '养生顾问'],
        avatarUrl: '',
        avatarColor: 'bg-cyan-800'
    }
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [wechatUser, setWechatUser] = useState<WeChatUser | null>(null);

  useEffect(() => {
    setWechatUser(getWeChatUser());
  }, []);

  const handleDoctorClick = (doctor: DoctorProfile) => {
      navigate('/chat', { state: { doctor } });
  };

  const handleLogout = () => {
    if (confirm('确认要退出微信登录吗？')) {
      localStorage.removeItem('tcm_wechat_user');
      setWechatUser(null);
      window.location.reload();
    }
  };

  return (
    <div className="space-y-8 pb-20 select-none animate-fade-in">
      
      {/* 1. TOP DYNAMIC CREDENTIALS OR WELCOME BANNER */}
      {wechatUser ? (
        /* Logged In State Header */
        <div className="bg-gradient-to-r from-emerald-500/10 via-tcm-100/30 to-transparent p-4 rounded-2xl border border-emerald-100 flex items-center justify-between shadow-sm select-none">
          <div className="flex items-center gap-3">
            <img 
              src={wechatUser.headimgurl} 
              alt={wechatUser.nickname} 
              className="w-12 h-12 rounded-full border-2 border-white shadow-sm object-cover"
              referrerPolicy="no-referrer"
            />
            <div>
              <h3 className="font-serif font-bold text-stone-800 text-sm flex items-center gap-1.5">
                尊贵的会员：{wechatUser.nickname}
                <span className="text-[9px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-0.5">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block animate-ping"></span>
                  微信已联机
                </span>
              </h3>
              <p className="text-[11px] text-stone-500 mt-1">
                您的随身中医云档案已同步。今天想测一下哪项呢？
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <span className="text-[9px] text-stone-400 block">注册属地</span>
              <span className="text-xs font-semibold text-stone-600">{wechatUser.province} · {wechatUser.city}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="text-[10px] text-stone-400 hover:text-red-500 transition px-2.5 py-1 rounded-lg hover:bg-red-50 border border-stone-200"
            >
              登出
            </button>
          </div>
        </div>
      ) : (
        /* Visitor Invitation Banner */
        <div className="bg-gradient-to-r from-amber-500/10 via-tcm-100/30 to-transparent p-4 rounded-2xl border border-amber-200/60 flex items-center justify-between shadow-sm select-none">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1aad19]/10 rounded-full flex items-center justify-center text-[#1aad19] shrink-0">
              <QrCode size={18} />
            </div>
            <div>
              <h3 className="font-serif font-bold text-stone-800 text-sm flex items-center gap-1.5">
                微信随身云档案未绑定
                <span className="text-[9px] text-amber-700 font-semibold bg-amber-50 px-1.5 py-0.5 rounded-full border border-amber-200">
                  极速联机
                </span>
              </h3>
              <p className="text-[11px] text-stone-500 mt-0.5">
                绑定后可一键同步 24 节气食疗及 AI 舌面眼手四诊历史报告
              </p>
            </div>
          </div>
          <Link 
            to="/login"
            className="flex items-center gap-1 bg-[#1aad19] hover:bg-[#189d17] text-white px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-sm active:scale-95 shrink-0"
          >
            <MessageSquare size={12} className="fill-white/10" />
            <span>微信登录</span>
          </Link>
        </div>
      )}

      {/* 2. HERO BANNER */}
      <div className="relative rounded-3xl overflow-hidden shadow-lg h-60 select-none">
        <img 
          src="https://images.unsplash.com/photo-1523712999610-f77fbcfc3843?q=80&w=1200&auto=format&fit=crop" 
          alt="Zen Garden" 
          className="w-full h-full object-cover animate-fade-in"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-tcm-900/90 via-tcm-900/60 to-transparent flex items-center p-6">
          <div className="text-white max-w-sm">
            <h2 className="text-3xl font-serif font-bold mb-2">望闻问切，AI 传承</h2>
            <p className="text-stone-100 text-sm mb-6 leading-relaxed">融合古老智慧与前沿视觉技术，<br/>为您提供全方位的智能中医诊断。</p>
            <Link to="/diagnosis" className="inline-flex items-center gap-2 bg-white text-tcm-900 px-5 py-2.5 rounded-full font-bold text-sm hover:bg-stone-100 transition shadow-lg">
              立即体检 <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. DIAGNOSIS GRID */}
      <div>
        <div className="flex justify-between items-end mb-4 px-2">
            <h3 className="text-xl font-serif font-bold text-tcm-900">智能诊断</h3>
            <span className="text-xs text-stone-500">拍照即测 · 辨证论治</span>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <Link to="/diagnosis?mode=tongue" className="group bg-white p-4 rounded-2xl shadow-sm border border-tcm-100 hover:border-tcm-300 transition flex flex-col items-center text-center gap-2">
             <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center group-hover:scale-110 transition">
                <span className="text-2xl">👅</span>
             </div>
             <div>
                <h4 className="font-bold text-stone-800">AI 舌诊</h4>
                <p className="text-[10px] text-stone-500">察舌苔 辨湿热</p>
             </div>
          </Link>

          <Link to="/diagnosis?mode=face" className="group bg-white p-4 rounded-2xl shadow-sm border border-tcm-100 hover:border-tcm-300 transition flex flex-col items-center text-center gap-2">
             <div className="w-12 h-12 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center group-hover:scale-110 transition">
                <ScanFace size={24} />
             </div>
             <div>
                <h4 className="font-bold text-stone-800">AI 面诊</h4>
                <p className="text-[10px] text-stone-500">观气色 识脏腑</p>
             </div>
          </Link>

          <Link to="/diagnosis?mode=eye" className="group bg-white p-4 rounded-2xl shadow-sm border border-tcm-100 hover:border-tcm-300 transition flex flex-col items-center text-center gap-2">
             <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition">
                <Eye size={24} />
             </div>
             <div>
                <h4 className="font-bold text-stone-800">AI 眼诊</h4>
                <p className="text-[10px] text-stone-500">看目神 测肝胆</p>
             </div>
          </Link>

          <Link to="/diagnosis?mode=palm" className="group bg-white p-4 rounded-2xl shadow-sm border border-tcm-100 hover:border-tcm-300 transition flex flex-col items-center text-center gap-2">
             <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition">
                <Hand size={24} />
             </div>
             <div>
                <h4 className="font-bold text-stone-800">AI 手诊</h4>
                <p className="text-[10px] text-stone-500">观掌纹 析体质</p>
             </div>
          </Link>
        </div>
      </div>

      {/* 4. EXPERT DOCTORS */}
      <div>
         <div className="flex justify-between items-end mb-4 px-2">
            <h3 className="text-xl font-serif font-bold text-tcm-900">名医坐诊</h3>
            <Link to="/chat" className="text-xs text-tcm-600 font-bold">查看全部</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {DOCTORS.map(doc => (
                <button 
                    key={doc.id}
                    onClick={() => handleDoctorClick(doc)}
                    className="bg-white p-3 rounded-xl border border-stone-100 shadow-sm hover:shadow-md transition text-left relative overflow-hidden group"
                >
                     {/* Paper texture overlay for card */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/rice-paper.png")' }}></div>

                    <div className="flex flex-col items-center text-center gap-3 mb-2">
                        {/* Circular Color Block Avatar */}
                        <div className={`w-14 h-14 rounded-full ${doc.avatarColor} flex items-center justify-center text-white text-xl font-bold font-serif shadow-md group-hover:scale-105 transition duration-300`}>
                            {doc.name[0]}
                        </div>
                        
                        <div>
                            <h4 className="font-bold text-sm text-stone-800 font-serif">{doc.name}</h4>
                            <p className="text-[10px] text-stone-500">{doc.title}</p>
                        </div>
                    </div>
                    <div className="flex justify-center flex-wrap gap-1 mb-2">
                        {doc.tags.slice(0, 1).map((tag, i) => (
                            <span key={i} className="text-[9px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded flex items-center gap-0.5 border border-stone-200">
                                <BadgeCheck size={8} /> {tag}
                            </span>
                        ))}
                    </div>
                </button>
            ))}
        </div>
      </div>

    </div>
  );
};
