import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Mingpan, AnalysisReport, QuestionHistory, VipOrder } from '@/types';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@env';

/**
 * 创建Supabase客户端
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

/**
 * 用户认证服务
 */
export const authService = {
  /**
   * 手机号注册
   */
  async signUp(phone: string, password: string, _smsCode: string) {
    try {
      // 优先使用本地Mock注册，便于端到端演示
      const mockUser = {
        id: 'mock-user-' + Date.now(),
        email: `${phone}@temp.com`,
        phone,
        user_metadata: {
          nickname: `用户${phone.slice(-4)}`,
          avatar_url: undefined,
          is_vip: false,
          free_questions: 3,
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const mockSession = {
        access_token: 'mock-access-token-' + Date.now(),
        refresh_token: 'mock-refresh-token-' + Date.now(),
        expires_in: 3600,
        token_type: 'bearer',
        user: mockUser,
      };

      // 保存Mock用户列表
      const usersStr = await AsyncStorage.getItem('mock.users');
      const users = usersStr ? JSON.parse(usersStr) : [];
      users.push({ phone, password, user: mockUser });
      await AsyncStorage.setItem('mock.users', JSON.stringify(users));

      // 写入认证会话以便后续 getUser 能读取
      await AsyncStorage.setItem('supabase.auth.token', JSON.stringify({
        currentSession: mockSession,
        expiresAt: Date.now() + 3600 * 1000,
      }));

      return { success: true, data: { user: mockUser, session: mockSession } };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '未知错误' };
    }
  },

  /**
   * 手机号登录
   */
  async signIn(phone: string, password: string) {
    try {
      // Mock登录逻辑
      if (phone === '13241669578' && password === 'Test123456') {
        const mockUser = {
          id: 'mock-user-id',
          email: 'mock@test.com',
          phone: '13241669578',
          user_metadata: {
            nickname: '测试用户'
          }
        };
        
        // 模拟Session
        const mockSession = {
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          expires_in: 3600,
          token_type: 'bearer',
          user: mockUser
        };

        // 手动保存Mock Session
        await AsyncStorage.setItem('supabase.auth.token', JSON.stringify({
          currentSession: mockSession,
          expiresAt: Date.now() + 3600 * 1000
        }));

        // 触发Mock事件（可选，如果监听器依赖Supabase事件）
        // supabase.auth.onAuthStateChange 实际上监听的是Supabase内部状态
        // 我们可能需要直接返回成功，并在UI层处理跳转

        return { success: true, data: { user: mockUser, session: mockSession } };
      }

      // 检查是否为本地注册的Mock用户
      const usersStr = await AsyncStorage.getItem('mock.users');
      const users = usersStr ? JSON.parse(usersStr) : [];
      const found = users.find((u: any) => u.phone === phone && u.password === password);
      if (found) {
        const mockUser = found.user;
        const mockSession = {
          access_token: 'mock-access-token-' + Date.now(),
          refresh_token: 'mock-refresh-token-' + Date.now(),
          expires_in: 3600,
          token_type: 'bearer',
          user: mockUser,
        };

        await AsyncStorage.setItem('supabase.auth.token', JSON.stringify({
          currentSession: mockSession,
          expiresAt: Date.now() + 3600 * 1000,
        }));
        return { success: true, data: { user: mockUser, session: mockSession } };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: `${phone}@temp.com`, // 临时邮箱，实际应该使用手机号认证
        password,
      });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '未知错误' };
    }
  },

  /**
   * 登出
   */
  async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '未知错误' };
    }
  },

  /**
   * 获取当前用户
   */
  getCurrentUser() {
    return supabase.auth.getUser();
  },

  /**
   * 监听认证状态变化
   */
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  },

  /**
   * 更新用户信息
   */
  async updateUser(userData: any) {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: userData
      });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '未知错误' };
    }
  },
};

/**
 * 命盘服务
 */
export const mingpanService = {
  /**
   * 创建命盘
   */
  async createMingpan(mingpanData: Omit<Mingpan, 'id' | 'created_at'>) {
    try {
      // Mock 创建命盘
      const mockId = 'mock-mingpan-' + Date.now();
      const mockData = {
        id: mockId,
        created_at: new Date().toISOString(),
        ...mingpanData
      };
      
      // 追加到本地历史，支持二次登录展示
      const key = `mock.mingpans.${mingpanData.user_id}`;
      const listStr = await AsyncStorage.getItem(key);
      const list = listStr ? JSON.parse(listStr) : [];
      list.unshift(mockData);
      await AsyncStorage.setItem(key, JSON.stringify(list));

      return { success: true, data: mockData };

      /* 暂时注释掉真实请求
      const { data, error } = await supabase
        .from('mingpans')
        .insert(mingpanData)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
      */
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '创建命盘失败' };
    }
  },

  /**
   * 获取用户命盘列表
   */
  async getUserMingpans(userId: string) {
    try {
      const { data, error } = await supabase
        .from('mingpans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      // 如果后端无数据，尝试读取本地Mock历史
      if (!data || data.length === 0) {
        const key = `mock.mingpans.${userId}`;
        const listStr = await AsyncStorage.getItem(key);
        const list = listStr ? JSON.parse(listStr) : [];
        return { success: true, data: list };
      }
      return { success: true, data };
    } catch (error) {
      // 发生错误时也尝试本地读取，保证体验
      try {
        const key = `mock.mingpans.${userId}`;
        const listStr = await AsyncStorage.getItem(key);
        const list = listStr ? JSON.parse(listStr) : [];
        return { success: true, data: list };
      } catch (e) {
        return { success: false, error: error instanceof Error ? error.message : '获取用户命盘失败' };
      }
    }
  },

  /**
   * 获取命盘详情
   */
  async getMingpanById(id: string) {
    try {
      const { data, error } = await supabase
        .from('mingpans')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '获取命盘详情失败' };
    }
  },
};

/**
 * 分析报告服务
 */
export const analysisService = {
  /**
   * 创建分析报告
   */
  async createAnalysisReport(reportData: Omit<AnalysisReport, 'id' | 'created_at'>) {
    try {
      // Mock 创建分析报告
      const mockId = 'mock-report-' + Date.now();
      const mockData = {
        id: mockId,
        created_at: new Date().toISOString(),
        ...reportData
      };
      
      return { success: true, data: mockData };

      /*
      const { data, error } = await supabase
        .from('analysis_reports')
        .insert(reportData)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
      */
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '创建分析报告失败' };
    }
  },

  /**
   * 获取命盘分析报告
   */
  async getAnalysisReports(mingpanId: string) {
    try {
      // Mock 获取分析报告
      if (mingpanId.startsWith('mock-')) {
         return { success: true, data: [] };
      }

      const { data, error } = await supabase
        .from('analysis_reports')
        .select('*')
        .eq('mingpan_id', mingpanId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '获取分析报告失败' };
    }
  },
};

/**
 * 提问历史服务
 */
export const questionService = {
  /**
   * 创建提问记录
   */
  async createQuestion(questionData: Omit<QuestionHistory, 'id' | 'created_at'>) {
    try {
      const { data, error } = await supabase
        .from('question_history')
        .insert(questionData)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '创建提问记录失败' };
    }
  },

  /**
   * 获取用户提问历史
   */
  async getUserQuestions(userId: string, limit = 50) {
    try {
      const { data, error } = await supabase
        .from('question_history')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '获取用户提问历史失败' };
    }
  },
};

/**
 * 用户信息服务
 */
export const userService = {
  /**
   * 获取用户信息
   */
  async getUserById(userId: string) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '获取用户信息失败' };
    }
  },

  /**
   * 更新用户信息
   */
  async updateUser(userId: string, updates: Partial<User>) {
    try {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '更新用户信息失败' };
    }
  },

  /**
   * 使用提问次数
   */
  async useQuestion(userId: string) {
    try {
      const { data, error } = await supabase
        .rpc('use_question', { user_id: userId });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '使用提问次数失败' };
    }
  },
};

/**
 * VIP订单服务
 */
export const vipService = {
  /**
   * 创建VIP订单
   */
  async createVipOrder(orderData: Omit<VipOrder, 'id' | 'created_at'>) {
    try {
      const { data, error } = await supabase
        .from('vip_orders')
        .insert(orderData)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '创建VIP订单失败' };
    }
  },

  /**
   * 更新订单状态
   */
  async updateOrderStatus(orderId: string, status: 'paid' | 'cancelled') {
    try {
      const { data, error } = await supabase
        .from('vip_orders')
        .update({ status, paid_at: status === 'paid' ? new Date().toISOString() : null })
        .eq('id', orderId)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : '更新订单状态失败' };
    }
  },
};

export const feedbackService = {
  async createFeedback(feedback: { user_id: string; content: string }) {
    try {
      const { data, error } = await supabase
        .from('feedback')
        .insert(feedback)
        .select()
        .single();
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      try {
        const key = 'mock.feedback';
        const listStr = await AsyncStorage.getItem(key);
        const list = listStr ? JSON.parse(listStr) : [];
        const item = { id: 'mock-feedback-' + Date.now(), created_at: new Date().toISOString(), ...feedback };
        list.unshift(item);
        await AsyncStorage.setItem(key, JSON.stringify(list));
        return { success: true, data: item };
      } catch (e) {
        return { success: false, error: error instanceof Error ? error.message : '提交反馈失败' };
      }
    }
  },
};
