/**
 * 应用配置常量
 */
export const APP_CONFIG = {
  APP_NAME: 'DestinyLens',
  APP_VERSION: '1.0.0',
  PRIMARY_COLOR: '#8B5CF6',
  SECONDARY_COLOR: '#10B981',
  BACKGROUND_COLOR: '#F3F4F6',
  TEXT_COLOR: '#1F2937',
} as const;

/**
 * 天干地支常量
 */
export const TIAN_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export const DI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

/**
 * 五行常量
 */
export const WU_XING = {
  JIN: '金',
  MU: '木',
  SHUI: '水',
  HUO: '火',
  TU: '土',
} as const;

/**
 * 五行颜色映射
 */
export const WU_XING_COLORS = {
  金: '#F3F4F6',
  木: '#10B981',
  水: '#3B82F6',
  火: '#EF4444',
  土: '#F59E0B',
} as const;

/**
 * 十神常量
 */
export const SHI_SHEN = [
  '比肩', '劫财', '食神', '伤官', '偏财', '正财', '七杀', '正官', '偏印', '正印'
] as const;

/**
 * API配置
 */
export const API_CONFIG = {
  TIMEOUT: 30000,
  RETRY_COUNT: 3,
  GEMINI_MODEL: 'gemini-pro',
} as const;

/**
 * 用户配置
 */
export const USER_CONFIG = {
  FREE_QUESTIONS: 3,
  VIP_PRICE: 88,
  VIP_DURATION_DAYS: 365,
} as const;

/**
 * 错误消息
 */
export const ERROR_MESSAGES = {
  NETWORK_ERROR: '网络连接失败，请检查网络设置',
  SERVER_ERROR: '服务器错误，请稍后再试',
  INVALID_INPUT: '输入信息不完整，请检查',
  UNAUTHORIZED: '请先登录',
  INSUFFICIENT_QUESTIONS: '提问次数已用完，请购买VIP',
  BAZI_CALC_ERROR: '八字计算失败，请检查出生信息',
  GEMINI_API_ERROR: 'AI分析服务暂时不可用',
} as const;
