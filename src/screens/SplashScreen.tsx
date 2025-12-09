/**
 * 启动屏幕组件
 * 应用启动时的欢迎界面，处理自动登录检查
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAuthStore } from '../stores/authStore';
import { useMingpanStore } from '../stores/mingpanStore';
import { useQuestionStore } from '../stores/questionStore';
import { RootStackParamList } from '../types';

type SplashScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Splash'>;

/**
 * 启动屏幕组件
 */
const SplashScreen: React.FC = () => {
  const navigation = useNavigation<SplashScreenNavigationProp>();
  const { checkAuthStatus, isAuthenticated } = useAuthStore();
  const { loadUserMingpans } = useMingpanStore();
  const { loadUserQuestions } = useQuestionStore();
  
  // 动画值
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // 启动动画
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // 检查认证状态
    const bootstrap = async () => {
      try {
        await checkAuthStatus();
        const user = useAuthStore.getState().user;
        if (user?.id) {
          try {
            await Promise.all([
              loadUserMingpans(user.id),
              loadUserQuestions(user.id, 50),
            ]);
          } catch (e) {}
        }
      } catch (error) {
        console.error('认证检查失败:', error);
      }
    };

    // 延迟2秒后导航到相应页面
    const timer = setTimeout(async () => {
      await bootstrap();
      const isAuthed = useAuthStore.getState().isAuthenticated;
      if (isAuthed) {
        const hasMingpans = (useMingpanStore.getState().mingpans || []).length > 0;
        navigation.replace(hasMingpans ? 'History' : 'Home');
      } else {
        navigation.replace('Login');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigation, checkAuthStatus, isAuthenticated, fadeAnim, scaleAnim]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* 应用图标 */}
        <View style={styles.iconContainer}>
          <View style={styles.icon}>
            <Text style={styles.iconText}>命</Text>
          </View>
        </View>

        {/* 应用名称 */}
        <Text style={styles.appName}>DestinyLens</Text>
        
        {/* 副标题 */}
        <Text style={styles.subtitle}>智能命理分析</Text>
        
        {/* 装饰元素 */}
        <View style={styles.decorations}>
          <View style={[styles.circle, styles.circle1]} />
          <View style={[styles.circle, styles.circle2]} />
          <View style={[styles.circle, styles.circle3]} />
        </View>
      </Animated.View>

      {/* 加载指示器 */}
      <View style={styles.loadingContainer}>
        <View style={styles.loadingDot} />
        <View style={[styles.loadingDot, styles.loadingDot2]} />
        <View style={[styles.loadingDot, styles.loadingDot3]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    marginBottom: 100,
  },
  iconContainer: {
    marginBottom: 30,
  },
  icon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  iconText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#8B5CF6',
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#E0E7FF',
    marginBottom: 40,
  },
  decorations: {
    position: 'absolute',
    top: -50,
    left: -50,
    right: -50,
    bottom: -50,
  },
  circle: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 50,
  },
  circle1: {
    width: 80,
    height: 80,
    top: 50,
    right: 30,
  },
  circle2: {
    width: 60,
    height: 60,
    bottom: 80,
    left: 40,
  },
  circle3: {
    width: 40,
    height: 40,
    top: 120,
    left: 20,
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 100,
    flexDirection: 'row',
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 4,
  },
  loadingDot2: {
    opacity: 0.7,
  },
  loadingDot3: {
    opacity: 0.4,
  },
});

export default SplashScreen;
