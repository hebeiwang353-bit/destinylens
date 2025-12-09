// @ts-ignore
import * as iztro from 'iztro/dist/iztro.min.js';

const astro = iztro.astro;

export interface IztroInput {
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:mm
  gender: 'male' | 'female';
}

/**
 * Convert HH:mm to Chinese Time Index (0-12)
 * 0: 23:00 - 01:00 (Early Zi)
 * 1: 01:00 - 03:00 (Chou)
 * ...
 * 12: 23:00 - 00:00 (Late Zi) - iztro might handle this, but usually 0 covers both or split.
 * 
 * iztro definition:
 * 0: Early Rat (00:00-01:00)
 * 1: Ox (01:00-03:00)
 * ...
 * 12: Late Rat (23:00-00:00)
 */
const getTimeIndex = (timeStr: string): number => {
  const [hour] = timeStr.split(':').map(Number);
  
  if (hour >= 23) return 12; // Late Zi
  if (hour < 1) return 0;    // Early Zi
  
  // 1:00-3:00 -> 1 (Chou)
  // 3:00-5:00 -> 2 (Yin)
  // Formula: (hour + 1) / 2 floor
  return Math.floor((hour + 1) / 2);
};

/**
 * Generate Astrolabe (Mingpan) using iztro
 */
export const getMingpan = (input: IztroInput) => {
  const { birthDate, birthTime, gender } = input;
  const timeIndex = getTimeIndex(birthTime);
  const genderStr = gender === 'male' ? '男' : '女';

  try {
    // bySolar(dateStr, timeIndex, gender, fixLeap, fixWinterSolstice)
    const astrolabe = astro.bySolar(birthDate, timeIndex, genderStr);
    return astrolabe;
  } catch (error) {
    console.error('Iztro generation error:', error);
    throw error;
  }
};
