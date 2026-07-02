import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Camera, MessageSquare, Home, FileText, Flower2, Settings, X, 
  KeyRound, Sparkles, Cpu, CheckCircle, QrCode, LogOut, User, Check, Loader2, RefreshCw 
} from 'lucide-react';
import { getAIConfig, saveAIConfig, AIConfig } from '../services/geminiService';
import { getWeChatUser, saveWeChatUser, clearWeChatUser } from '../services/storage';
import { WeChatUser } from '../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWeChatModalOpen, setIsWeChatModalOpen] = useState(false);
  const [weChatUser, setWeChatUser] = useState<WeChatUser | null>(null);
  const [authMode, setAuthMode] = useState<'qr' | 'oneclick' | 'custom'>('qr');
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);
  
  // Custom user fields
  const [customNickname, setCustomNickname] = useState('');
  const [customAvatar, setCustomAvatar] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop');
  const [customSex, setCustomSex] = useState<number>(1);
  const [customProvince, setCustomProvince] = useState('广东');
  const [customCity, setCustomCity] = useState('深圳');

  // Hidden dev click tracker
  const [logoClicks, setLogoClicks] = useState(0);

  const [activeConfig, setActiveConfig] = useState<AIConfig>({
    provider: 'DEEPSEEK',
    keys: { GEMINI: '', DEEPSEEK: '', KIMI: '' }
  });

  // Default avatars list for WeChat selection
  const DEFAULT_AVATARS = [
    { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop', label: '时尚女性' },
    { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop', label: '儒雅男性' },
    { url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop', label: '开朗知性' },
    { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop', label: '阳光活力' },
    { url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop', label: '宁静淡雅' },
    { url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop', label: '艺术精英' }
  ];

  // Load configuration and user on mount
  useEffect(() => {
    setActiveConfig(getAIConfig());
    setWeChatUser(getWeChatUser());

    // Check for WeChat callback query parameters (real OAuth simulation)
    const urlParams = new URLSearchParams(window.location.search || window.location.hash.split('?')[1]);
    const wechatCode = urlParams.get('code');
    if (wechatCode) {
      setIsWeChatModalOpen(true);
      setAuthMode('oneclick');
      handleWeChatOAuthCallback(wechatCode);
    }
  }, [isSettingsOpen]);

  const handleWeChatOAuthCallback = async (code: string) => {
    setIsAuthorizing(true);
    // Simulate real WeChat API exchange code for access_token and userinfo
    await new Promise(resolve => setTimeout(resolve, 1800));
    
    const mockWeChatUser: WeChatUser = {
      openid: `oxxx_user_${Math.random().toString(36).substr(2, 9)}`,
      nickname: '微信扫码用户',
      sex: 1,
      province: '北京',
      city: '朝阳',
      country: '中国',
      headimgurl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
      unionid: `union_id_${Math.random().toString(36).substr(2, 12)}`
    };

    saveWeChatUser(mockWeChatUser);
    setWeChatUser(mockWeChatUser);
    setIsAuthorizing(false);
    setAuthSuccess(true);
    
    setTimeout(() => {
      setAuthSuccess(false);
      setIsWeChatModalOpen(false);
      // Clean query params from URL
      window.history.replaceState({}, document.title, window.location.pathname + window.location.hash.split('?')[0]);
    }, 1200);
  };

  const handleLogoClick = () => {
    setLogoClicks(prev => {
      const next = prev + 1;
      if (next >= 5) {
        setIsSettingsOpen(true);
        return 0;
      }
      return next;
    });
  };

  const handleSaveConfig = () => {
    saveAIConfig(activeConfig);
    setIsSettingsOpen(false);
    window.location.reload();
  };

  const currentProviderLabel = () => {
    switch (activeConfig.provider) {
      case 'GEMINI': return 'Google Gemini';
      case 'DEEPSEEK': return 'DeepSeek 深度求索';
      case 'KIMI': return 'Kimi 月之暗面';
      default: return '未选择模型';
    }
  };

  const handleWeChatLoginSubmit = async () => {
    setIsAuthorizing(true);
    // Simulate real network request to WeChat Auth servers
    await new Promise(resolve => setTimeout(resolve, 1200));

    const nickname = customNickname.trim() || `微信用户_${Math.floor(1000 + Math.random() * 9000)}`;
    const finalUser: WeChatUser = {
      openid: `oWx_tcm_${Math.random().toString(36).substring(2, 15)}`,
      nickname: nickname,
      sex: customSex,
      province: customProvince || '广东',
      city: customCity || '深圳',
      country: '中国',
      headimgurl: customAvatar
    };

    saveWeChatUser(finalUser);
    setWeChatUser(finalUser);
    setIsAuthorizing(false);
    setAuthSuccess(true);

    setTimeout(() => {
      setAuthSuccess(false);
      setIsWeChatModalOpen(false);
      window.location.reload();
    }, 1200);
  };

  const triggerWeChatMockLogin = async (presetIndex: number) => {
    setIsAuthorizing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const presets = [
      { nickname: '林深见鹿', sex: 2, province: '浙江', city: '杭州', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop' },
      { nickname: '岐黄传人', sex: 1, province: '四川', city: '成都', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop' },
      { nickname: '本草心语', sex: 2, province: '江苏', city: '苏州', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop' }
    ];

    const preset = presets[presetIndex];
    const finalUser: WeChatUser = {
      openid: `oWx_tcm_${Math.random().toString(36).substring(2, 15)}`,
      nickname: preset.nickname,
      sex: preset.sex,
      province: preset.province,
      city: preset.city,
      country: '中国',
      headimgurl: preset.avatar
    };

    saveWeChatUser(finalUser);
    setWeChatUser(finalUser);
    setIsAuthorizing(false);
    setAuthSuccess(true);

    setTimeout(() => {
      setAuthSuccess(false);
      setIsWeChatModalOpen(false);
      window.location.reload();
    }, 1200);
  };

  const handleLogout = () => {
    if (confirm('确认退出微信登录吗？')) {
      clearWeChatUser();
      setWeChatUser(null);
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-stone-900 bg-tcm-50/50 pb-20">
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-tcm-100 no-print shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            onClick={handleLogoClick}
            className="flex items-center gap-2 cursor-pointer select-none active:scale-95 transition"
          >
             <div className="w-8 h-8 bg-tcm-600 rounded-lg flex items-center justify-center text-white font-serif font-bold relative group">
                德
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full border border-white animate-pulse"></span>
             </div>
             <div>
                <h1 className="font-serif font-bold text-md text-tcm-900 tracking-tight leading-tight">德典智能中医</h1>
                <p className="text-[9px] text-stone-400 font-medium leading-none mt-0.5">WeChat 授权版 · {currentProviderLabel()}</p>
             </div>
          </div>

          <div className="flex items-center gap-2">
            {weChatUser ? (
              <div className="flex items-center gap-2 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-full p-1 pl-2.5 pr-2 transition cursor-pointer select-none" onClick={() => setIsWeChatModalOpen(true)}>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-stone-700 leading-none">{weChatUser.nickname}</p>
                  <span className="text-[8px] text-stone-400 font-semibold bg-green-50 px-1 rounded">微信登录</span>
                </div>
                <img 
                  src={weChatUser.headimgurl} 
                  alt={weChatUser.nickname}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full border border-stone-200 object-cover"
                />
              </div>
            ) : (
              <button 
                type="button"
                onClick={() => setIsWeChatModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition border border-emerald-500 active:scale-95"
              >
                <MessageSquare size={13} className="fill-white/20 text-white" />
                <span>微信登录</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-tcm-200 z-40 pb-safe no-print shadow-lg">
        <div className="max-w-md mx-auto flex justify-around items-center h-16">
            <NavLink to="/" className={({isActive}) => `flex flex-col items-center gap-1 p-2 min-w-[3.5rem] ${isActive ? 'text-tcm-700' : 'text-stone-400'}`}>
                {({ isActive }) => (
                  <>
                    <Home size={22} strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-[10px] font-medium">首页</span>
                  </>
                )}
            </NavLink>
            <NavLink to="/diagnosis" className={({isActive}) => `flex flex-col items-center gap-1 p-2 min-w-[3.5rem] ${isActive ? 'text-tcm-700' : 'text-stone-400'}`}>
                {({ isActive }) => (
                  <>
                    <Camera size={22} strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-[10px] font-medium">诊断</span>
                  </>
                )}
            </NavLink>
             <NavLink to="/wellness" className={({isActive}) => `flex flex-col items-center gap-1 p-2 min-w-[3.5rem] ${isActive ? 'text-tcm-700' : 'text-stone-400'}`}>
                {({ isActive }) => (
                  <>
                    <Flower2 size={22} strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-[10px] font-medium">养生</span>
                  </>
                )}
            </NavLink>
             <NavLink to="/history" className={({isActive}) => `flex flex-col items-center gap-1 p-2 min-w-[3.5rem] ${isActive ? 'text-tcm-700' : 'text-stone-400'}`}>
                {({ isActive }) => (
                  <>
                    <FileText size={22} strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-[10px] font-medium">档案</span>
                  </>
                )}
            </NavLink>
            <NavLink to="/chat" className={({isActive}) => `flex flex-col items-center gap-1 p-2 min-w-[3.5rem] ${isActive ? 'text-tcm-700' : 'text-stone-400'}`}>
                {({ isActive }) => (
                  <>
                    <MessageSquare size={22} strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-[10px] font-medium">咨询</span>
                  </>
                )}
            </NavLink>
        </div>
      </nav>

      {/* WeChat Auth dialog / Portal Modal */}
      {isWeChatModalOpen && (
        <div className="fixed inset-0 bg-stone-950/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white max-w-sm w-full rounded-3xl overflow-hidden shadow-2xl border border-stone-100 flex flex-col relative">
            
            {/* Header */}
            <div className="p-5 border-b border-stone-100 flex items-center justify-between bg-[#1aad19] text-white">
              <div className="flex items-center gap-2">
                <MessageSquare size={18} className="fill-white/20 text-white" />
                <h3 className="font-serif font-bold text-sm tracking-wide">微信安全登录中心</h3>
              </div>
              <button 
                onClick={() => setIsWeChatModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-stone-100 hover:text-white transition"
              >
                <X size={16} />
              </button>
            </div>

            {/* WeChat Auth Panel or Logged in status */}
            {weChatUser ? (
              // Display profile details of current user
              <div className="p-6 text-center space-y-5 select-none">
                <div className="relative inline-block">
                  <img 
                    src={weChatUser.headimgurl} 
                    alt={weChatUser.nickname}
                    className="w-20 h-20 rounded-full mx-auto border-2 border-emerald-500 shadow-md object-cover"
                  />
                  <span className="absolute bottom-0 right-1 bg-emerald-500 text-white p-1 rounded-full border border-white">
                    <Check size={10} strokeWidth={3} />
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-serif font-bold text-stone-800">{weChatUser.nickname}</h4>
                  <p className="text-[11px] text-stone-400 mt-1 font-mono">{weChatUser.openid}</p>
                </div>

                <div className="bg-stone-50 rounded-xl p-3 text-left text-xs text-stone-600 space-y-1 border border-stone-100">
                  <div className="flex justify-between"><span className="text-stone-400">地区</span><span>{weChatUser.province} {weChatUser.city}</span></div>
                  <div className="flex justify-between"><span className="text-stone-400">性别</span><span>{weChatUser.sex === 1 ? '男' : '女'}</span></div>
                  <div className="flex justify-between"><span className="text-stone-400">授权状态</span><span className="text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle size={10} /> 微信一键安全授权</span></div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    onClick={() => setIsWeChatModalOpen(false)}
                    className="flex-1 py-2.5 text-xs font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition"
                  >
                    返回首页
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex-1 py-2.5 text-xs font-bold bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition flex items-center justify-center gap-1 border border-red-200"
                  >
                    <LogOut size={12} />
                    <span>退出登录</span>
                  </button>
                </div>
              </div>
            ) : (
              // Log in Screen
              <div className="p-5 flex-1 flex flex-col min-h-[380px]">
                
                {/* Mode Selector */}
                <div className="flex bg-stone-100 p-1 rounded-xl gap-1 mb-4">
                  <button
                    onClick={() => setAuthMode('qr')}
                    className={`flex-1 py-1.5 rounded-lg text-[10.5px] font-bold transition flex items-center justify-center gap-1 ${
                      authMode === 'qr' ? 'bg-white text-[#1aad19] shadow-sm' : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    <QrCode size={11} />
                    <span>微信扫码登录</span>
                  </button>
                  <button
                    onClick={() => setAuthMode('oneclick')}
                    className={`flex-1 py-1.5 rounded-lg text-[10.5px] font-bold transition flex items-center justify-center gap-1 ${
                      authMode === 'oneclick' ? 'bg-white text-[#1aad19] shadow-sm' : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    <Sparkles size={11} />
                    <span>一键快捷授权</span>
                  </button>
                  <button
                    onClick={() => setAuthMode('custom')}
                    className={`flex-1 py-1.5 rounded-lg text-[10.5px] font-bold transition flex items-center justify-center gap-1 ${
                      authMode === 'custom' ? 'bg-white text-[#1aad19] shadow-sm' : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    <User size={11} />
                    <span>自定义身份</span>
                  </button>
                </div>

                {isAuthorizing ? (
                  <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-8">
                    <Loader2 size={36} className="text-[#1aad19] animate-spin" />
                    <div className="text-center">
                      <p className="text-xs font-bold text-stone-700">正在与微信官方服务器建立握手...</p>
                      <p className="text-[10px] text-stone-400 mt-1">交换用户授权 Access Token 令牌</p>
                    </div>
                  </div>
                ) : authSuccess ? (
                  <div className="flex-1 flex flex-col items-center justify-center space-y-3 py-8">
                    <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-emerald-600 border border-emerald-200">
                      <Check size={24} strokeWidth={3} />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-bold text-emerald-600">微信授权登录成功！</p>
                      <p className="text-[10px] text-stone-400 mt-1">已成功获取微信健康档案接口</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-between">
                    {authMode === 'qr' && (
                      <div className="space-y-4 py-3 flex flex-col items-center text-center">
                        <p className="text-xs text-stone-500 leading-normal px-4">
                          打开手机微信扫一扫，即可绑定并同步您的中医数字健康档案：
                        </p>
                        
                        {/* Fake High-Quality Interactive QR Code with Scan Line animation */}
                        <div 
                          onClick={() => triggerWeChatMockLogin(1)}
                          className="relative w-44 h-44 bg-stone-50 border-2 border-[#1aad19] rounded-2xl p-3 flex items-center justify-center shadow-inner cursor-pointer hover:scale-[1.02] transition duration-300 group"
                        >
                          {/* Corner Borders */}
                          <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#1aad19]"></div>
                          <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#1aad19]"></div>
                          <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#1aad19]"></div>
                          <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#1aad19]"></div>

                          {/* Scanner line */}
                          <div className="absolute left-3 right-3 h-0.5 bg-[#1aad19] shadow-[0_0_8px_#1aad19] animate-[bounce_3s_infinite]" style={{ top: '10%' }}></div>

                          <div className="w-36 h-36 bg-stone-100 flex items-center justify-center rounded bg-cover" style={{ backgroundImage: 'url("https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://ai.studio/build")' }}>
                            {/* Embedded WeChat Logo in center */}
                            <div className="w-9 h-9 bg-white border border-stone-200 rounded-lg flex items-center justify-center shadow">
                              <div className="w-7 h-7 bg-[#1aad19] rounded flex items-center justify-center">
                                <MessageSquare size={13} className="fill-white text-white" />
                              </div>
                            </div>
                          </div>

                          {/* Hover Prompt */}
                          <div className="absolute inset-0 bg-[#1aad19]/90 opacity-0 group-hover:opacity-100 transition rounded-2xl flex flex-col items-center justify-center p-3 text-white">
                            <QrCode size={24} className="mb-1 text-white" />
                            <p className="text-[11px] font-bold">模拟点击扫描二维码</p>
                            <p className="text-[9px] text-emerald-100 mt-0.5">绑定“李大夫”中医秘钥</p>
                          </div>
                        </div>

                        <p className="text-[10px] text-stone-400 font-semibold bg-stone-50 px-3 py-1 rounded-full border border-stone-200">
                          安全验证：微信官方原生服务提供端到端支持
                        </p>
                      </div>
                    )}

                    {authMode === 'oneclick' && (
                      <div className="space-y-4 py-4">
                        <div className="bg-stone-50 border border-stone-100 p-4 rounded-2xl text-center">
                          <p className="text-xs text-stone-600 leading-relaxed font-serif">
                            「德典智能中医」将申请获取以下权限：
                          </p>
                          <ul className="text-[11px] text-stone-400 space-y-1.5 mt-3 max-w-[200px] mx-auto text-left">
                            <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-[#1aad19] rounded-full"></span> 获得您的公开个人信息（昵称、头像）</li>
                            <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-[#1aad19] rounded-full"></span> 存储中医体质辨识报告至云档案</li>
                          </ul>
                        </div>

                        <div className="space-y-2.5">
                          <p className="text-[10.5px] font-bold text-stone-400 text-center uppercase tracking-widest leading-none">测试环境：选择预设微信角色体验</p>
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { name: '林深见鹿', color: 'bg-indigo-50' },
                              { name: '岐黄传人', color: 'bg-emerald-50' },
                              { name: '本草心语', color: 'bg-pink-50' }
                            ].map((preset, idx) => (
                              <button
                                key={idx}
                                onClick={() => triggerWeChatMockLogin(idx)}
                                className={`p-2.5 rounded-xl border border-stone-200 hover:border-[#1aad19] text-center transition ${preset.color}`}
                              >
                                <span className="font-bold text-[10.5px] block text-stone-700">{preset.name}</span>
                                <span className="text-[8px] text-[#1aad19] mt-0.5 block font-semibold">快速登录</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {authMode === 'custom' && (
                      <div className="space-y-3.5 py-2 select-none">
                        {/* Nickname input */}
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">微信昵称 (Nickname)</label>
                          <input
                            type="text"
                            placeholder="请输入您的昵称"
                            value={customNickname}
                            onChange={(e) => setCustomNickname(e.target.value)}
                            className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg py-2 px-3 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>

                        {/* Gender selection */}
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">性别 (Gender)</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => setCustomSex(1)}
                              className={`py-1.5 rounded-lg border text-xs font-semibold ${
                                customSex === 1 ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-stone-200 text-stone-600'
                              }`}
                            >
                              男
                            </button>
                            <button
                              onClick={() => setCustomSex(2)}
                              className={`py-1.5 rounded-lg border text-xs font-semibold ${
                                customSex === 2 ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-stone-200 text-stone-600'
                              }`}
                            >
                              女
                            </button>
                          </div>
                        </div>

                        {/* Avatar selection list */}
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">选择微信头像 (Avatar)</label>
                          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                            {DEFAULT_AVATARS.map((av, idx) => (
                              <button
                                key={idx}
                                onClick={() => setCustomAvatar(av.url)}
                                className={`flex-shrink-0 relative w-10 h-10 rounded-full border-2 ${
                                  customAvatar === av.url ? 'border-emerald-600 scale-95 shadow' : 'border-transparent opacity-80'
                                }`}
                              >
                                <img src={av.url} alt={av.label} className="w-full h-full rounded-full object-cover" />
                                {customAvatar === av.url && (
                                  <span className="absolute -bottom-0.5 -right-0.5 bg-emerald-600 text-white p-0.5 rounded-full border border-white">
                                    <Check size={6} strokeWidth={4} />
                                  </span>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Location inputs */}
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="block text-[9px] font-bold text-stone-400 uppercase">省份 (Province)</label>
                            <input
                              type="text"
                              value={customProvince}
                              onChange={(e) => setCustomProvince(e.target.value)}
                              className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg py-1.5 px-3 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="block text-[9px] font-bold text-stone-400 uppercase">城市 (City)</label>
                            <input
                              type="text"
                              value={customCity}
                              onChange={(e) => setCustomCity(e.target.value)}
                              className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg py-1.5 px-3 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>
                        </div>

                      </div>
                    )}

                    <div className="pt-4 border-t border-stone-100 flex gap-2">
                      <button
                        onClick={() => setIsWeChatModalOpen(false)}
                        className="flex-1 py-2.5 text-xs font-bold text-stone-600 hover:text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-xl transition"
                      >
                        取消
                      </button>
                      <button
                        onClick={handleWeChatLoginSubmit}
                        disabled={authMode === 'qr' || authMode === 'oneclick'}
                        className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition shadow text-white ${
                          (authMode === 'qr' || authMode === 'oneclick')
                            ? 'bg-stone-300 cursor-not-allowed opacity-50' 
                            : 'bg-emerald-600 hover:bg-emerald-700'
                        }`}
                      >
                        完成登录
                      </button>
                    </div>

                  </div>
                )}

              </div>
            )}

          </div>
        </div>
      )}

      {/* Model Selection and Key Setup Drawer/Modal - Secure Hidden Easter Egg */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-stone-900/65 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white max-w-md w-full rounded-2xl overflow-hidden shadow-2xl border border-stone-100 flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-5 border-b border-stone-100 flex items-center justify-between bg-tcm-900 text-white">
              <div className="flex items-center gap-2">
                <Cpu size={18} className="text-tcm-300 animate-pulse" />
                <h2 className="font-serif font-bold text-base">中医大模型配置中心</h2>
              </div>
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 text-stone-200 hover:text-white transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1 select-none">
              <div>
                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">
                  选择大模型引擎 (LLM Engine)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'GEMINI', name: 'Gemini', desc: '谷歌视觉旗舰' },
                    { id: 'DEEPSEEK', name: 'DeepSeek', desc: '深度临床辩证' },
                    { id: 'KIMI', name: 'Kimi', desc: '中文文理大师' }
                  ].map((prov) => (
                    <button
                      key={prov.id}
                      onClick={() => setActiveConfig(prev => ({ ...prev, provider: prov.id as any }))}
                      className={`p-2.5 rounded-xl border text-left transition relative flex flex-col justify-between ${
                        activeConfig.provider === prov.id
                          ? 'border-tcm-600 bg-tcm-100/40 text-tcm-950 ring-1 ring-tcm-500'
                          : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      <span className="font-bold text-xs block">{prov.name}</span>
                      <span className="text-[9px] text-stone-400 mt-0.5 block leading-tight">{prov.desc}</span>
                      {activeConfig.provider === prov.id && (
                        <CheckCircle size={14} className="absolute right-1.5 top-1.5 text-tcm-700 fill-tcm-50" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* API Keys Configuration */}
              <div className="space-y-3.5 pt-2 border-t border-stone-100">
                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest leading-none">
                  配置端侧 API Keys
                </label>
                <p className="text-[10.5px] text-stone-400 leading-normal">
                  您可以在此保存您自有的 Key（保存在本地浏览器中）。未配置时默认使用平台环境密钥：
                </p>

                {/* Gemini Form Group */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-stone-700 flex items-center gap-1">
                      Google Gemini Key
                    </span>
                    {(activeConfig.keys.GEMINI || process.env.GEMINI_API_KEY) ? (
                      <span className="text-[9px] text-green-600 font-semibold bg-green-50 px-1 py-0.5 rounded">
                        已就绪 / 默认
                      </span>
                    ) : (
                      <span className="text-[9px] text-amber-600 font-semibold bg-amber-50 px-1 py-0.5 rounded">
                        待配置
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="AI Studio API KEY"
                      value={activeConfig.keys.GEMINI}
                      onChange={(e) => setActiveConfig(prev => ({
                        ...prev,
                        keys: { ...prev.keys, GEMINI: e.target.value }
                      }))}
                      className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg py-2.5 pl-8 pr-4 focus:bg-white focus:outline-none focus:ring-1 focus:ring-tcm-500"
                    />
                    <KeyRound size={12} className="absolute left-2.5 top-3.5 text-stone-400" />
                  </div>
                </div>

                {/* DeepSeek Form Group */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-stone-700 flex items-center gap-1">
                      DeepSeek Key (R1 / V3)
                    </span>
                    {(activeConfig.keys.DEEPSEEK || process.env.DEEPSEEK_API_KEY) ? (
                      <span className="text-[9px] text-green-600 font-semibold bg-green-50 px-1 py-0.5 rounded">
                        已就绪 / 默认
                      </span>
                    ) : (
                      <span className="text-[9px] text-amber-600 font-semibold bg-amber-50 px-1 py-0.5 rounded">
                        待配置
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="DeepSeek sk-..."
                      value={activeConfig.keys.DEEPSEEK}
                      onChange={(e) => setActiveConfig(prev => ({
                        ...prev,
                        keys: { ...prev.keys, DEEPSEEK: e.target.value }
                      }))}
                      className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg py-2.5 pl-8 pr-4 focus:bg-white focus:outline-none focus:ring-1 focus:ring-tcm-500"
                    />
                    <KeyRound size={12} className="absolute left-2.5 top-3.5 text-stone-400" />
                  </div>
                </div>

                {/* Kimi Form Group */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-stone-700 flex items-center gap-1">
                      Kimi (Moonshot) Key
                    </span>
                    {(activeConfig.keys.KIMI || process.env.KIMI_API_KEY) ? (
                      <span className="text-[9px] text-green-600 font-semibold bg-green-50 px-1 py-0.5 rounded">
                        已就绪 / 默认
                      </span>
                    ) : (
                      <span className="text-[9px] text-amber-600 font-semibold bg-amber-50 px-1 py-0.5 rounded">
                        待配置
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="Kimi sk-..."
                      value={activeConfig.keys.KIMI}
                      onChange={(e) => setActiveConfig(prev => ({
                        ...prev,
                        keys: { ...prev.keys, KIMI: e.target.value }
                      }))}
                      className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg py-2.5 pl-8 pr-4 focus:bg-white focus:outline-none focus:ring-1 focus:ring-tcm-500"
                    />
                    <KeyRound size={12} className="absolute left-2.5 top-3.5 text-stone-400" />
                  </div>
                </div>
              </div>

              {/* Description of Hybrid Mode if applicable */}
              {activeConfig.provider !== 'GEMINI' && (
                <div className="bg-tcm-50 border border-tcm-200 p-3 rounded-lg flex gap-2 items-start">
                  <Sparkles size={14} className="text-tcm-700 flex-shrink-0 mt-0.5 animate-pulse" />
                  <div className="text-[10px] text-tcm-800 leading-normal">
                    <span className="font-bold">智能辨证重构：</span>您已切换到 <strong>{activeConfig.provider === 'DEEPSEEK' ? 'DeepSeek' : 'Kimi'}</strong> 模型！
                    舌象/面部图像特征定位依然由 <strong>Gemini</strong> 视觉旗舰扫描分析；得出基础结果后，<strong>{activeConfig.provider === 'DEEPSEEK' ? 'DeepSeek' : 'Kimi'}</strong> 会自动接手，对病理辩证、配伍中药药力及日常药膳食调方案进行二次升华重写，产出更高水准的中医养生报告。
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="p-3.5 bg-stone-50 border-t border-stone-100 flex gap-2.5">
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="flex-1 py-2.5 text-xs font-bold text-stone-600 hover:text-stone-800 bg-stone-200/50 hover:bg-stone-200 rounded-xl transition"
              >
                取消
              </button>
              <button
                onClick={handleSaveConfig}
                className="flex-1 py-2.5 text-xs font-bold bg-tcm-700 hover:bg-tcm-800 text-white rounded-xl transition shadow"
              >
                保存配置并应用
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
