
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, User, Clock, Plus, Minus, X, ChevronRight, Share2, Heart, AlertCircle, ArrowLeft } from 'lucide-react';
import { Product, CartItem } from '../types';

// --- Mock Data for Brands and Products ---

const getGenImage = (prompt: string, seed: number) => {
    const base = "product photography, studio lighting, high resolution, minimalist chinese style";
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt + ", " + base)}?width=400&height=500&nologo=true&seed=${seed}`;
};

const BRANDS = [
    {
        id: 'huahua',
        name: '花花曹曹',
        logoUrl: getGenImage("red logo with chinese text Hua Hua Cao Cao, minimalist graphic design, red background", 901),
        description: '以花入茶，草本养生。主打年轻化轻养生花草茶。'
    },
    {
        id: 'shizai',
        name: '实在实膏',
        logoUrl: getGenImage("traditional chinese seal style logo Shi Zai Shi Gao, white background, gold text", 902),
        description: '古法熬制，地道药材。专注传统滋补膏方与珍稀茶饮。'
    },
    {
        id: 'dewu',
        name: '德物之至',
        logoUrl: getGenImage("kraft paper style logo with calligraphy, natural organic feel", 903),
        description: '顺应天时，德物滋养。甄选时令地道药材与礼盒。'
    }
];

const PRODUCTS: Product[] = [
    {
        id: 'p_hua_1',
        name: '花花曹曹 19g便便装',
        description: '轻盈体态，每日一包，润肠通便。',
        longDescription: '专为久坐人群设计。精选决明子、荷叶、冬瓜皮等草本植物，科学配比。每包19g独立小包装，方便携带。清新口感，无负担。',
        price: 9.90,
        originalPrice: 19.90,
        tags: ['新品', '便携'],
        category: 'tea',
        efficacy: '祛湿',
        brandId: 'huahua',
        imgUrl: getGenImage("green tea packet standing vertical, text 19g, flower illustration, minimalist green packaging", 101)
    },
    {
        id: 'p_shizai_1',
        name: '实在实膏 黑金装',
        description: '经典传承，黑金滋补，深度调理。',
        longDescription: '源自宫廷秘方，九蒸九晒。选用黑芝麻、黑枸杞、黑桑葚等黑色食材，以蜂蜜调和。口感细腻，不仅滋补肾气，更能乌发养颜。',
        price: 68.00,
        originalPrice: 128.00,
        tags: ['黑金系列', '热销'],
        category: 'supplement',
        efficacy: '温补',
        brandId: 'shizai',
        imgUrl: getGenImage("black packet with gold calligraphy text, luxury chinese herbal paste packaging", 102)
    },
    {
        id: 'p_shizai_2',
        name: '日晒醇化 实在实膏',
        description: '手工熬制，日晒夜露，更加醇厚。',
        longDescription: '遵循古法，在瓦罐中长时间熬制，并经过日晒夜露的自然醇化过程。膏体如镜，滴水成珠。封缸五年，滋补力更强。',
        price: 88.00,
        originalPrice: 158.00,
        tags: ['封缸五年', '手工'],
        category: 'supplement',
        efficacy: '温补',
        brandId: 'shizai',
        imgUrl: getGenImage("vintage kraft paper jar with chinese calligraphy label, brown glass bottle, rustic style", 103)
    },
    {
        id: 'p_shizai_3',
        name: '紧压寿眉·白茶晶品',
        description: 'SHINE WHITE，高山白茶，紧压工艺。',
        longDescription: '选用高山老树白茶寿眉，采用传统紧压工艺制成。外形方正，色泽深褐。汤色橙黄明亮，滋味醇厚甘甜。金色礼盒包装，送礼佳品。',
        price: 128.00,
        originalPrice: 299.00,
        tags: ['礼盒', '收藏'],
        category: 'tea',
        efficacy: '降火',
        brandId: 'shizai',
        imgUrl: getGenImage("gold rectangular box packaging vertical, blue chinese text, premium tea gift box", 104)
    },
    {
        id: 'p_dewu_1',
        name: '道地药材 礼袋',
        description: '德物之至，甄选产地，馈赠亲友。',
        longDescription: '严选道地药材，原产地直采。内含人参、鹿茸、西洋参等名贵滋补品。牛皮纸手提袋设计，简约环保，尽显东方韵味。',
        price: 199.00,
        originalPrice: 368.00,
        tags: ['礼品', '道地'],
        category: 'ingredient',
        efficacy: '温补',
        brandId: 'dewu',
        imgUrl: getGenImage("kraft paper shopping bag with chinese calligraphy logo, rustic simple design", 105)
    },
     {
        id: 'p_shizai_4',
        name: '实在实膏 经典瓶装',
        description: '日常滋养，一勺好气色。',
        longDescription: '家庭装大容量。适合全家共享。早晚一勺，温水冲服。改善气血，提升免疫力。',
        price: 45.00,
        originalPrice: 88.00,
        tags: ['家庭装'],
        category: 'supplement',
        efficacy: '温补',
        brandId: 'shizai',
        imgUrl: getGenImage("dark glass jar with black lid, honey paste texture inside, product shot", 106)
    },
    {
        id: 'p_hua_2',
        name: '赤小豆薏米茶',
        description: '祛湿消肿，轻盈体态，每日一杯。',
        longDescription: '采用低温烘焙赤小豆和熟薏米，寒性更低。添加芡实、茯苓。口感香醇，无豆腥味。',
        price: 13.00,
        originalPrice: 26.00,
        tags: ['满减'],
        category: 'tea',
        efficacy: '祛湿',
        brandId: 'huahua',
        imgUrl: getGenImage("red bean and barley tea ingredients dry scattered", 107)
    },
    {
        id: 'p_dewu_2',
        name: '酸枣仁百合',
        description: '安神助眠，缓解焦虑，一夜好梦。',
        longDescription: '汇聚酸枣仁、百合、莲子、茯苓等宁心安神食材。酸枣仁经过炒制，有效成分易析出。',
        price: 28.00,
        originalPrice: 36.00,
        tags: ['推荐'],
        category: 'ingredient',
        efficacy: '安神',
        brandId: 'dewu',
        imgUrl: getGenImage("dried lily bulbs and ziziphus seeds in wooden bowl", 108)
    }
];

const FLASH_SALE_PRODUCTS = PRODUCTS.filter(p => p.tags.includes('新品') || p.tags.includes('热销')).slice(0, 3);
const SEASONAL_PRODUCTS = PRODUCTS.filter(p => p.efficacy === '温补').slice(0, 3);
const CATEGORIES = ['全部', '降火', '祛湿', '温补', '安神'];

export const WellnessPage: React.FC = () => {
    const navigate = useNavigate();
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('全部');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
    
    // Countdown Timer Logic
    const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 21, seconds: 59 });

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                let { hours, minutes, seconds } = prev;
                if (seconds > 0) seconds--;
                else {
                    seconds = 59;
                    if (minutes > 0) minutes--;
                    else {
                        minutes = 59;
                        if (hours > 0) hours--;
                    }
                }
                return { hours, minutes, seconds };
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const addToCart = (product: Product, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const removeFromCart = (productId: string) => {
        setCart(prev => prev.filter(item => item.id !== productId));
    };

    const updateQuantity = (productId: string, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === productId) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: newQty } : item;
            }
            return item;
        }));
    };

    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const handleCheckout = () => {
        navigate('/checkout', { state: { cartItems: cart } });
    };

    const handleBuyNow = (product: Product) => {
        navigate('/checkout', { state: { cartItems: [{ ...product, quantity: 1 }] } });
    };

    const formatTime = (val: number) => val.toString().padStart(2, '0');

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        e.currentTarget.src = "https://images.unsplash.com/photo-1546833999-b9f5816029bd?q=80&w=400&auto=format&fit=crop";
    };

    // Filter Logic
    let displayProducts = PRODUCTS;
    if (selectedBrand) {
        displayProducts = displayProducts.filter(p => p.brandId === selectedBrand);
    } else if (selectedCategory !== '全部') {
        displayProducts = displayProducts.filter(p => p.efficacy === selectedCategory);
    }

    const currentBrandInfo = BRANDS.find(b => b.id === selectedBrand);

    return (
        <div className="bg-[#fcfaf8] min-h-screen pb-24 font-sans text-stone-800 animate-fade-in relative">
            
            {/* Top Navigation Bar */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 py-3 flex items-center justify-between shadow-sm border-b border-[#f0eadd]">
                <div className="flex items-center gap-3">
                    {selectedBrand ? (
                        <button onClick={() => setSelectedBrand(null)} className="p-1 -ml-2 rounded-full hover:bg-stone-100">
                            <ArrowLeft size={20} className="text-stone-600"/>
                        </button>
                    ) : null}
                    <div className="font-serif font-bold text-xl text-[#946648]">好生之德</div>
                </div>
                <div className="flex gap-4 items-center">
                    <button className="text-stone-400 hover:text-stone-600"><Search size={22} /></button>
                    <div className="relative cursor-pointer" onClick={() => setIsCartOpen(true)}>
                        <ShoppingCart size={22} className="text-stone-600" />
                        {cartCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                                {cartCount}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="p-4 space-y-6">
                
                {selectedBrand ? (
                    /* Brand Specific Header */
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#ede2d6] text-center animate-fade-in">
                        <div className="w-20 h-20 mx-auto rounded-full overflow-hidden shadow-md mb-4 border-2 border-white">
                            <img src={currentBrandInfo?.logoUrl} alt={currentBrandInfo?.name} className="w-full h-full object-cover" />
                        </div>
                        <h2 className="text-2xl font-serif font-bold text-[#2c1810] mb-2">{currentBrandInfo?.name}</h2>
                        <p className="text-sm text-stone-500 max-w-xs mx-auto">{currentBrandInfo?.description}</p>
                    </div>
                ) : (
                    <>
                        {/* Categories Sub Nav */}
                        <div className="flex gap-2 overflow-x-auto no-scrollbar">
                            {CATEGORIES.map(cat => (
                                <button 
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium transition ${
                                        selectedCategory === cat 
                                        ? 'bg-[#946648] text-white shadow-md' 
                                        : 'bg-white border border-[#ede2d6] text-stone-500 hover:bg-[#f6f1ec]'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        {/* Hero Section */}
                        <div className="relative h-48 rounded-2xl overflow-hidden shadow-lg bg-[#2c1810]">
                            <img 
                                src="https://images.unsplash.com/photo-1563822249548-9a72b6353cd1?q=80&w=800&auto=format&fit=crop" 
                                alt="Hero" 
                                className="absolute inset-0 w-full h-full object-cover opacity-60"
                                onError={handleImageError}
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-[#2c1810] to-transparent"></div>
                            <div className="absolute inset-0 flex flex-col justify-center px-6">
                                <h2 className="text-[#d4af37] font-serif text-3xl font-bold mb-2">好生之德</h2>
                                <h3 className="text-[#ede2d6] font-serif text-lg tracking-widest border-l-2 border-[#d4af37] pl-3">
                                    东方滋补，自然养生
                                </h3>
                                <p className="text-white/60 text-xs mt-2 max-w-[200px]">源自古法，现代工艺，为您呈献纯正中式养生方案。</p>
                            </div>
                        </div>

                        {/* Split Section: Flash Sale & Seasonal */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {/* Flash Sale */}
                            <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#ede2d6] flex flex-col justify-between h-44 relative overflow-hidden group">
                                <div className="z-10 relative">
                                    <div className="flex items-center gap-2 mb-2">
                                        <h3 className="text-lg font-serif font-bold text-red-800">限时折扣</h3>
                                        <div className="bg-red-50 text-red-600 text-[10px] px-1.5 py-0.5 rounded font-bold">SALE</div>
                                    </div>
                                    <p className="text-xs text-stone-400 mb-3">每日精选 此时最惠</p>
                                    <div className="flex gap-1 font-mono text-xs font-bold text-white">
                                        <span className="bg-stone-800 px-1.5 py-1 rounded">{formatTime(timeLeft.hours)}</span>
                                        <span className="text-stone-800 py-1">:</span>
                                        <span className="bg-stone-800 px-1.5 py-1 rounded">{formatTime(timeLeft.minutes)}</span>
                                        <span className="text-stone-800 py-1">:</span>
                                        <span className="bg-red-700 px-1.5 py-1 rounded">{formatTime(timeLeft.seconds)}</span>
                                    </div>
                                </div>
                                <div className="absolute right-0 bottom-0 top-0 w-1/2 flex items-center justify-center p-2">
                                     <div className="relative w-full h-32">
                                        <img src={FLASH_SALE_PRODUCTS[0]?.imgUrl} className="w-full h-full object-contain drop-shadow-lg transform group-hover:scale-110 transition duration-500" alt="Flash Sale"/>
                                        <div className="absolute bottom-0 right-0 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-tl-lg rounded-br-lg">
                                            ¥{FLASH_SALE_PRODUCTS[0]?.price}
                                        </div>
                                     </div>
                                </div>
                            </div>

                            {/* Seasonal Selection */}
                             <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#ede2d6] flex flex-col justify-between h-44 relative overflow-hidden group">
                                <div className="z-10 relative">
                                    <div className="flex items-center gap-2 mb-2">
                                        <h3 className="text-lg font-serif font-bold text-[#946648]">时令严选</h3>
                                        <div className="bg-[#ede2d6] text-[#946648] text-[10px] px-1.5 py-0.5 rounded font-bold">SEASON</div>
                                    </div>
                                    <p className="text-xs text-stone-400 mb-3">顺时而食 补在当季</p>
                                    <button className="text-[10px] bg-[#946648] text-white px-3 py-1.5 rounded-full mt-2">
                                        立即查看
                                    </button>
                                </div>
                                <div className="absolute right-0 bottom-0 top-0 w-1/2 flex items-center justify-center p-2">
                                     <div className="relative w-full h-32">
                                        <img src={SEASONAL_PRODUCTS[0]?.imgUrl} className="w-full h-full object-contain drop-shadow-lg transform group-hover:scale-110 transition duration-500" alt="Seasonal"/>
                                     </div>
                                </div>
                            </div>
                        </div>

                        {/* Brand Zones */}
                        <div>
                             <h3 className="text-lg font-serif font-bold text-[#2c1810] mb-3 px-1">品牌专区</h3>
                             <div className="grid grid-cols-3 gap-3">
                                {BRANDS.map(brand => (
                                    <div 
                                        key={brand.id} 
                                        onClick={() => setSelectedBrand(brand.id)}
                                        className="bg-white rounded-xl p-3 shadow-sm border border-[#ede2d6] flex flex-col items-center gap-2 cursor-pointer hover:shadow-md transition"
                                    >
                                        <div className="w-12 h-12 rounded-full overflow-hidden border border-stone-100 bg-stone-50">
                                            <img src={brand.logoUrl} alt={brand.name} className="w-full h-full object-cover"/>
                                        </div>
                                        <span className="text-xs font-bold text-stone-700">{brand.name}</span>
                                    </div>
                                ))}
                             </div>
                        </div>

                        <div className="w-full h-px bg-[#ede2d6] my-2"></div>
                    </>
                )}

                {/* Product List (Masonry) */}
                <div className="columns-2 gap-3 space-y-3">
                    {displayProducts.map(product => (
                        <div 
                            key={product.id} 
                            onClick={() => setSelectedProduct(product)}
                            className="break-inside-avoid bg-white rounded-xl overflow-hidden shadow-sm border border-[#ede2d6] group cursor-pointer hover:shadow-md transition"
                        >
                            <div className="relative bg-[#fcfaf8]">
                                <img 
                                    src={product.imgUrl} 
                                    alt={product.name} 
                                    className="w-full h-auto object-cover"
                                    onError={handleImageError} 
                                />
                                {product.tags.includes('热销') && (
                                    <span className="absolute top-2 left-2 bg-[#b17f5a] text-white text-[10px] px-1.5 py-0.5 rounded shadow">热销</span>
                                )}
                                {product.efficacy && (
                                    <span className="absolute bottom-2 right-2 bg-black/40 backdrop-blur text-white text-[10px] px-1.5 py-0.5 rounded">
                                        {product.efficacy}
                                    </span>
                                )}
                            </div>
                            <div className="p-3">
                                <h4 className="font-bold text-sm text-[#2c1810] line-clamp-2 mb-1 leading-tight">{product.name}</h4>
                                <div className="flex items-center justify-between mt-2">
                                    <div className="flex flex-col">
                                        <span className="text-red-700 font-bold text-sm">¥{product.price.toFixed(2)}</span>
                                        <span className="text-[10px] text-stone-400 line-through">¥{product.originalPrice.toFixed(2)}</span>
                                    </div>
                                    <button 
                                        onClick={(e) => addToCart(product, e)}
                                        className="w-7 h-7 rounded-full bg-[#f6f1ec] flex items-center justify-center text-[#946648] hover:bg-[#946648] hover:text-white transition active:scale-95"
                                    >
                                        <ShoppingCart size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {/* Empty State */}
                    {displayProducts.length === 0 && (
                        <div className="col-span-2 py-10 text-center text-stone-400">
                            <p>暂无相关商品</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Product Detail Modal */}
            {selectedProduct && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
                    <div 
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto transition-opacity" 
                        onClick={() => setSelectedProduct(null)}
                    ></div>
                    <div className="bg-white w-full max-w-md h-[85vh] sm:h-auto sm:max-h-[85vh] sm:rounded-2xl rounded-t-3xl shadow-2xl relative z-10 pointer-events-auto flex flex-col overflow-hidden animate-slide-up">
                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto no-scrollbar relative">
                             {/* Close Button */}
                            <button 
                                onClick={() => setSelectedProduct(null)}
                                className="absolute top-4 right-4 z-20 w-8 h-8 bg-black/20 text-white rounded-full flex items-center justify-center backdrop-blur hover:bg-black/40 transition"
                            >
                                <X size={20} />
                            </button>
                            
                            {/* Product Image */}
                            <div className="relative w-full h-80 bg-[#fcfaf8]">
                                <img 
                                    src={selectedProduct.imgUrl} 
                                    alt={selectedProduct.name} 
                                    className="w-full h-full object-cover"
                                    onError={handleImageError}
                                />
                            </div>

                            <div className="p-6">
                                <div className="flex items-start justify-between mb-2">
                                    <h2 className="text-xl font-serif font-bold text-[#2c1810] leading-snug">{selectedProduct.name}</h2>
                                    <div className="flex flex-col items-end">
                                        <span className="text-2xl font-bold text-red-700">¥{selectedProduct.price.toFixed(2)}</span>
                                        <span className="text-sm text-stone-400 line-through">¥{selectedProduct.originalPrice.toFixed(2)}</span>
                                    </div>
                                </div>
                                
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {selectedProduct.tags.map(tag => (
                                        <span key={tag} className="text-[10px] bg-red-50 text-red-600 px-2 py-1 rounded-full border border-red-100">
                                            {tag}
                                        </span>
                                    ))}
                                    {selectedProduct.brandId && (
                                        <span className="text-[10px] bg-[#946648]/10 text-[#946648] px-2 py-1 rounded-full border border-[#946648]/20">
                                            {BRANDS.find(b => b.id === selectedProduct.brandId)?.name}
                                        </span>
                                    )}
                                </div>

                                <div className="prose prose-sm text-stone-600 mb-6">
                                    <h3 className="text-sm font-bold text-stone-900 mb-2">商品简介</h3>
                                    <p className="leading-relaxed text-sm">
                                        {selectedProduct.longDescription || selectedProduct.description}
                                    </p>
                                </div>

                                <div className="bg-[#fcfaf8] border border-[#ede2d6] rounded-xl p-4 mb-6">
                                    <div className="flex items-center gap-2 mb-2 text-[#946648] font-bold text-sm">
                                        <AlertCircle size={14} />
                                        好生之德 · 严选承诺
                                    </div>
                                    <p className="text-xs text-stone-500 leading-relaxed">
                                        100% 正品保证，地道药材，古法炮制。支持7天无理由退换货（食品类除外）。
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Bottom Actions */}
                        <div className="bg-white border-t border-stone-100 p-4 pb-safe flex gap-3 shadow-lg z-20">
                            <button className="flex flex-col items-center justify-center text-stone-400 gap-1 min-w-[3rem]">
                                <Share2 size={18} />
                                <span className="text-[10px]">分享</span>
                            </button>
                            <button className="flex flex-col items-center justify-center text-stone-400 gap-1 min-w-[3rem]">
                                <Heart size={18} />
                                <span className="text-[10px]">收藏</span>
                            </button>
                            <button 
                                onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}
                                className="flex-1 bg-[#2c1810] text-white rounded-full font-bold text-sm py-3"
                            >
                                加入购物车
                            </button>
                            <button 
                                onClick={() => handleBuyNow(selectedProduct)}
                                className="flex-1 bg-[#946648] text-white rounded-full font-bold text-sm py-3 shadow-lg shadow-[#946648]/30"
                            >
                                立即购买
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Cart Modal */}
            {isCartOpen && (
                <div className="fixed inset-0 z-50 flex items-end justify-center">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setIsCartOpen(false)}></div>
                    <div className="bg-white w-full max-w-md rounded-t-3xl shadow-2xl relative z-10 animate-slide-up max-h-[80vh] flex flex-col">
                        <div className="p-4 border-b border-stone-100 flex justify-between items-center">
                            <h3 className="font-bold text-lg text-stone-800 flex items-center gap-2">
                                <ShoppingCart size={20} className="text-[#946648]"/>
                                购物车 ({cartCount})
                            </h3>
                            <button onClick={() => setIsCartOpen(false)} className="p-1 hover:bg-stone-100 rounded-full">
                                <X size={20} className="text-stone-400"/>
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {cart.length === 0 ? (
                                <div className="text-center py-10 text-stone-400">
                                    <ShoppingCart size={48} className="mx-auto mb-2 opacity-20"/>
                                    <p>购物车还是空的</p>
                                </div>
                            ) : (
                                cart.map(item => (
                                    <div key={item.id} className="flex gap-3 bg-[#fcfaf8] p-2 rounded-xl">
                                        <img src={item.imgUrl} className="w-16 h-16 rounded-lg object-cover bg-white" alt={item.name} onError={handleImageError}/>
                                        <div className="flex-1 flex flex-col justify-between">
                                            <div className="flex justify-between items-start">
                                                <h4 className="font-bold text-sm text-stone-800 line-clamp-1">{item.name}</h4>
                                                <button onClick={() => removeFromCart(item.id)} className="text-stone-400"><X size={14}/></button>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-red-700 font-bold text-sm">¥{(item.price * item.quantity).toFixed(2)}</span>
                                                <div className="flex items-center gap-2 bg-white rounded-full border border-stone-200 px-2 py-0.5 shadow-sm">
                                                    <button onClick={() => updateQuantity(item.id, -1)} className="text-stone-500 hover:text-stone-800"><Minus size={12}/></button>
                                                    <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.id, 1)} className="text-stone-500 hover:text-stone-800"><Plus size={12}/></button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-4 border-t border-stone-100 bg-white pb-safe">
                             <div className="flex justify-between items-center mb-4">
                                <span className="text-stone-500 text-sm">合计</span>
                                <span className="text-xl font-bold text-red-700">¥{cartTotal.toFixed(2)}</span>
                            </div>
                            <button 
                                onClick={handleCheckout}
                                disabled={cart.length === 0}
                                className="w-full py-3 bg-[#946648] hover:bg-[#7a543e] text-white rounded-full font-bold shadow-lg shadow-[#dfcbb5] disabled:opacity-50 disabled:shadow-none transition"
                            >
                                立即结算
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
