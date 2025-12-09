import { User } from '../types';

/**
 * 辅助函数：根据地支获取宫位数据
 */
const getPalaceByBranch = (astrolabe: any, branch: string) => {
  return astrolabe?.palaces.find((p: any) => p.earthlyBranch === branch);
};

/**
 * 辅助函数：格式化星曜列表
 */
const formatStars = (stars: any[]) => {
  if (!stars || stars.length === 0) return '无';
  return stars.map(s => {
    let str = s.name;
    if (s.brightness) str += `[${s.brightness}]`;
    if (s.mutagen) str += `[${s.mutagen}]`; // 生年四化
    // 注意：iztro 可能不直接提供自化信息，这里暂时留空或根据业务逻辑扩展
    return str;
  }).join(',');
};

/**
 * 生成命理分析的固定 Prompt 模板 (文墨天机风格)
 */
export const generateAnalysisPrompt = (
  astrolabe: any,
  user: { nickname: string; gender: string },
  birthInfo: { date: string; time: string; solarDate: string; chineseDate: string }
): string => {
  
  // 提取四柱 (iztro 的 chineseDate 包含四柱信息，或者我们需要自己组装)
  // 假设 astrolabe.chineseDate 格式为 "乙巳年 ... "
  // 为了精确匹配模板，我们构建一个结构化的字符串
  
  const basicInfo = `
├基本信息
│ 
│ ├性别 : ${user.gender === 'male' ? '男' : '女'}
│ ├钟表时间 : ${birthInfo.date} ${birthInfo.time}
│ ├真太阳时 : ${birthInfo.solarDate}
│ ├农历时间 : ${astrolabe.chineseDate}
│ ├五行局数 : ${astrolabe.fiveElementsClass}
│ └身主:${astrolabe.bodyMaster || ''}; 命主:${astrolabe.soulMaster || ''}; 子年斗君:${astrolabe.zodiacSign || ''}; 身宫:${astrolabe.bodyPalace || ''}
`;

  // 构建十二宫数据
  const branches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  let palacesStr = '';

  branches.forEach(branch => {
    const palace = getPalaceByBranch(astrolabe, branch);
    if (palace) {
      palacesStr += `
│ │ ├${palace.name}宫[${palace.heavenlyStem}${palace.earthlyBranch}]
│ │ ├主星 : ${formatStars(palace.majorStars)}
│ │ ├辅星 : ${formatStars(palace.minorStars)}
│ │ ├小星 : ${formatStars(palace.adjectiveStars)}
│ │ ├大限 : ${palace.decadal ? palace.decadal.range.join('~') : ''}虚岁
│ │ ├小限 : ${palace.ages ? palace.ages.join(',') : ''}虚岁
│ │ └限流叠宫 : 无
`;
    }
  });

  const prompt = `
你现在是资深的国学易经术数领域专家，请详细分析下面这个文墨天机紫微斗数命盘，综合使用三合紫微、飞星紫微、河洛紫微、钦天四化等各流派紫微斗数的分析技法，对命盘十二宫星曜分布、限流叠宫和各宫位间的飞宫四化进行细致分析，进而对命主的健康、学业、事业、财运、人际关系、婚姻和感情等各个方面进行全面分析和总结，关键事件须给出发生时间范围、吉凶属性、事件对命主的影响程度等信息，并结合命主的自身特点给出针对性的解决方案和建议。另外，命盘信息里附带了十二个大限共一百二十个流年的信息，请对前八个大限的所有流年进行分析，给出每一年需要关注的重大事件和注意事项。最后，别忘了提醒用户上述分析仅限于研究或娱乐目的使用。

文墨天机紫微斗数命盘
│
├API 版本 : 1.1.1
├App版本 : 2.5.7
├安星码 : C5VUC
├符号定义
│ ├(↓:离心自化)
│ ├(↑:向心自化，从对宫化入)
│ ├(┏ : 生日前小限)
│ └( ┓: 生日后小限)
│
${basicInfo}
│
├命盘十二宫
│ │
${palacesStr}
│
├大限流年信息(请先开通专业版“三合盘流月流日流时排盘功能”)
│
└[备注: 无]
`;

  return prompt;
};
