import { create } from 'zustand';
import { QuestionHistory } from '@/types';
import { questionService } from '@/services/supabase';
import { createGeminiService } from '@/services/gemini';
import { useAuthStore } from './authStore';
import { useMingpanStore } from './mingpanStore';

/**
 * 提问状态接口
 */
interface QuestionState {
  questions: QuestionHistory[];
  questionHistory: QuestionHistory[];
  isLoading: boolean;
  error: string | null;
  currentQuestion: string;
  isAnswering: boolean;
}

/**
 * 提问行为接口
 */
interface QuestionActions {
  loadUserQuestions: (userId: string, limit?: number) => Promise<void>;
  askQuestion: (question: string) => Promise<boolean>;
  saveQuestion: (questionData: Omit<QuestionHistory, 'id' | 'created_at'>) => Promise<boolean>;
  setCurrentQuestion: (question: string) => void;
  clearError: () => void;
}

/**
 * 提问存储类型
 */
type QuestionStore = QuestionState & QuestionActions;

/**
 * 提问状态管理
 */
export const useQuestionStore = create<QuestionStore>((set, get) => ({
  // 状态
  questions: [],
  questionHistory: [],
  isLoading: false,
  error: null,
  currentQuestion: '',
  isAnswering: false,

  // 行为
  loadUserQuestions: async (userId: string, limit = 50) => {
    /**
     * 加载用户提问历史并同步到本地历史列表
     */
    set({ isLoading: true, error: null });
    
    try {
      const result = await questionService.getUserQuestions(userId, limit);
      
      if (result.success && result.data) {
        set({
          questions: result.data,
          questionHistory: result.data,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          error: result.error || '加载提问历史失败',
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '加载提问历史失败',
        isLoading: false,
      });
    }
  },

  askQuestion: async (question: string) => {
    const { user } = useAuthStore.getState();
    const { currentMingpan } = useMingpanStore.getState();
    
    if (!user) {
      set({ error: '请先登录' });
      return false;
    }

    set({ isAnswering: true, error: null });

    try {
      // 检查提问权限
      if (!user.is_vip && user.free_questions <= 0) {
        set({
          error: '提问次数已用完，请购买VIP',
          isAnswering: false,
        });
        return false;
      }

      // 创建Gemini服务
      const geminiService = createGeminiService(process.env.GEMINI_API_KEY || '');
      
      // 构建上下文
      const context = currentMingpan ? {
        bazi: currentMingpan.bazi_data,
        wuxing: currentMingpan.wuxing_data,
      } : undefined;

      // 调用Gemini API获取回答
      const answer = await geminiService.answerFortuneQuestion(question, context);

      // 创建提问记录
      const questionData = {
        user_id: user.id,
        question,
        answer,
        gemini_response: { model: 'gemini-pro', question, answer },
      };

      const result = await questionService.createQuestion(questionData);

      if (result.success && result.data) {
        const newQuestion = result.data;
        const currentQuestions = get().questions;
        
        set({
          questions: [newQuestion, ...currentQuestions],
          currentQuestion: '',
          isAnswering: false,
          error: null,
        });

        // 更新用户提问次数
        if (!user.is_vip) {
          useAuthStore.getState().updateUser({
            free_questions: user.free_questions - 1,
          });
        }

        return true;
      } else {
        set({
          error: result.error || '提问失败',
          isAnswering: false,
        });
        return false;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '提问失败',
        isAnswering: false,
      });
      return false;
    }
  },

  setCurrentQuestion: (question: string) => {
    set({ currentQuestion: question });
  },

  saveQuestion: async (questionData: Omit<QuestionHistory, 'id' | 'created_at'>) => {
    /**
     * 保存用户提问到后端并追加到历史列表
     */
    set({ isLoading: true, error: null });
    
    try {
      const result = await questionService.createQuestion(questionData);
      
      if (result.success && result.data) {
        const newQuestion = result.data;
        const currentHistory = get().questionHistory;
        
        set({
          questionHistory: [newQuestion, ...currentHistory],
          isLoading: false,
          error: null,
        });
        return true;
      } else {
        set({
          error: result.error || '保存问题失败',
          isLoading: false,
        });
        return false;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '保存问题失败',
        isLoading: false,
      });
      return false;
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
