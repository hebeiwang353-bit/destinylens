import axios from 'axios';
import { GEMINI_MODEL } from '@env';

/**
 * Gemini 双语测试脚本
 * 验证：键保持英文，值随language变化
 */
async function run(language: 'zh-CN' | 'en-US') {
  const apiKey = process.env.GEMINI_API_KEY || '';
  const baseURL = 'https://generativelanguage.googleapis.com/v1beta/models';
  // 使用 .env 中的模型或回退到 gemini-1.5-flash-latest
  const model = GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-1.5-flash-latest';

  const system = `You must output a valid JSON object with keys in English only. Values should be in the requested language.`;
  const payload = {
    user_profile: {
      name: language === 'zh-CN' ? '张三' : 'Alex',
      gender: 'male',
      birth_year: 1992,
      birth_month: 7,
      birth_day: 15,
      birth_time: '14:30',
      birth_place: language === 'zh-CN' ? '北京, 中国' : 'New York, USA',
    },
    chart_data: {
      bazi_structure: {
        year: { heaven: '壬', earth: '申' },
        month: { heaven: '乙', earth: '未' },
        day: { heaven: '丙', earth: '午' },
        time: { heaven: '丁', earth: '未' },
      },
    },
    user_goals: 'career',
    language,
  };

  console.log(`Using model: ${model}`);

  const res = await axios.post(
    `${baseURL}/${model}:generateContent`,
    {
      system_instruction: { role: 'system', parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: JSON.stringify(payload) }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    },
    {
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      timeout: 30000,
    }
  );

  const text = res.data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  console.log(`\nLanguage=${language} -> JSON:\n`, text);
}

run('zh-CN').then(() => run('en-US')).catch(err => {
  console.error('Test failed:', err?.response?.data || err.message);
  process.exit(1);
});
