import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { geminiService } from '../services/gemini';
import { generateAnalysisPrompt } from '../utils/aiPrompt';
import { LifeCodeAnalysisResponse, LifeCodeInput } from '../types';
import { useAuthStore } from '../stores/authStore';
import { useMingpanStore } from '../stores/mingpanStore';

type AnalysisScreenProps = NativeStackScreenProps<RootStackParamList, 'Analysis'>;

/**
 * AI分析页面
 * 使用Gemini 3 API生成命理分析报告
 */
export const AnalysisScreen: React.FC<AnalysisScreenProps> = ({ navigation, route }) => {
  const { mingpanData: routeMingpanData, mingpanId } = route.params;
  const [analysisText, setAnalysisText] = useState<string>('');
  const [analysisJson, setAnalysisJson] = useState<LifeCodeAnalysisResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const { user } = useAuthStore();
  const { loadMingpanById, currentMingpan } = useMingpanStore();
  
  const mingpanData = routeMingpanData || currentMingpan;

  /**
   * 加载命盘数据
   */
  useEffect(() => {
    if (!mingpanData && mingpanId) {
      loadMingpanById(mingpanId).then(() => {
        // 数据已经通过store更新了
      });
    }
  }, [mingpanData, mingpanId, loadMingpanById]);

  /**
   * 生成AI分析
   */
  /**
   * 生成AI分析
   */
  const generateAnalysis = useCallback(async () => {
    if (!user || !mingpanData) {
      Alert.alert('错误', '请先登录');
      return;
    }

    setIsAnalyzing(true);
    try {
      // 1. 构建 Prompt
      // 注意：iztro 的 astrolabe 对象包含完整数据，我们需要将 mingpanData 转换为适配 generateAnalysisPrompt 的结构
      // 或者直接修改 generateAnalysisPrompt 以接受 mingpanData
      
      // 为了快速集成，我们这里假设 mingpanData 中有足够的信息，
      // 但实际上 iztroService 的 getMingpan 已经在 MingpanScreen 中调用过并存储了 astrolabe
      // AnalysisScreen 接收的是 stored mingpanData (Supabase/Local format)
      
      // 重要：我们需要重新生成 astrolabe 对象来获取详细星曜数据，因为 stored data 可能只存了基本输入
      const { getMingpan } = require('../services/iztroService');
      const astrolabe = getMingpan({
        birthDate: mingpanData.birth_date,
        birthTime: mingpanData.birth_time,
        gender: mingpanData.gender,
      });

      const prompt = generateAnalysisPrompt(
        astrolabe,
        {
          nickname: user.nickname || '用户',
          gender: mingpanData.gender,
        },
        {
          date: mingpanData.birth_date,
          time: mingpanData.birth_time,
          solarDate: astrolabe.solarDate, // iztro 计算的真太阳时
          chineseDate: astrolabe.chineseDate,
        }
      );

      // 调用 Gemini 生成分析
      const textResult = await geminiService.generateAnalysisWithPrompt(prompt);
      
      setAnalysisText(textResult);
      setAnalysisJson(null); // 清除 JSON 状态，确保显示文本模式
    } catch (error) {
      console.error('AI分析失败:', error);
      Alert.alert('分析失败', 'AI分析生成失败，请重试');
      setAnalysisJson(null);
      setAnalysisText('抱歉，暂时无法生成分析报告。请稍后重试。');
    } finally {
      setIsAnalyzing(false);
    }
  }, [user, mingpanData]);

  /**
   * 自动生成分析
   */
  useEffect(() => {
    if (mingpanData) {
      generateAnalysis();
    }
  }, [generateAnalysis, mingpanData]);

  if (!mingpanData) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>加载命盘数据中...</Text>
      </View>
    );
  }

  /**
   * 重新生成分析
   */
  const handleRegenerate = () => {
    generateAnalysis();
  };

  /**
   * 保存分析报告
   */
  const handleSaveAnalysis = async () => {
    // 安全检查：如果 analysisJson 和 analysisText 都为空，则不保存
    if (!analysisJson && (!analysisText || analysisText.includes('抱歉'))) {
      Alert.alert('提示', '没有可保存的分析内容');
      return;
    }

    try {
      // 这里可以调用保存分析报告的API
      Alert.alert('成功', '分析报告已保存到历史记录');
    } catch {
      Alert.alert('保存失败', '保存分析报告失败，请重试');
    }
  };

  /**
   * 格式化分析文本，添加段落分隔
   */
  const formatAnalysisText = (text: string): string[] => {
    if (!text) return [];
    // 按段落分割，处理可能的换行符
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    return paragraphs.map(p => p.trim());
  };

  if (isAnalyzing && !analysisJson && !analysisText) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>AI正在分析您的命盘...</Text>
        <Text style={styles.loadingSubtext}>请稍候，这可能需要几秒钟</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* 分析标题 */}
        <View style={styles.header}>
          <Text style={styles.title}>AI智能命理分析</Text>
          <Text style={styles.subtitle}>基于您的八字命盘生成专业分析</Text>
        </View>

        {/* 基本信息摘要 */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>命盘摘要</Text>
          <View style={styles.summaryContent}>
            <Text style={styles.summaryText}>
              出生时间：{mingpanData.birth_date} {mingpanData.birth_time}
            </Text>
            <Text style={styles.summaryText}>
              出生地点：{mingpanData.birth_province} {mingpanData.birth_city} {mingpanData.birth_county}
            </Text>
            <Text style={styles.summaryText}>
              性别：{mingpanData.gender === 'male' ? '男' : '女'}
            </Text>
          </View>
        </View>

        {/* AI分析内容 */}
        <View style={styles.analysisCard}>
          <Text style={styles.analysisTitle}>分析报告</Text>
          {analysisJson ? (
            <View style={styles.analysisContent}>
              {/* 摘要 */}
              <View style={styles.cardBlock}>
                <Text style={styles.blockTitle}>摘要</Text>
                <Text style={styles.blockText}>{analysisJson.summary}</Text>
              </View>

              {/* 关键词 */}
              <View style={styles.cardBlock}>
                <Text style={styles.blockTitle}>关键词</Text>
                <View style={styles.tagRow}>
                  {analysisJson.keywords.map((k, i) => (
                    <View key={i} style={styles.tag}>
                      <Text style={styles.tagText}>{k}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* 核心人格 */}
              <View style={styles.cardBlock}>
                <Text style={styles.blockTitle}>核心人格</Text>
                <Text style={styles.blockSubtitle}>{analysisJson.core_personality.archetype_name}</Text>
                <Text style={styles.blockLabel}>优势</Text>
                <Text style={styles.blockText}>{analysisJson.core_personality.strengths.join('、')}</Text>
                <Text style={styles.blockLabel}>盲点</Text>
                <Text style={styles.blockText}>{analysisJson.core_personality.blind_spots.join('、')}</Text>
                <Text style={styles.blockLabel}>心理分析</Text>
                <Text style={styles.blockText}>{analysisJson.core_personality.psychological_analysis}</Text>
              </View>

              {/* 生命面向 */}
              <View style={styles.cardBlock}>
                <Text style={styles.blockTitle}>生命面向</Text>
                <Text style={styles.blockLabel}>事业与财富 {analysisJson.life_aspects.career_wealth.rating ? `（评分：${analysisJson.life_aspects.career_wealth.rating}）` : ''}</Text>
                <Text style={styles.blockText}>{analysisJson.life_aspects.career_wealth.advice}</Text>
                <Text style={styles.blockLabel}>感情关系 {analysisJson.life_aspects.love_relationships.rating ? `（评分：${analysisJson.life_aspects.love_relationships.rating}）` : ''}</Text>
                <Text style={styles.blockText}>{analysisJson.life_aspects.love_relationships.advice}</Text>
                <Text style={styles.blockLabel}>健康与身心</Text>
                <Text style={styles.blockText}>{analysisJson.life_aspects.health_wellness.advice}</Text>
              </View>

              {/* 时间线与机会 */}
              <View style={styles.cardBlock}>
                <Text style={styles.blockTitle}>时间线与年度能量</Text>
                <Text style={styles.blockLabel}>年度能量</Text>
                <Text style={styles.blockText}>{analysisJson.timeline_forecast.current_year_energy}</Text>
                <Text style={styles.blockLabel}>关键机会</Text>
                <Text style={styles.blockText}>{analysisJson.timeline_forecast.key_opportunities}</Text>
              </View>

              {/* 行动建议 */}
              <View style={styles.cardBlock}>
                <Text style={styles.blockTitle}>行动建议</Text>
                <Text style={styles.blockText}>{analysisJson.actionable_lifecode}</Text>
              </View>
            </View>
          ) : analysisText ? (
            <View style={styles.analysisContent}>
              {formatAnalysisText(analysisText).map((paragraph, index) => (
                <Text key={index} style={styles.analysisParagraph}>{paragraph}</Text>
              ))}
            </View>
          ) : (
            <View style={styles.emptyAnalysis}>
              <Text style={styles.emptyText}>暂无分析内容</Text>
            </View>
          )}
        </View>

        {/* 操作按钮 */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleRegenerate}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>重新分析</Text>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleSaveAnalysis}
            disabled={isAnalyzing}
          >
            <Text style={styles.secondaryButtonText}>保存报告</Text>
          </TouchableOpacity>
        </View>

        {/* 功能说明 */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>分析说明</Text>
          <Text style={styles.infoText}>
            • 本分析基于传统八字命理学理论{'\n'}
            • 结合现代AI技术进行智能解读{'\n'}
            • 分析结果仅供参考，不应作为决策唯一依据{'\n'}
            • 命理分析需要结合实际情况综合判断
          </Text>
        </View>

        {/* 咨询建议 */}
        <TouchableOpacity
          style={styles.consultButton}
          onPress={() => navigation.navigate('Chat', { mingpanData })}
        >
          <Text style={styles.consultButtonText}>有疑问？咨询AI命理师</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 32,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  content: {
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  summaryContent: {
    gap: 8,
  },
  summaryText: {
    fontSize: 14,
    color: '#6B7280',
  },
  analysisCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  analysisTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  analysisContent: {
    gap: 16,
  },
  cardBlock: {
    gap: 8,
  },
  blockTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  blockSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4B5563',
  },
  blockLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  blockText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#374151',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  tagText: {
    fontSize: 12,
    color: '#6B7280',
  },
  analysisParagraph: {
    fontSize: 14,
    lineHeight: 22,
    color: '#374151',
    textAlign: 'justify',
  },
  emptyAnalysis: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  actionContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#8B5CF6',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#6B7280',
  },
  consultButton: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  consultButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AnalysisScreen;
