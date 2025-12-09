/**
 * 登录屏幕组件
 * 用户手机号登录界面
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAuthStore } from '@/stores/authStore';
import { useMingpanStore } from '@/stores/mingpanStore';
import { useQuestionStore } from '@/stores/questionStore';
import { RootStackParamList } from '@/types';
import { validatePhone, validatePassword } from '@/utils';

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;

/**
 * 登录屏幕组件
 */
const LoginScreen: React.FC = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { login, isLoading, error, clearError } = useAuthStore();
  const { loadUserMingpans } = useMingpanStore();
  const { loadUserQuestions } = useQuestionStore();
  
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // 清除错误信息
  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  /**
   * 验证手机号
   */
  const validatePhoneInput = (value: string): boolean => {
    if (!value) {
      setPhoneError('请输入手机号');
      return false;
    }
    if (!validatePhone(value)) {
      setPhoneError('手机号格式不正确');
      return false;
    }
    setPhoneError('');
    return true;
  };

  /**
   * 验证密码
   */
  const validatePasswordInput = (value: string): boolean => {
    if (!value) {
      setPasswordError('请输入密码');
      return false;
    }
    const validation = validatePassword(value);
    if (!validation.valid) {
      setPasswordError(validation.message);
      return false;
    }
    setPasswordError('');
    return true;
  };

  /**
   * 处理登录
   */
  const handleLogin = async () => {
    // 验证输入
    const isPhoneValid = validatePhoneInput(phone);
    const isPasswordValid = validatePasswordInput(password);

    if (!isPhoneValid || !isPasswordValid) {
      return;
    }

    try {
      const success = await login(phone, password);
      if (success) {
        /**
         * 登录成功后加载用户历史并根据是否有命盘跳转
         */
        const user = useAuthStore.getState().user;
        if (user?.id) {
          try {
            await Promise.all([
              loadUserMingpans(user.id),
              loadUserQuestions(user.id, 50),
            ]);
          } catch {}
        }

        const hasMingpans = (useMingpanStore.getState().mingpans || []).length > 0;
        navigation.replace(hasMingpans ? 'History' : 'Home');
      } else {
        // 登录失败，显示错误信息
        Alert.alert('登录失败', error || '手机号或密码错误');
      }
    } catch {
      Alert.alert('登录失败', '网络连接失败，请检查网络设置');
    }
  };

  /**
   * 跳转到注册页面
   */
  const navigateToRegister = () => {
    navigation.navigate('Register');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* 顶部装饰 */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <View style={styles.icon}>
              <Text style={styles.iconText}>命</Text>
            </View>
          </View>
          <Text style={styles.title}>欢迎回来</Text>
          <Text style={styles.subtitle}>登录您的账号，开始命理之旅</Text>
        </View>

        {/* 登录表单 */}
        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>手机号</Text>
            <TextInput
              style={[styles.input, phoneError && styles.inputError]}
              placeholder="请输入手机号"
              placeholderTextColor="#9CA3AF"
              value={phone}
              onChangeText={(text) => {
                setPhone(text);
                if (phoneError) validatePhoneInput(text);
              }}
              onBlur={() => validatePhoneInput(phone)}
              keyboardType="phone-pad"
              maxLength={11}
            />
            {phoneError ? (
              <Text style={styles.errorText}>{phoneError}</Text>
            ) : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>密码</Text>
            <TextInput
              style={[styles.input, passwordError && styles.inputError]}
              placeholder="请输入密码"
              placeholderTextColor="#9CA3AF"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) validatePasswordInput(text);
              }}
              onBlur={() => validatePasswordInput(password)}
              secureTextEntry
            />
            {passwordError ? (
              <Text style={styles.errorText}>{passwordError}</Text>
            ) : null}
          </View>

          {/* 登录按钮 */}
          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.loginButtonText}>
              {isLoading ? '登录中...' : '登录'}
            </Text>
          </TouchableOpacity>

          {/* 注册链接 */}
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>还没有账号？</Text>
            <TouchableOpacity onPress={navigateToRegister}>
              <Text style={styles.registerLink}>立即注册</Text>
            </TouchableOpacity>
          </View>

          {/* 错误提示 */}
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.serverErrorText}>{error}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  iconContainer: {
    marginBottom: 20,
  },
  icon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6B46C1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  iconText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  formContainer: {
    paddingHorizontal: 32,
    paddingBottom: 40,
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
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    marginTop: 4,
  },
  loginButton: {
    backgroundColor: '#6B46C1',
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#6B46C1',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loginButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  registerText: {
    fontSize: 16,
    color: '#6B7280',
  },
  registerLink: {
    fontSize: 16,
    color: '#6B46C1',
    fontWeight: '600',
    marginLeft: 4,
  },
  errorContainer: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  serverErrorText: {
    color: '#DC2626',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default LoginScreen;
