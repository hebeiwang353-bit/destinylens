import axios from 'axios';
import { BaziData, WuxingData, LifeCodeInput, LifeCodeAnalysisResponse } from '@/types';
import { API_CONFIG } from '@/constants';
import { SYSTEM_PROMPT, buildUserPromptPayload } from '@/prompts/systemPrompt';
import { GEMINI_PROXY_URL, GEMINI_API_KEY, GEMINI_MODEL } from '@env';

/**
 * Gemini AI服务类
 */
export class GeminiService {
  private apiKey: string;
  private baseURL = 'https://generativelanguage.googleapis.com/v1beta/models';
  private proxyURL = GEMINI_PROXY_URL || '';
  private model = (GEMINI_MODEL || 'gemini-1.5-pro-latest');

  /**
   * 调用Gemini生成内容（自动处理代理、直连与模型回退）
   */
  private async callGemini(models: string[], body: any): Promise<string> {
    // 优先代理
    if (this.proxyURL) {
      const resp = await axios.post(this.proxyURL, body, { headers: { 'Content-Type': 'application/json' }, timeout: API_CONFIG.TIMEOUT });
      const r = resp.data;
      if (typeof r === 'string') return r;
      if (r?.candidates?.[0]?.content?.parts?.[0]?.text) return r.candidates[0].content.parts[0].text;
      if (r?.output_text) return r.output_text;
      throw new Error('无法生成分析内容');
    }

    // 直连 + 模型回退
    let lastError: any = null;
    for (const m of models) {
      try {
        const url = `${this.baseURL}/${m}:generateContent?key=${this.apiKey}`;
        const resp = await axios.post(url, body, { headers: { 'Content-Type': 'application/json' }, timeout: API_CONFIG.TIMEOUT });
        const result = resp.data;
        const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
        lastError = new Error('无法生成分析内容');
      } catch (err) {
        lastError = err;
        // 403/404时尝试下一个模型
        try {
          // axios失败后尝试 fetch 兼容请求
          const url = `${this.baseURL}/${m}:generateContent?key=${this.apiKey}`;
          const resp = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });
          if (resp.ok) {
            const result = await resp.json();
            const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) return text;
          }
        } catch (_) {}
        continue;
      }
    }
    throw lastError || new Error('AI分析服务暂时不可用，请稍后再试');
  }

  /**
   * 构造函数
   * @param apiKey Gemini API Key
   */
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * 生成命盘分析报告
   */
  /**
   * 生成命盘分析文本（真实调用）
   */
  async generateBaziAnalysis(baziData: BaziData, wuxingData: WuxingData, shishen: string[]): Promise<string> {
    const FORCE_MOCK = false;
    if (FORCE_MOCK) {
      console.log('Using Mock Data for Bazi Analysis');
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(`【模拟八字分析】
日主分析：日主得令，身强有力。
五行分析：五行俱全，金水相生，格局清纯。
喜用神：喜火土，忌金水。
性格特征：为人正直，做事果断，具有领导才能。但有时过于刚直，容易得罪人。
事业运势：适合从事管理、金融或技术类工作。中年运势最佳。
感情婚姻：配偶贤惠，家庭和睦。
健康状况：注意呼吸系统和消化系统的保养。`);
        }, 1500);
      });
    }

    const prompt = this.buildBaziAnalysisPrompt(baziData, wuxingData, shishen);
    
    const body = {
      system_instruction: { role: 'system', parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, topK: 40, topP: 0.95, maxOutputTokens: 2048 },
    };
    return this.callGemini([this.model, 'gemini-1.5-flash-latest'], body);
  }

  /**
   * 回答命理相关问题
   */
  /**
   * 命理问答（真实调用）
   */
  async answerFortuneQuestion(question: string, context?: { bazi?: BaziData; wuxing?: WuxingData }): Promise<string> {
    const FORCE_MOCK = false;
    if (FORCE_MOCK) {
      console.log('Using Mock Data for Gemini Question');
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve("这是一个基于命理学的模拟回答。根据您的提问，结合五行平衡原理，建议您在做决策时多考虑长远利益。如果您是在询问事业，近期可能有贵人相助；如果是询问感情，建议保持平和心态。");
        }, 1000);
      });
    }

    const prompt = this.buildQuestionPrompt(question, context);
    
    const body = {
      system_instruction: { role: 'system', parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.8, topK: 40, topP: 0.95, maxOutputTokens: 1024 },
    };
    return this.callGemini([this.model, 'gemini-1.5-flash-latest'], body);
  }

  /**
   * 使用自定义 Prompt 生成分析
   * @param prompt 完整的提示词
   */
  /**
   * 使用自定义 Prompt 调用模型（真实调用）
   */
  async generateAnalysisWithPrompt(prompt: string): Promise<string> {
    const FORCE_MOCK = false;
    if (FORCE_MOCK) {
      console.log('Using Mock Data for Custom Prompt Analysis');
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(`【AI 命理分析报告】

1. **核心性格与特质**
   您的命盘显示日主得令，性格坚毅果断，具有很强的执行力。外表可能显得比较严肃，但内心充满热情。
   
2. **事业与财运**
   五行中火旺，适合从事互联网、文化传媒或能源相关行业。正财运平稳，中年后会有不错的偏财运。
   
3. **情感与婚姻**
   对待感情比较专一，但有时显得不够浪漫。建议多与伴侣沟通，表达内心的真实感受。
   
4. **健康与运势**
   需注意心血管系统和眼部的保养。今年运势稳中有升，是积累的一年。
   
5. **人生建议**
   "厚积薄发，行稳致远。"
   建议：
   1. 保持规律的作息。
   2. 适当进行户外运动。
   3. 多阅读，提升内在修养。`);
        }, 1500);
      });
    }

    const body = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, topK: 40, topP: 0.95, maxOutputTokens: 2048 },
    };
    return this.callGemini([this.model, 'gemini-1.5-flash-latest'], body);
  }

  /**
   * 生成LifeCode结构化JSON分析（严格JSON）
   */
  /**
   * 生成结构化JSON分析（真实调用）
   */
  async generateLifeCodeAnalysis(input: LifeCodeInput): Promise<LifeCodeAnalysisResponse> {
    const FORCE_MOCK = false;
    if (FORCE_MOCK) {
      console.log('Using Mock Data for Gemini Analysis');
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            summary: "您的命盘格局清奇，日主强健，具有领导潜质。五行流通有情，预示着一生贵人运旺盛。",
            keywords: ["领导力", "坚韧", "创新", "财运旺"],
            core_personality: {
              archetype_name: "开拓者",
              strengths: ["决策果断", "行动力强", "不畏艰难"],
              blind_spots: ["稍显固执", "容易忽视细节"],
              psychological_analysis: "您内心充满动力，渴望成就一番事业。这种内在驱动力来自对自我价值实现的强烈追求，但也需要注意倾听他人的意见，避免独断专行。"
            },
            life_aspects: {
              career_wealth: {
                rating: "⭐⭐⭐⭐",
                advice: "适合从事管理、创业或技术领导类工作。正财运稳定，偏财运在中年后会有显著提升，建议多关注新兴行业的投资机会。"
              },
              love_relationships: {
                rating: "⭐⭐⭐",
                advice: "感情上需要多些耐心和包容。您倾向于寻找能够理解您事业心的伴侣，但也要注意在生活中给予对方足够的关怀和陪伴。"
              },
              health_wellness: {
                advice: "整体健康状况良好，但需注意劳逸结合。建议规律作息，预防心血管及消化系统方面的小问题，多进行户外运动以舒缓压力。"
              }
            },
            timeline_forecast: {
              current_year_energy: "今年运势稳中有升，是积累资源的好时机。上半年可能略显忙碌，但付出终有回报。",
              key_opportunities: "下半年可能会有新的合作机会或职位晋升，特别是在农历八月和十月期间，贵人运最旺。"
            },
            actionable_lifecode: "1. 保持积极进取的心态，同时注重团队合作。\n2. 每周抽出时间进行复盘和反思。\n3. 投资自己，持续学习新技能。\n您的未来不可限量，加油！"
          });
        }, 1500);
      });
    }

    const userPayload = buildUserPromptPayload(input);
    const body = {
      system_instruction: { role: 'system', parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: JSON.stringify(userPayload) }] }],
      generationConfig: { temperature: 0.7, topK: 40, topP: 0.95, maxOutputTokens: 2048, responseMimeType: 'application/json' },
    };
    const jsonText = await this.callGemini([this.model, 'gemini-1.5-flash-latest'], body);
    try { return JSON.parse(jsonText) as LifeCodeAnalysisResponse; } catch { throw new Error('无法解析结构化分析内容'); }
  }

  /**
   * 构建八字分析提示词
   */
  private buildBaziAnalysisPrompt(baziData: BaziData, wuxingData: WuxingData, shishen: string[]): string {
    return `你是一位专业的命理分析师，请根据以下八字信息进行详细分析：

八字排盘：
年柱：${baziData.year.heaven}${baziData.year.earth}
月柱：${baziData.month.heaven}${baziData.month.earth}
日柱：${baziData.day.heaven}${baziData.day.earth}
时柱：${baziData.time.heaven}${baziData.time.earth}

五行分布：
金：${wuxingData.jin}个
木：${wuxingData.mu}个
水：${wuxingData.shui}个
火：${wuxingData.huo}个
土：${wuxingData.tu}个

十神配置：${shishen.join('、')}

请从以下几个方面进行详细分析：
1. 日主强弱分析
2. 五行平衡分析
3. 喜用神分析
4. 性格特征分析
5. 事业运势分析
6. 感情婚姻分析
7. 健康状况分析
8. 大运流年简析

要求：
- 分析要专业、详细、准确
- 语言要通俗易懂，避免过于专业的术语
- 给出具体的建议和指导
- 整体字数控制在800-1200字左右`;
  }

  /**
   * 构建问题回答提示词
   */
  private buildQuestionPrompt(question: string, context?: { bazi?: BaziData; wuxing?: WuxingData }): string {
    let basePrompt = `你是一位专业的命理分析师，请回答以下命理相关问题：

用户问题：${question}

`;

    if (context?.bazi && context?.wuxing) {
      basePrompt += `用户八字信息：
八字排盘：
年柱：${context.bazi.year.heaven}${context.bazi.year.earth}
月柱：${context.bazi.month.heaven}${context.bazi.month.earth}
日柱：${context.bazi.day.heaven}${context.bazi.day.earth}
时柱：${context.bazi.time.heaven}${context.bazi.time.earth}

五行分布：
金：${context.wuxing.jin}个
木：${context.wuxing.mu}个
水：${context.wuxing.shui}个
火：${context.wuxing.huo}个
土：${context.wuxing.tu}个

`;
    }

    basePrompt += `请基于命理学知识给出专业、详细的回答。要求：
- 回答要准确、专业
- 语言要通俗易懂
- 给出具体的建议
- 避免过于绝对的表述
- 字数控制在300-500字左右`;

    return basePrompt;
  }
}

/**
 * Gemini服务实例
 */
/**
 * 工厂函数：根据传入或环境变量创建服务实例
 */
export const createGeminiService = (apiKey: string) => {
  return new GeminiService(apiKey || GEMINI_API_KEY || '');
};

/**
 * 默认的Gemini服务实例
 */
/**
 * 默认服务实例：优先使用环境变量中的 Key
 */
export const geminiService = new GeminiService(GEMINI_API_KEY || '');
