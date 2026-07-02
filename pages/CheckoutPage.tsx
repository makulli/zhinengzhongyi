
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { HerbalFormula, Order, CartItem, Product } from '../types';
import { saveOrder } from '../services/storage';
import { ArrowLeft, CheckCircle, Truck, Soup, CreditCard, MapPin, ShoppingBag, X, QrCode, ChevronRight, Loader2 } from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Union type to handle both Prescription (HerbalFormula) and E-commerce (CartItem)
  const [items, setItems] = useState<(HerbalFormula | CartItem)[]>([]);
  const [orderType, setOrderType] = useState<'prescription' | 'ecommerce'>('prescription');
  
  // Services
  const [decoction, setDecoction] = useState(false);
  const [delivery, setDelivery] = useState(false);
  const [address, setAddress] = useState('');
  
  // Payment Logic
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'alipay' | null>(null);
  const [paid, setPaid] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [gatewayLoading, setGatewayLoading] = useState(false); // New state for simulation

  useEffect(() => {
    if (location.state?.prescription) {
      setItems(location.state.prescription);
      setOrderType('prescription');
    } else if (location.state?.cartItems) {
      setItems(location.state.cartItems);
      setOrderType('ecommerce');
      setDelivery(true); // Default to delivery for e-commerce
    }
  }, [location]);

  // Pricing Logic
  const getSubtotal = () => {
      if (orderType === 'prescription') return 200; // Mock base price for prescription
      return (items as CartItem[]).reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };
  
  const subtotal = getSubtotal();
  const decoctionPrice = orderType === 'prescription' ? 50 : 0;
  const deliveryPrice = 20;

  const total = subtotal + (decoction ? decoctionPrice : 0) + (delivery ? deliveryPrice : 0);

  const initiatePayment = () => {
    if (delivery && !address.trim()) {
        alert("请输入配送地址");
        return;
    }
    setShowPaymentModal(true);
  };

  const handlePayment = (method: 'wechat' | 'alipay') => {
    setPaymentMethod(method);
    setGatewayLoading(true); // Start full screen loading simulation
    
    // Simulate connection delay
    setTimeout(() => {
        setGatewayLoading(false);
        setProcessing(true); // Show processing within modal if needed or skip
        
        // Finalize order
        setTimeout(() => {
            const order: Order = {
                id: Date.now().toString(),
                items,
                type: orderType,
                services: { decoction, delivery },
                address: delivery ? address : undefined,
                totalPrice: total,
                status: 'paid',
                timestamp: Date.now(),
                paymentMethod: method
            };
            saveOrder(order);
            setProcessing(false);
            setShowPaymentModal(false);
            setPaid(true);
        }, 1500);
    }, 2000);
  };

  if (paid) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] animate-fade-in text-center px-6">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-6">
          <CheckCircle size={48} />
        </div>
        <h2 className="text-2xl font-serif font-bold text-tcm-900 mb-2">支付成功</h2>
        <p className="text-stone-600 mb-8">
            {orderType === 'prescription' 
                ? `您的处方已传送至药房。${decoction ? '正在安排代煎服务。' : ''} ${delivery ? '药品将配送至您家中。' : '请凭取药码到柜台取药。'}`
                : `您的订单已确认。我们将尽快安排发货至您预留的地址。`
            }
        </p>
        
        <div className="w-full max-w-sm bg-white p-4 rounded-xl shadow-sm border border-stone-200 mb-8 text-left">
            <div className="flex justify-between text-sm mb-2">
                <span className="text-stone-500">订单编号</span>
                <span className="font-mono font-bold text-stone-800">#{Date.now().toString().slice(-8)}</span>
            </div>
             <div className="flex justify-between text-sm mb-2">
                <span className="text-stone-500">支付方式</span>
                <span className="font-bold text-stone-800 flex items-center gap-1">
                    {paymentMethod === 'wechat' ? <span className="text-green-600">微信支付</span> : <span className="text-blue-600">支付宝</span>}
                </span>
            </div>
             <div className="flex justify-between text-sm">
                <span className="text-stone-500">支付金额</span>
                <span className="font-bold text-stone-800">¥{total.toFixed(2)}</span>
            </div>
        </div>

        <button 
          onClick={() => navigate('/')}
          className="px-8 py-3 bg-tcm-700 text-white rounded-full font-bold hover:bg-tcm-800 transition"
        >
          返回首页
        </button>
      </div>
    );
  }

  // Full Screen Payment Gateway Loading
  if (gatewayLoading) {
      return (
          <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center">
              <div className="w-20 h-20 bg-stone-50 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-stone-100">
                  {paymentMethod === 'wechat' ? (
                      <svg viewBox="0 0 24 24" fill="#09BB07" className="w-12 h-12"><path d="M20.9 14c-1 0-1.9.4-2.6.9-.6-1.7-2.1-2.9-3.9-2.9-1.2 0-2.3.6-3 1.5-.7-.9-1.8-1.5-3-1.5-2.2 0-4 1.8-4 4s1.8 4 4 4c.6 0 1.2-.2 1.7-.4.6 1.4 2 2.4 3.6 2.4 1.2 0 2.2-.6 2.9-1.5.7.9 1.8 1.5 3 1.5 2.2 0 4-1.8 4-4s-1.8-4-4-4z"/></svg>
                  ) : (
                      <QrCode size={40} className="text-[#1677FF]" />
                  )}
              </div>
              <div className="flex items-center gap-2 mb-2">
                 <Loader2 className="animate-spin text-stone-400" size={20} />
                 <h2 className="text-lg font-bold text-stone-800">正在调起{paymentMethod === 'wechat' ? '微信' : '支付宝'}支付...</h2>
              </div>
              <p className="text-stone-400 text-sm">请勿关闭页面</p>
          </div>
      )
  }

  return (
    <div className="pb-24 animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-stone-100">
            <ArrowLeft size={24} className="text-stone-600" />
        </button>
        <h1 className="text-2xl font-serif font-bold text-tcm-900">
            {orderType === 'prescription' ? '智慧药房收银台' : '订单结算'}
        </h1>
      </div>

      <div className="space-y-6">
        {/* Item List */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-tcm-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#b17f5a_10px,#b17f5a_20px)] opacity-20"></div>
            <h3 className="font-bold text-stone-800 mb-4 flex items-center gap-2">
                {orderType === 'prescription' ? <span className="text-tcm-600 text-lg">℞</span> : <ShoppingBag size={18} className="text-tcm-600"/>} 
                {orderType === 'prescription' ? '处方详情' : '商品清单'}
            </h3>
            
            <div className="space-y-4">
                {items.map((item, idx) => (
                    <div key={idx} className="pb-4 border-b border-dashed border-stone-200 last:border-0 last:pb-0 flex justify-between">
                        <div>
                            <div className="font-bold text-tcm-900">{item.name}</div>
                            {orderType === 'prescription' ? (
                                <p className="text-xs text-stone-500">{(item as HerbalFormula).ingredients.slice(0, 5).join('、')} 等</p>
                            ) : (
                                <p className="text-xs text-stone-500">数量: {(item as CartItem).quantity}</p>
                            )}
                        </div>
                        <div className="font-mono text-stone-600">
                            {orderType === 'prescription' ? `¥${(200/items.length).toFixed(2)}` : `¥${((item as CartItem).price * (item as CartItem).quantity).toFixed(2)}`}
                        </div>
                    </div>
                ))}
                <div className="flex justify-between items-center pt-2 text-sm font-bold text-stone-800">
                    <span>小计</span>
                    <span>¥{subtotal.toFixed(2)}</span>
                </div>
            </div>
        </div>

        {/* Services / Delivery */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-tcm-100">
            <h3 className="font-bold text-stone-800 mb-4">服务与配送</h3>
            
            {orderType === 'prescription' && (
                <label className="flex items-center justify-between p-3 rounded-xl border border-stone-200 mb-3 cursor-pointer hover:border-tcm-400 transition">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${decoction ? 'bg-tcm-100 text-tcm-700' : 'bg-stone-100 text-stone-400'}`}>
                            <Soup size={20} />
                        </div>
                        <div>
                            <div className="font-bold text-stone-800">中药代煎</div>
                            <div className="text-xs text-stone-500">专业设备，真空包装</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-tcm-700">+¥{decoctionPrice}</span>
                        <input type="checkbox" checked={decoction} onChange={(e) => setDecoction(e.target.checked)} className="w-5 h-5 accent-tcm-600" />
                    </div>
                </label>
            )}

            <label className="flex items-center justify-between p-3 rounded-xl border border-stone-200 cursor-pointer hover:border-tcm-400 transition">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${delivery ? 'bg-tcm-100 text-tcm-700' : 'bg-stone-100 text-stone-400'}`}>
                        <Truck size={20} />
                    </div>
                    <div>
                        <div className="font-bold text-stone-800">配送到家</div>
                        <div className="text-xs text-stone-500">顺丰速运，次日达</div>
                    </div>
                </div>
                 <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-tcm-700">+¥{deliveryPrice}</span>
                    <input type="checkbox" checked={delivery} onChange={(e) => setDelivery(e.target.checked)} className="w-5 h-5 accent-tcm-600" />
                </div>
            </label>

            {delivery && (
                <div className="mt-4 pt-4 border-t border-stone-100 animate-fade-in">
                    <div className="flex items-center gap-2 text-stone-700 mb-2">
                        <MapPin size={16} />
                        <span className="text-sm font-bold">配送地址</span>
                    </div>
                    <textarea 
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="请输入省市区及详细地址..."
                        className="w-full p-3 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-tcm-500"
                        rows={2}
                    />
                </div>
            )}
        </div>
      </div>

      {/* Footer Payment Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 p-4 shadow-lg z-40 safe-area-pb">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
            <div>
                <div className="text-xs text-stone-500">实付金额</div>
                <div className="text-2xl font-serif font-bold text-red-700">¥{total.toFixed(2)}</div>
            </div>
            <button 
                onClick={initiatePayment}
                disabled={items.length === 0}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-tcm-700 hover:bg-tcm-800 text-white rounded-full font-bold shadow-lg shadow-tcm-200 transition"
            >
                <CreditCard size={20} />
                确认订单
            </button>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setShowPaymentModal(false)}></div>
              <div className="bg-white w-full max-w-md rounded-t-3xl shadow-2xl relative z-50 animate-slide-up">
                  <div className="p-4 border-b border-stone-100 flex justify-between items-center">
                      <h3 className="font-bold text-lg text-stone-800">选择支付方式</h3>
                      <button onClick={() => setShowPaymentModal(false)}><X size={20} className="text-stone-400"/></button>
                  </div>
                  <div className="p-6 space-y-4">
                        <div className="text-center mb-6">
                            <p className="text-stone-500 text-sm">支付金额</p>
                            <p className="text-3xl font-bold text-stone-900 mt-1">¥{total.toFixed(2)}</p>
                        </div>

                        {processing ? (
                            <div className="py-8 flex flex-col items-center gap-4">
                                <div className="w-12 h-12 border-4 border-tcm-200 border-t-tcm-600 rounded-full animate-spin"></div>
                                <p className="text-stone-500 font-bold">正在安全支付...</p>
                            </div>
                        ) : (
                            <>
                                <button 
                                    onClick={() => handlePayment('wechat')}
                                    className="w-full flex items-center justify-between p-4 rounded-xl border border-stone-200 hover:bg-[#09BB07]/5 hover:border-[#09BB07] transition group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-[#09BB07] rounded-full flex items-center justify-center text-white">
                                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M20.9 14c-1 0-1.9.4-2.6.9-.6-1.7-2.1-2.9-3.9-2.9-1.2 0-2.3.6-3 1.5-.7-.9-1.8-1.5-3-1.5-2.2 0-4 1.8-4 4s1.8 4 4 4c.6 0 1.2-.2 1.7-.4.6 1.4 2 2.4 3.6 2.4 1.2 0 2.2-.6 2.9-1.5.7.9 1.8 1.5 3 1.5 2.2 0 4-1.8 4-4s-1.8-4-4-4z"/></svg> 
                                        </div>
                                        <span className="font-bold text-stone-800 group-hover:text-[#09BB07]">微信支付</span>
                                    </div>
                                    <ChevronRight size={20} className="text-stone-300 group-hover:text-[#09BB07]" />
                                </button>

                                <button 
                                    onClick={() => handlePayment('alipay')}
                                    className="w-full flex items-center justify-between p-4 rounded-xl border border-stone-200 hover:bg-[#1677FF]/5 hover:border-[#1677FF] transition group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-[#1677FF] rounded-full flex items-center justify-center text-white">
                                            <QrCode size={22} />
                                        </div>
                                        <span className="font-bold text-stone-800 group-hover:text-[#1677FF]">支付宝</span>
                                    </div>
                                    <ChevronRight size={20} className="text-stone-300 group-hover:text-[#1677FF]" />
                                </button>
                            </>
                        )}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
