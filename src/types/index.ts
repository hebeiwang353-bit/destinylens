/**
 * 用户类型定义
 */
export interface User {
  id: string;
  phone: string;
  nickname: string;
  avatar_url?: string;
  is_vip: boolean;
  vip_expire_date?: string;
  free_questions: number;
  created_at: string;
  updated_at: string;
}

/**
 * 八字数据类型
 */
export interface BaziData {
  year: { heaven: string; earth: string };
  month: { heaven: string; earth: string };
  day: { heaven: string; earth: string };
  time: { heaven: string; earth: string };
}

/**
 * 五行数据类型
 */
export interface WuxingData {
  jin: number;  // 金
  mu: number;   // 木
  shui: number; // 水
  huo: number;  // 火
  tu: number;   // 土
}

/**
 * 命盘数据类型
 */
export interface Mingpan {
  id: string;
  user_id: string;
  person_name: string;
  birth_date: string;
  birth_time: string;
  birth_province: string;
  birth_city: string;
  birth_county: string;
  gender: 'male' | 'female';
  bazi_data: BaziData;
  wuxing_data: WuxingData;
  shishen_data: string[];
  yong_shen?: string;
  xi_shen?: string;
  created_at: string;
}

/**
 * 分析报告类型
 */
export interface AnalysisReport {
  id: string;
  mingpan_id: string;
  analysis_type: string;
  content: string;
  gemini_response?: any;
  created_at: string;
}

/**
 * 提问历史类型
 */
export interface QuestionHistory {
  id: string;
  user_id: string;
  question: string;
  answer: string;
  gemini_response?: any;
  created_at: string;
}

/**
 * VIP订单类型
 */
export interface VipOrder {
  id: string;
  user_id: string;
  order_no: string;
  product_name: string;
  price: number;
  status: 'pending' | 'paid' | 'cancelled';
  paid_at?: string;
  created_at: string;
}

/**
 * 地理位置类型
 */
export interface Location {
  province: string;
  city: string;
  county: string;
}

/**
 * API响应类型
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * 导航参数类型
 */
export type RootStackParamList = {
  Splash: undefined;
  Home: undefined;
  Login: undefined;
  Register: undefined;
  Mingpan: { mingpanId?: string; mingpanData?: Mingpan };
  Analysis: { mingpanId?: string; mingpanData?: Mingpan };
  Chat: { mingpanData?: Mingpan };
  Profile: undefined;
  Vip: undefined;
  History: undefined;
};

/**
 * LifeCode 用户档案类型
 */
export interface LifeCodeUserProfile {
  name: string;
  gender: string;
  birth_year: number;
  birth_month: number;
  birth_day: number;
  birth_time: string;
  birth_place: string;
}

/**
 * LifeCode 命盘数据类型
 */
export interface LifeCodeChartData {
  bazi_structure?: any;
  astrology_placements?: any;
}

/**
 * LifeCode 输入参数类型
 */
export interface LifeCodeInput {
  user_profile: LifeCodeUserProfile;
  chart_data: LifeCodeChartData;
  user_goals?: string;
  language: string; // zh-CN 或 en-US
}

/**
 * LifeCode 分析响应类型（严格JSON结构）
 */
export interface LifeCodeAnalysisResponse {
  summary: string;
  keywords: string[];
  core_personality: {
    archetype_name: string;
    strengths: string[];
    blind_spots: string[];
    psychological_analysis: string;
  };
  life_aspects: {
    career_wealth: {
      rating?: string;
      advice: string;
    };
    love_relationships: {
      rating?: string;
      advice: string;
    };
    health_wellness: {
      advice: string;
    };
  };
  timeline_forecast: {
    current_year_energy: string;
    key_opportunities: string;
  };
  actionable_lifecode: string;
}
