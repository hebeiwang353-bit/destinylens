import { BaziData, WuxingData } from '@/types';
import { TIAN_GAN, DI_ZHI, WU_XING } from '@/constants';

/**
 * 八字计算工具类
 * 基于传统命理学算法实现八字排盘
 */
export class BaziCalculator {
  /**
   * 计算八字
   * @param birthDate 出生日期 (YYYY-MM-DD)
   * @param birthTime 出生时间 (HH:mm)
   * @param gender 性别
   * @returns 八字数据
   */
  static calculateBazi(birthDate: string, birthTime: string, _gender: 'male' | 'female'): BaziData {
    const date = new Date(`${birthDate}T${birthTime}`);
    
    // 计算年柱
    const yearPillar = this.calculateYearPillar(date);
    
    // 计算月柱
    const monthPillar = this.calculateMonthPillar(date, yearPillar.heaven);
    
    // 计算日柱
    const dayPillar = this.calculateDayPillar(date);
    
    // 计算时柱
    const timePillar = this.calculateTimePillar(date, dayPillar.heaven);

    return {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      time: timePillar,
    };
  }

  /**
   * 计算五行分布
   * @param baziData 八字数据
   * @returns 五行数据
   */
  static calculateWuxing(baziData: BaziData): WuxingData {
    const wuxingCount = {
      jin: 0,
      mu: 0,
      shui: 0,
      huo: 0,
      tu: 0,
    };

    // 天干五行
    const tianGanWuxing = {
      '甲': WU_XING.MU, '乙': WU_XING.MU,
      '丙': WU_XING.HUO, '丁': WU_XING.HUO,
      '戊': WU_XING.TU, '己': WU_XING.TU,
      '庚': WU_XING.JIN, '辛': WU_XING.JIN,
      '壬': WU_XING.SHUI, '癸': WU_XING.SHUI,
    };

    // 地支五行
    const diZhiWuxing = {
      '子': WU_XING.SHUI, '丑': WU_XING.TU, '寅': WU_XING.MU,
      '卯': WU_XING.MU, '辰': WU_XING.TU, '巳': WU_XING.HUO,
      '午': WU_XING.HUO, '未': WU_XING.TU, '申': WU_XING.JIN,
      '酉': WU_XING.JIN, '戌': WU_XING.TU, '亥': WU_XING.SHUI,
    };

    // 统计天干五行
    Object.values(baziData).forEach(pillar => {
      const tianGanWuxingType = tianGanWuxing[pillar.heaven as keyof typeof tianGanWuxing];
      if (tianGanWuxingType === WU_XING.JIN) wuxingCount.jin++;
      else if (tianGanWuxingType === WU_XING.MU) wuxingCount.mu++;
      else if (tianGanWuxingType === WU_XING.SHUI) wuxingCount.shui++;
      else if (tianGanWuxingType === WU_XING.HUO) wuxingCount.huo++;
      else if (tianGanWuxingType === WU_XING.TU) wuxingCount.tu++;

      const diZhiWuxingType = diZhiWuxing[pillar.earth as keyof typeof diZhiWuxing];
      if (diZhiWuxingType === WU_XING.JIN) wuxingCount.jin++;
      else if (diZhiWuxingType === WU_XING.MU) wuxingCount.mu++;
      else if (diZhiWuxingType === WU_XING.SHUI) wuxingCount.shui++;
      else if (diZhiWuxingType === WU_XING.HUO) wuxingCount.huo++;
      else if (diZhiWuxingType === WU_XING.TU) wuxingCount.tu++;
    });

    return wuxingCount;
  }

  /**
   * 计算十神
   * @param baziData 八字数据
   * @returns 十神数组
   */
  static calculateShishen(baziData: BaziData): string[] {
    const dayHeaven = baziData.day.heaven;
    const shishen: string[] = [];

    // 十神对应关系（以日主为中心）
    const shishenMap = this.getShishenMap(dayHeaven);

    // 计算各柱的十神
    Object.values(baziData).forEach(pillar => {
      // 天干十神
      const tianGanShishen = shishenMap[pillar.heaven as keyof typeof shishenMap];
      if (tianGanShishen) shishen.push(tianGanShishen);

      // 地支十神（藏干）
      const diZhiHiddenStems = this.getDiZhiHiddenStems(pillar.earth);
      diZhiHiddenStems.forEach(stem => {
        const stemShishen = shishenMap[stem as keyof typeof shishenMap];
        if (stemShishen) shishen.push(stemShishen);
      });
    });

    return [...new Set(shishen)]; // 去重
  }

  /**
   * 计算喜用神
   * @param wuxingData 五行数据
   * @returns 喜用神
   */
  static calculateYongShen(wuxingData: WuxingData): { yong_shen: string; xi_shen: string } {
    const { jin, mu, shui, huo, tu } = wuxingData;
    const total = jin + mu + shui + huo + tu;
    
    // 计算五行强弱
    const wuxingStrength = {
      [WU_XING.JIN]: jin / total,
      [WU_XING.MU]: mu / total,
      [WU_XING.SHUI]: shui / total,
      [WU_XING.HUO]: huo / total,
      [WU_XING.TU]: tu / total,
    };

    // 找出最弱和最强的五行
    let weakestWuxing: string = WU_XING.JIN;
    let strongestWuxing: string = WU_XING.JIN;
    let minStrength = wuxingStrength[WU_XING.JIN];
    let maxStrength = wuxingStrength[WU_XING.JIN];

    Object.entries(wuxingStrength).forEach(([wuxing, strength]) => {
      if (strength < minStrength) {
        minStrength = strength;
        weakestWuxing = wuxing;
      }
      if (strength > maxStrength) {
        maxStrength = strength;
        strongestWuxing = wuxing;
      }
    });

    // 简单的喜用神判断逻辑
    return {
      yong_shen: weakestWuxing, // 用神为最弱的五行
      xi_shen: this.getXiShen(strongestWuxing), // 喜神根据最强五行确定
    };
  }

  /**
   * 计算年柱
   */
  private static calculateYearPillar(date: Date): { heaven: string; earth: string } {
    const year = date.getFullYear();
    
    // 年柱计算（以立春为界）
    const yearOffset = year - 1900;
    const heavenIndex = (yearOffset + 7) % 10;
    const earthIndex = (yearOffset + 3) % 12;

    return {
      heaven: TIAN_GAN[heavenIndex],
      earth: DI_ZHI[earthIndex],
    };
  }

  /**
   * 计算月柱
   */
  private static calculateMonthPillar(date: Date, yearHeaven: string): { heaven: string; earth: string } {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    // 月柱计算（以节气为界）
    let monthIndex = month;
    
    // 简化的节气判断
    if (day < 15 && month > 1) {
      monthIndex = month - 1;
    }

    const earthIndex = (monthIndex + 1) % 12;
    
    // 月干计算（五虎遁）
    const yearHeavenIndex = TIAN_GAN.indexOf(yearHeaven as any);
    const heavenIndex = (yearHeavenIndex * 2 + monthIndex - 1) % 10;

    return {
      heaven: TIAN_GAN[heavenIndex],
      earth: DI_ZHI[earthIndex],
    };
  }

  /**
   * 计算日柱
   */
  private static calculateDayPillar(date: Date): { heaven: string; earth: string } {
    // 简化的日柱计算（基于儒略日）
    const jd = this.getJulianDay(date);
    const dayOffset = Math.floor(jd - 2451545.0 + 0.5);
    
    const heavenIndex = (dayOffset + 9) % 10;
    const earthIndex = (dayOffset + 11) % 12;

    return {
      heaven: TIAN_GAN[heavenIndex],
      earth: DI_ZHI[earthIndex],
    };
  }

  /**
   * 计算时柱
   */
  private static calculateTimePillar(date: Date, dayHeaven: string): { heaven: string; earth: string } {
    const hour = date.getHours();
    
    // 时辰计算（以2小时为一个时辰）
    let timeIndex = Math.floor(hour / 2);
    if (timeIndex >= 12) timeIndex = 0;

    // 时干计算（五鼠遁）
    const dayHeavenIndex = TIAN_GAN.indexOf(dayHeaven as any);
    const heavenIndex = (dayHeavenIndex * 2 + timeIndex) % 10;

    return {
      heaven: TIAN_GAN[heavenIndex],
      earth: DI_ZHI[timeIndex],
    };
  }

  /**
   * 获取儒略日
   */
  private static getJulianDay(date: Date): number {
    const a = Math.floor((14 - (date.getMonth() + 1)) / 12);
    const y = date.getFullYear() + 4800 - a;
    const m = (date.getMonth() + 1) + 12 * a - 3;
    
    const jd = date.getDate() + Math.floor((153 * m + 2) / 5) + 365 * y + 
               Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
    
    return jd;
  }

  /**
   * 获取十神对应关系
   */
  private static getShishenMap(dayHeaven: string): Record<string, string> {
    const shishenMaps: Record<string, Record<string, string>> = {
      '甲': { '甲': '比肩', '乙': '劫财', '丙': '食神', '丁': '伤官', '戊': '偏财', '己': '正财', '庚': '七杀', '辛': '正官', '壬': '偏印', '癸': '正印' },
      '乙': { '甲': '劫财', '乙': '比肩', '丙': '伤官', '丁': '食神', '戊': '正财', '己': '偏财', '庚': '正官', '辛': '七杀', '壬': '正印', '癸': '偏印' },
      '丙': { '甲': '偏印', '乙': '正印', '丙': '比肩', '丁': '劫财', '戊': '食神', '己': '伤官', '庚': '偏财', '辛': '正财', '壬': '七杀', '癸': '正官' },
      '丁': { '甲': '正印', '乙': '偏印', '丙': '劫财', '丁': '比肩', '戊': '伤官', '己': '食神', '庚': '正财', '辛': '偏财', '壬': '正官', '癸': '七杀' },
      '戊': { '甲': '七杀', '乙': '正官', '丙': '偏印', '丁': '正印', '戊': '比肩', '己': '劫财', '庚': '食神', '辛': '伤官', '壬': '偏财', '癸': '正财' },
      '己': { '甲': '正官', '乙': '七杀', '丙': '正印', '丁': '偏印', '戊': '劫财', '己': '比肩', '庚': '伤官', '辛': '食神', '壬': '正财', '癸': '偏财' },
      '庚': { '甲': '偏财', '乙': '正财', '丙': '七杀', '丁': '正官', '戊': '偏印', '己': '正印', '庚': '比肩', '辛': '劫财', '壬': '食神', '癸': '伤官' },
      '辛': { '甲': '正财', '乙': '偏财', '丙': '正官', '丁': '七杀', '戊': '正印', '己': '偏印', '庚': '劫财', '辛': '比肩', '壬': '伤官', '癸': '食神' },
      '壬': { '甲': '食神', '乙': '伤官', '丙': '偏财', '丁': '正财', '戊': '七杀', '己': '正官', '庚': '偏印', '辛': '正印', '壬': '比肩', '癸': '劫财' },
      '癸': { '甲': '伤官', '乙': '食神', '丙': '正财', '丁': '偏财', '戊': '正官', '己': '七杀', '庚': '正印', '辛': '偏印', '壬': '劫财', '癸': '比肩' },
    };

    return shishenMaps[dayHeaven] || {};
  }

  /**
   * 获取地支藏干
   */
  private static getDiZhiHiddenStems(earth: string): string[] {
    const hiddenStems: Record<string, string[]> = {
      '子': ['癸'],
      '丑': ['己', '癸', '辛'],
      '寅': ['甲', '丙', '戊'],
      '卯': ['乙'],
      '辰': ['戊', '乙', '癸'],
      '巳': ['丙', '戊', '庚'],
      '午': ['丁', '己'],
      '未': ['己', '丁', '乙'],
      '申': ['庚', '壬', '戊'],
      '酉': ['辛'],
      '戌': ['戊', '辛', '丁'],
      '亥': ['壬', '甲'],
    };

    return hiddenStems[earth] || [];
  }

  /**
   * 获取喜神
   */
  private static getXiShen(strongestWuxing: string): string {
    const xiShenMap: Record<string, string> = {
      [WU_XING.JIN]: WU_XING.HUO,
      [WU_XING.MU]: WU_XING.JIN,
      [WU_XING.SHUI]: WU_XING.TU,
      [WU_XING.HUO]: WU_XING.SHUI,
      [WU_XING.TU]: WU_XING.MU,
    };

    return xiShenMap[strongestWuxing] || WU_XING.TU;
  }
}

/**
 * 八字计算工具函数
 */
export const calculateBaziComplete = (birthDate: string, birthTime: string, gender: 'male' | 'female') => {
  const baziData = BaziCalculator.calculateBazi(birthDate, birthTime, gender);
  const wuxingData = BaziCalculator.calculateWuxing(baziData);
  const shishen = BaziCalculator.calculateShishen(baziData);
  const { yong_shen, xi_shen } = BaziCalculator.calculateYongShen(wuxingData);

  return {
    bazi: baziData,
    wuxing: wuxingData,
    shishen,
    yong_shen,
    xi_shen,
  };
};