
export enum DiagnosisType {
  TONGUE = 'TONGUE',
  PALM = 'PALM',
  FACE = 'FACE',
  EYE = 'EYE'
}

export interface HerbalFormula {
  name: string;
  pinyin: string;
  ingredients: string[];
  benefits: string;
  usage: string;
}

export interface LifestyleAdvice {
  category: string;
  tip: string;
}

export interface DiagnosisResult {
  diagnosis_title: string;
  constitution: string; // e.g., Damp-Heat, Qi Deficiency
  analysis_details: string; // Detailed visual analysis
  herbal_recommendations: HerbalFormula[];
  lifestyle_advice: LifestyleAdvice[];
  dietary_recommendations: string[];
  warning?: string; // Disclaimer
}

export interface SavedRecord {
  id: string;
  timestamp: number;
  type: DiagnosisType;
  result: DiagnosisResult;
  imageUrl?: string; // Base64 thumbnail
}

// E-commerce Types
export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  imgUrl: string;
  tags: string[];
  description: string;
  longDescription?: string; // Detailed description for the modal
  category: 'tea' | 'supplement' | 'ingredient';
  efficacy?: string; // For filtering: 降火, 祛湿, 温补, 安神
  brandId?: string; // 'huahua', 'shizai', 'dewu'
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  // Can be prescription items or e-commerce products
  items: (HerbalFormula | CartItem)[]; 
  type: 'prescription' | 'ecommerce';
  services?: {
    decoction: boolean; // 代煎
    delivery: boolean; // 配送
  };
  address?: string;
  totalPrice: number;
  status: 'pending' | 'paid';
  timestamp: number;
  paymentMethod?: 'wechat' | 'alipay';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  doctor?: DoctorProfile; // Optional: context of which doctor replied
}

export interface DoctorProfile {
  id: string;
  name: string;
  title: string;
  tags: string[];
  avatarUrl: string;
  avatarColor: string; // Tailwind bg class for color block
  specialty: string;
}

// Keep Acupoint for the "Health Tools" tab if we keep it, or legacy
export interface AcupointGuide {
  id: string;
  symptom: string;
  pointName: string;
  location: string;
  technique: string;
  imageUrl: string; 
  audioText: string;
}

export interface WeChatUser {
  openid: string;
  nickname: string;
  sex: number;
  province: string;
  city: string;
  country: string;
  headimgurl: string;
  unionid?: string;
}

