import React, { useLayoutEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuthStore } from '../stores/authStore';
import { useMingpanStore } from '../stores/mingpanStore';
import { RootStackParamList } from '../types';
import { BaziCalculator } from '../utils/baziCalculator';

type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;

/**
 * 首页个人信息输入界面
 * 用户输入出生日期时间、地理位置和性别，用于生成命盘
 */
export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [birthDate, setBirthDate] = useState(new Date());
  const [birthTime, setBirthTime] = useState(new Date());
  const [personName, setPersonName] = useState('');
  const [tempDate, setTempDate] = useState(new Date());
  const [tempTime, setTempTime] = useState(new Date());
  const [location, setLocation] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { user } = useAuthStore();
  const { saveMingpan, mingpans, mingpanHistory } = useMingpanStore();

  /**
   * 设置左上角返回按钮（二次登录/有历史用户从图一进入图二时返回图一）
   */
  useLayoutEffect(() => {
    const hasHistory = (mingpans && mingpans.length > 0) || (mingpanHistory && mingpanHistory.length > 0);
    if (hasHistory) {
      navigation.setOptions({
        headerLeft: () => (
          <TouchableOpacity onPress={() => navigation.navigate('History')} style={styles.headerBack}>
            <Text style={styles.headerBackText}>返回</Text>
          </TouchableOpacity>
        ),
      });
    } else {
      navigation.setOptions({ headerLeft: undefined });
    }
  }, [navigation, mingpans, mingpanHistory]);

  /**
   * 处理日期选择（临时状态）
   */
  const onDateChange = (_event: any, selectedDate?: Date) => {
    if (selectedDate) {
      setTempDate(selectedDate);
    }
  };

  /**
   * 确认日期选择
   */
  const confirmDate = () => {
    setBirthDate(tempDate);
    setShowDatePicker(false);
  };

  /**
   * 处理时间选择（临时状态）
   */
  const onTimeChange = (_event: any, selectedTime?: Date) => {
    if (selectedTime) {
      setTempTime(selectedTime);
    }
  };

  /**
   * 确认时间选择
   */
  const confirmTime = () => {
    setBirthTime(tempTime);
    setShowTimePicker(false);
  };

  /**
   * 打开日期选择器
   */
  const openDatePicker = () => {
    setTempDate(birthDate);
    setShowDatePicker(true);
  };

  /**
   * 打开时间选择器
   */
  const openTimePicker = () => {
    setTempTime(birthTime);
    setShowTimePicker(true);
  };

  /**
   * 验证输入数据
   */
  const validateInputs = (): boolean => {
    if (!personName.trim()) {
      Alert.alert('提示', '请输入命盘姓名');
      return false;
    }
    if (!location.trim()) {
      Alert.alert('提示', '请输入出生地点');
      return false;
    }

    // 验证日期不能是未来的时间
    const now = new Date();
    if (birthDate > now) {
      Alert.alert('提示', '出生日期不能是未来的时间');
      return false;
    }

    return true;
  };

  /**
   * 生成命盘
   */
  const handleGenerateMingpan = async () => {
    if (!validateInputs()) {
      return;
    }

    setIsLoading(true);
    try {
      // 格式化日期和时间
      const dateStr = birthDate.toISOString().split('T')[0];
      const timeStr = birthTime.toTimeString().slice(0, 5);

      // 计算八字
      const baziData = BaziCalculator.calculateBazi(dateStr, timeStr, gender);
      
      // 计算五行分布
      const wuxingData = BaziCalculator.calculateWuxing(baziData);
      
      // 计算十神
      const shishen = BaziCalculator.calculateShishen(baziData);

      // 保存到状态管理
      const mingpanData = {
        user_id: user?.id || '',
        person_name: personName.trim(),
        birth_date: dateStr,
        birth_time: timeStr,
        birth_province: '北京市', // 简化处理，实际需要地理位置解析
        birth_city: location,
        birth_county: '',
        gender,
        bazi_data: baziData,
        wuxing_data: wuxingData,
        shishen_data: shishen,
      };

      const savedMingpan = await saveMingpan(mingpanData);

      // 导航到命盘展示页面
      if (savedMingpan && typeof savedMingpan !== 'boolean') {
        navigation.navigate('Mingpan', { mingpanData: savedMingpan });
      } else {
        Alert.alert('错误', '保存命盘失败，请重试');
        return;
      }
    } catch (error) {
      Alert.alert('错误', '生成命盘失败，请重试');
      console.error('生成命盘错误:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 格式化日期显示
   */
  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  /**
   * 格式化时间显示
   */
  const formatTime = (time: Date): string => {
    return time.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>AI智能算命</Text>
          <Text style={styles.subtitle}>输入您的出生信息，获取专业命理分析</Text>
        </View>

        <View style={styles.form}>
          {/* 命盘姓名 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>命盘姓名</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入命盘姓名"
              value={personName}
              onChangeText={setPersonName}
              placeholderTextColor="#9CA3AF"
              maxLength={20}
            />
          </View>
          {/* 性别选择 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>性别</Text>
            <View style={styles.genderContainer}>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  gender === 'male' && styles.genderButtonActive
                ]}
                onPress={() => setGender('male')}
              >
                <Text style={[
                  styles.genderButtonText,
                  gender === 'male' && styles.genderButtonTextActive
                ]}>
                  男
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  gender === 'female' && styles.genderButtonActive
                ]}
                onPress={() => setGender('female')}
              >
                <Text style={[
                  styles.genderButtonText,
                  gender === 'female' && styles.genderButtonTextActive
                ]}>
                  女
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 出生日期选择 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>出生日期</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={openDatePicker}
            >
              <Text style={styles.dateButtonText}>{formatDate(birthDate)}</Text>
            </TouchableOpacity>
          </View>

          {/* 出生时间选择 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>出生时间</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={openTimePicker}
            >
              <Text style={styles.dateButtonText}>{formatTime(birthTime)}</Text>
            </TouchableOpacity>
          </View>

          {/* 出生地点输入 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>出生地点</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入出生地点（如：北京市）"
              value={location}
              onChangeText={setLocation}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* 生成命盘按钮 */}
          <TouchableOpacity
            style={[styles.generateButton, isLoading && styles.buttonDisabled]}
            onPress={handleGenerateMingpan}
            disabled={isLoading}
          >
            <Text style={styles.generateButtonText}>
              {isLoading ? '正在生成...' : '生成命盘'}
            </Text>
          </TouchableOpacity>

          {/* 功能说明 */}
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionTitle}>功能说明</Text>
            <Text style={styles.descriptionText}>
              • 根据您的出生信息生成八字命盘{'\n'}
              • 分析五行分布和十神关系{'\n'}
              • 提供专业的命理分析报告{'\n'}
              • 支持AI智能问答咨询
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* 自定义日期选择器 Modal */}
      <Modal
        visible={showDatePicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowDatePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.pickerContainer}>
            <View style={styles.pickerHeader}>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>
              <Text style={styles.pickerTitle}>选择出生日期</Text>
              <TouchableOpacity onPress={confirmDate}>
                <Text style={styles.confirmButtonText}>确认</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={tempDate}
              mode="date"
              display="spinner"
              onChange={onDateChange}
              maximumDate={new Date()}
              locale="zh-CN"
              textColor="#000000" // 黑色文字
              themeVariant="light"
              style={styles.dateTimePicker}
            />
          </View>
        </View>
      </Modal>

      {/* 自定义时间选择器 Modal */}
      <Modal
        visible={showTimePicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTimePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.pickerContainer}>
            <View style={styles.pickerHeader}>
              <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>
              <Text style={styles.pickerTitle}>选择出生时间</Text>
              <TouchableOpacity onPress={confirmTime}>
                <Text style={styles.confirmButtonText}>确认</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={tempTime}
              mode="time"
              display="spinner"
              onChange={onTimeChange}
              locale="zh-CN"
              textColor="#000000" // 黑色文字
              themeVariant="light"
              style={styles.dateTimePicker}
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  genderButtonActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  genderButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  genderButtonTextActive: {
    color: '#FFFFFF',
  },
  dateButton: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
  },
  dateButtonText: {
    fontSize: 16,
    color: '#1F2937',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
  },
  generateButton: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  buttonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  descriptionContainer: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 8,
  },
  descriptionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  headerBack: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  headerBackText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  // Picker Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  pickerContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6B7280',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000', // 黑色确认按钮
  },
  pickerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  dateTimePicker: {
    height: 200,
    width: '100%',
  },
});

export default HomeScreen;
