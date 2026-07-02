import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  MessageSquare, QrCode, Sparkles, User, Check, Loader2, 
  ShieldCheck, ArrowLeft, Heart, Award, CheckCircle 
} from 'lucide-react';
import { WeChatUser } from '../types';
import { getWeChatUser, saveWeChatUser } from '../services/storage';

const PRESET_USERS = [
  { 
    nickname: '岐黄传人', 
    sex: 1, 
    province: '四川', 
    city: '成都', 
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
    title: '资深中医学者'
  },
  { 
    nickname: '林深见鹿', 
    sex: 2, 
    province: '浙江', 
    city: '杭州', 
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    title: '本草膳食达人'
  },
  { 
    nickname: '本草心语', 
    sex: 2, 
    province: '江苏', 
    city: '苏州', 
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop',
    title: '太极气功修行者'
  }
];

const DEFAULT_AVATARS = [
  { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop', label: '时尚丽人' },
  { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop', label: '温文儒雅' },
  { url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop', label: '宁静安详' },
  { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop', label: '豁达开朗' },
  { url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop', label: '清心雅致' },
  { url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop', label: '学者风范' }
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [wechatUser, setWechatUser] = useState<WeChatUser | null>(null);

  // Form & Tab states
  const [activeTab, setActiveTab] = useState<'oneclick' | 'qr' | 'custom'>('oneclick');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginStepText, setLoginStepText] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Custom Form fields
  const [customName, setCustomName] = useState('');
  const [customSex, setCustomSex] = useState<number>(1);
  const [customProvince, setCustomProvince] = useState('北京');
  const [customCity, setCustomCity] = useState('朝阳');
  const [selectedAvatar, setSelectedAvatar] = useState(DEFAULT_AVATARS[0].url);

  // Check if already logged in
  useEffect(() => {
    const user = getWeChatUser();
    if (user) {
      setWechatUser(user);
    }
  }, []);

  const runWeChatAuthHandshake = async (user: WeChatUser) => {
    setIsLoggingIn(true);
    setLoginStepText('正在安全连接微信 OpenID 通道...');
    await new Promise(resolve => setTimeout(resolve, 600));

    setLoginStepText('微信扫码授权成功！正在读取健康云备份...');
    await new Promise(resolve => setTimeout(resolve, 600));

    setLoginStepText('绑定完成！已为您载入随身中医云档案。');
    await new Promise(resolve => setTimeout(resolve, 500));

    saveWeChatUser(user);
    setIsLoggingIn(false);
    setLoginSuccess(true);

    setTimeout(() => {
      setLoginSuccess(false);
      // Navigate back to home or previous page
      const from = (location.state as any)?.from || '/';
      navigate(from);
      window.location.reload();
    }, 1000);
  };

  const handlePresetLogin = (index: number) => {
    const preset = PRESET_USERS[index];
    const user: WeChatUser = {
      openid: `oWx_preset_${Math.random().toString(36).substring(2, 11)}`,
      nickname: preset.nickname,
      sex: preset.sex,
      province: preset.province,
      city: preset.city,
      country: '中国',
      headimgurl: preset.avatar
    };
    runWeChatAuthHandshake(user);
  };

  const handleQRScanLogin = () => {
    const randomPreset = PRESET_USERS[Math.floor(Math.random() * PRESET_USERS.length)];
    const user: WeChatUser = {
      openid: `oWx_qr_scan_${Math.random().toString(36).substring(2, 11)}`,
      nickname: `${randomPreset.nickname}（扫码）`,
      sex: randomPreset.sex,
      province: randomPreset.province,
      city: randomPreset.city,
      country: '中国',
      headimgurl: randomPreset.avatar
    };
    runWeChatAuthHandshake(user);
  };

  const handleCustomLogin = () => {
    const finalNickname = customName.trim() || `微信书生_${Math.floor(1000 + Math.random() * 9000)}`;
    const user: WeChatUser = {
      openid: `oWx_custom_${Math.random().toString(36).substring(2, 11)}`,
      nickname: finalNickname,
      sex: customSex,
      province: customProvince || '广东',
      city: customCity || '深圳',
      country: '中国',
      headimgurl: selectedAvatar
    };
    runWeChatAuthHandshake(user);
  };

  const handleLogout = () => {
    if (confirm('确认要退出微信健康联机档案吗？')) {
      localStorage.removeItem('tcm_wechat_user');
      setWechatUser(null);
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen py-10 flex flex-col items-center justify-center bg-stone-50/50 px-4 select-none">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-stone-100 overflow-hidden relative">
        {/* Parchment background effect */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/rice-paper.png")' }}></div>

        {/* Brand Header */}
        <div className="relative bg-tcm-900 text-white p-6 text-center">
          <button 
            onClick={() => navigate('/')}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-white/10 text-stone-200 hover:text-white transition"
          >
            <ArrowLeft size={18} />
          </button>
          
          <div className="space-y-1.5">
            <h1 className="text-2xl font-serif font-bold text-amber-100 tracking-tight">德典智能中医</h1>
            <p className="text-[10px] text-amber-400 font-serif tracking-widest leading-none uppercase">WeChat 微信安全授权中心</p>
          </div>
        </div>

        {/* Already Logged In Panel */}
        {wechatUser ? (
          <div className="p-6 text-center space-y-6">
            <div className="relative inline-block">
              <img 
                src={wechatUser.headimgurl} 
                alt={wechatUser.nickname}
                className="w-20 h-20 rounded-full mx-auto border-2 border-[#1aad19] shadow-md object-cover"
              />
              <span className="absolute bottom-0 right-1 bg-[#1aad19] text-white p-1 rounded-full border border-white">
                <Check size={10} strokeWidth={3} />
              </span>
            </div>

            <div>
              <h4 className="text-base font-serif font-bold text-stone-800">{wechatUser.nickname}</h4>
              <p className="text-[10px] text-stone-400 mt-1 font-mono">{wechatUser.openid}</p>
            </div>

            <div className="bg-stone-50 rounded-2xl p-4 text-left text-xs text-stone-600 space-y-1.5 border border-stone-100 max-w-xs mx-auto">
              <div className="flex justify-between"><span className="text-stone-400">属地</span><span>{wechatUser.province} {wechatUser.city}</span></div>
              <div className="flex justify-between"><span className="text-stone-400">性别</span><span>{wechatUser.sex === 1 ? '男' : '女'}</span></div>
              <div className="flex justify-between"><span className="text-stone-400">授权模式</span><span className="text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle size={10} /> 微信一键安全授权</span></div>
            </div>

            <div className="pt-4 flex gap-3">
              <button
                onClick={() => navigate('/')}
                className="flex-1 py-3 text-xs font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition"
              >
                返回首页
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-3 text-xs font-bold bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition border border-red-200"
              >
                退出登录
              </button>
            </div>
          </div>
        ) : (
          /* Normal Tab Login Screen */
          <div className="p-5 md:p-6 flex flex-col">
            
            {/* Tab navigation bar */}
            <div className="flex bg-stone-100 p-1 rounded-xl gap-1 mb-5">
              <button
                onClick={() => setActiveTab('oneclick')}
                className={`flex-1 py-1.5 rounded-lg text-[10.5px] font-bold transition flex items-center justify-center gap-1 ${
                  activeTab === 'oneclick' ? 'bg-white text-[#1aad19] shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <Sparkles size={11} />
                <span>一键授权</span>
              </button>
              <button
                onClick={() => setActiveTab('qr')}
                className={`flex-1 py-1.5 rounded-lg text-[10.5px] font-bold transition flex items-center justify-center gap-1 ${
                  activeTab === 'qr' ? 'bg-white text-[#1aad19] shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <QrCode size={11} />
                <span>扫码联机</span>
              </button>
              <button
                onClick={() => setActiveTab('custom')}
                className={`flex-1 py-1.5 rounded-lg text-[10.5px] font-bold transition flex items-center justify-center gap-1 ${
                  activeTab === 'custom' ? 'bg-white text-[#1aad19] shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <User size={11} />
                <span>自定义身份</span>
              </button>
            </div>

            {/* Handshake animations */}
            {isLoggingIn ? (
              <div className="min-h-[220px] flex flex-col items-center justify-center space-y-4 py-8">
                <Loader2 size={36} className="text-[#1aad19] animate-spin" />
                <div className="text-center max-w-[280px]">
                  <p className="text-xs font-bold text-stone-700 leading-snug">{loginStepText}</p>
                  <p className="text-[9px] text-stone-400 mt-1.5 font-mono">Status: OAUTH_WECHAT_CONFIRM</p>
                </div>
              </div>
            ) : loginSuccess ? (
              <div className="min-h-[220px] flex flex-col items-center justify-center space-y-3 py-8 text-center animate-pulse">
                <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-emerald-600 border border-emerald-200">
                  <Check size={24} strokeWidth={3} />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-600">微信登录成功！</p>
                  <p className="text-[10px] text-stone-400 mt-1">健康档案与您的微信云安全同步</p>
                </div>
              </div>
            ) : (
              /* Content Views */
              <div className="space-y-5">
                
                {/* 1. ONE CLICK PRESET ROLES */}
                {activeTab === 'oneclick' && (
                  <div className="space-y-4 animate-fade-in">
                    <p className="text-[11px] text-stone-500 leading-normal text-center">
                      点击微信绿色图标一键登录，或在下方选择模拟身份：
                    </p>

                    <div className="grid grid-cols-3 gap-2">
                      {PRESET_USERS.map((preset, idx) => (
                        <button
                          key={idx}
                          onClick={() => handlePresetLogin(idx)}
                          className="p-2.5 rounded-2xl border border-stone-200 hover:border-[#1aad19] text-center bg-stone-50/50 hover:bg-[#1aad19]/5 transition flex flex-col items-center gap-1.5 group relative active:scale-95"
                        >
                          <img 
                            src={preset.avatar} 
                            alt={preset.nickname} 
                            className="w-10 h-10 rounded-full border border-stone-200 object-cover shadow-sm group-hover:scale-105 transition"
                          />
                          <div>
                            <span className="font-bold text-[10.5px] block text-stone-700 leading-tight">{preset.nickname}</span>
                            <span className="text-[8px] text-stone-400 mt-0.5 block font-serif">{preset.title}</span>
                          </div>
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => handlePresetLogin(0)}
                      className="w-full py-3 bg-[#1aad19] hover:bg-[#189d17] text-white text-xs font-bold rounded-xl transition shadow flex items-center justify-center gap-1.5 border border-emerald-600 active:scale-[0.98] mt-2"
                    >
                      <MessageSquare size={14} className="fill-white/10" />
                      <span>微信一键授权登录</span>
                    </button>
                  </div>
                )}

                {/* 2. QR CODE */}
                {activeTab === 'qr' && (
                  <div className="space-y-4 text-center animate-fade-in flex flex-col items-center">
                    <p className="text-xs text-stone-500 leading-normal px-4">
                      使用手机微信扫描下方安全二维码，即刻绑定中医健康云档案：
                    </p>

                    <div 
                      onClick={handleQRScanLogin}
                      className="relative w-44 h-44 bg-stone-50 border-2 border-[#1aad19] rounded-2xl p-3 flex items-center justify-center shadow-inner cursor-pointer hover:scale-[1.02] transition duration-300 group"
                    >
                      <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#1aad19]"></div>
                      <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#1aad19]"></div>
                      <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#1aad19]"></div>
                      <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#1aad19]"></div>

                      {/* scanline */}
                      <div className="absolute left-3 right-3 h-0.5 bg-[#1aad19] shadow-[0_0_8px_#1aad19] animate-[bounce_3s_infinite]" style={{ top: '10%' }}></div>

                      <div className="w-36 h-36 bg-stone-100 flex items-center justify-center rounded">
                        <img 
                          src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://ai.studio/build" 
                          alt="QR Code"
                          className="w-full h-full p-2"
                        />
                      </div>

                      <div className="absolute inset-0 bg-[#1aad19]/90 opacity-0 group-hover:opacity-100 transition rounded-2xl flex flex-col items-center justify-center p-3 text-white">
                        <QrCode size={24} className="mb-1 text-white animate-pulse" />
                        <p className="text-[11px] font-bold">模拟点击扫描二维码</p>
                        <p className="text-[9px] text-emerald-100 mt-0.5">扫码极速联机绑定</p>
                      </div>
                    </div>

                    <p className="text-[9px] text-stone-400 font-semibold bg-stone-50 px-3 py-1 rounded-full border border-stone-100">
                      微信安全背书 · 微信端到端密态同步
                    </p>
                  </div>
                )}

                {/* 3. CUSTOM USER */}
                {activeTab === 'custom' && (
                  <div className="space-y-4 text-left animate-fade-in">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest leading-none">微信昵称 (Nickname)</label>
                      <input
                        type="text"
                        placeholder="请输入微信昵称"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl py-2.5 px-3 focus:bg-white focus:outline-none focus:ring-1 focus:ring-tcm-500 transition"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest leading-none">性别 (Gender)</label>
                        <div className="grid grid-cols-2 gap-1.5 mt-1">
                          <button
                            type="button"
                            onClick={() => setCustomSex(1)}
                            className={`py-1.5 rounded-lg border text-xs font-semibold transition ${
                              customSex === 1 ? 'border-[#1aad19] bg-green-50 text-green-800' : 'border-stone-200 text-stone-500'
                            }`}
                          >
                            男
                          </button>
                          <button
                            type="button"
                            onClick={() => setCustomSex(2)}
                            className={`py-1.5 rounded-lg border text-xs font-semibold transition ${
                              customSex === 2 ? 'border-[#1aad19] bg-green-50 text-green-800' : 'border-stone-200 text-stone-500'
                            }`}
                          >
                            女
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-stone-400 uppercase leading-none">省份</label>
                          <input
                            type="text"
                            value={customProvince}
                            onChange={(e) => setCustomProvince(e.target.value)}
                            className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg py-1.5 px-2.5 mt-1"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-stone-400 uppercase leading-none">城市</label>
                          <input
                            type="text"
                            value={customCity}
                            onChange={(e) => setCustomCity(e.target.value)}
                            className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg py-1.5 px-2.5 mt-1"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest leading-none">
                        选择专属微信头像 (Avatar)
                      </label>
                      <div className="flex gap-2.5 overflow-x-auto py-1 no-scrollbar">
                        {DEFAULT_AVATARS.map((av, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedAvatar(av.url)}
                            className={`flex-shrink-0 relative w-9 h-9 rounded-full border-2 ${
                              selectedAvatar === av.url ? 'border-[#1aad19] scale-95 shadow' : 'border-transparent opacity-75'
                            }`}
                          >
                            <img src={av.url} alt={av.label} className="w-full h-full rounded-full object-cover" />
                            {selectedAvatar === av.url && (
                              <span className="absolute -bottom-0.5 -right-0.5 bg-[#1aad19] text-white p-0.5 rounded-full border border-white">
                                <Check size={6} strokeWidth={4} />
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={handleCustomLogin}
                      className="w-full py-3 bg-[#1aad19] hover:bg-[#189d17] text-white text-xs font-bold rounded-xl transition shadow flex items-center justify-center gap-1 border border-emerald-600 active:scale-[0.98]"
                    >
                      <User size={13} />
                      <span>登入我的微信健康档案</span>
                    </button>
                  </div>
                )}

              </div>
            )}

          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col items-center text-center space-y-1 text-stone-400 text-[10px] font-serif max-w-xs leading-normal">
        <div className="flex items-center gap-1">
          <ShieldCheck size={12} className="text-emerald-600" />
          <span>德典智能中医 · 安全隐私中心</span>
        </div>
        <p>
          您的检测数据和隐私图像均经端侧脱敏处理，系统不保留任何面容及舌纹原始图片，请放心体验。
        </p>
      </div>
    </div>
  );
};
