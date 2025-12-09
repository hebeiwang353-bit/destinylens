/**
 * 表单验证工具函数
 * 提供手机号、密码等常用验证功能
 */

/**
 * 验证手机号格式
 * @param phone - 手机号字符串
 * @returns 是否有效
 */
export function validatePhone(phone: string): boolean {
  // 中国大陆手机号验证规则
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
}

/**
 * 验证密码格式
 * @param password - 密码字符串
 * @returns 是否有效
 */
export function validatePassword(password: string): boolean {
  // 密码至少6位字符
  return password.length >= 6;
}

/**
 * 验证邮箱格式
 * @param email - 邮箱字符串
 * @returns 是否有效
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * 验证中文姓名
 * @param name - 姓名字符串
 * @returns 是否有效
 */
export function validateChineseName(name: string): boolean {
  // 中文姓名验证，2-10个汉字
  const nameRegex = /^[\u4e00-\u9fa5]{2,10}$/;
  return nameRegex.test(name);
}

/**
 * 验证出生日期
 * @param date - 日期字符串 (YYYY-MM-DD)
 * @returns 是否有效
 */
export function validateBirthDate(date: string): boolean {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(date)) {
    return false;
  }

  const dateObj = new Date(date);
  const now = new Date();
  
  // 日期不能是未来的
  if (dateObj > now) {
    return false;
  }

  // 日期不能太久远（比如不超过150年）
  const minDate = new Date(now.getFullYear() - 150, now.getMonth(), now.getDate());
  if (dateObj < minDate) {
    return false;
  }

  return true;
}

/**
 * 验证出生时间
 * @param time - 时间字符串 (HH:MM)
 * @returns 是否有效
 */
export function validateBirthTime(time: string): boolean {
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
}

/**
 * 验证地理位置
 * @param location - 地理位置对象
 * @returns 是否有效
 */
export function validateLocation(location: {
  province: string;
  city: string;
  district?: string;
}): boolean {
  if (!location.province || !location.city) {
    return false;
  }

  // 验证省份和城市名称（中文）
  const locationRegex = /^[\u4e00-\u9fa5]{2,10}$/;
  
  if (!locationRegex.test(location.province) || !locationRegex.test(location.city)) {
    return false;
  }

  // 如果有区县，也需要验证
  if (location.district && !locationRegex.test(location.district)) {
    return false;
  }

  return true;
}

/**
 * 验证性别
 * @param gender - 性别字符串
 * @returns 是否有效
 */
export function validateGender(gender: string): boolean {
  return gender === 'male' || gender === 'female';
}

/**
 * 验证VIP等级
 * @param vipLevel - VIP等级
 * @returns 是否有效
 */
export function validateVipLevel(vipLevel: number): boolean {
  return vipLevel >= 0 && vipLevel <= 3;
}

/**
 * 格式化手机号
 * @param phone - 手机号字符串
 * @returns 格式化的手机号
 */
export function formatPhone(phone: string): string {
  // 移除所有非数字字符
  const cleaned = phone.replace(/\D/g, '');
  
  // 格式化为中国手机号格式：138 1234 5678
  if (cleaned.length === 11) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 7)} ${cleaned.slice(7)}`;
  }
  
  return cleaned;
}

/**
 * 隐藏手机号中间四位
 * @param phone - 手机号字符串
 * @returns 隐藏后的手机号
 */
export function maskPhone(phone: string): string {
  if (phone.length !== 11) {
    return phone;
  }
  
  return `${phone.slice(0, 3)}****${phone.slice(7)}`;
}

/**
 * 验证支付金额
 * @param amount - 金额数字
 * @returns 是否有效
 */
export function validatePaymentAmount(amount: number): boolean {
  return amount > 0 && amount <= 999999.99;
}

/**
 * 验证支付密码
 * @param password - 支付密码字符串
 * @returns 是否有效
 */
export function validatePaymentPassword(password: string): boolean {
  // 支付密码通常是6位数字
  const paymentPasswordRegex = /^\d{6}$/;
  return paymentPasswordRegex.test(password);
}