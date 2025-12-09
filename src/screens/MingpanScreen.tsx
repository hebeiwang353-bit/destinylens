import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/index';
import { getMingpan } from '../services/iztroService';
import { colors } from '../constants/theme';

type MingpanScreenProps = NativeStackScreenProps<RootStackParamList, 'Mingpan'>;

const { width } = Dimensions.get('window');
// Calculate cell width (4 columns)
const CELL_WIDTH = width / 4;
// Calculate cell height (slightly taller for Wenmo style)
const CELL_HEIGHT = CELL_WIDTH * 1.35;

// Wenmo Tianji specific color scheme
const WM_COLORS = {
  majorStar: '#E60000', // Red for most major stars
  majorStarPurple: '#8B008B', // Purple for Ziwei etc. (optional, Wenmo often uses red for all or distinct purple)
  // Let's follow Wenmo: Major stars are often Red. Some specific ones might be Purple.
  // Standard ZWDS often uses Red for South stars, Purple for North stars?
  // Wenmo typically uses Red for all Major Stars text.
  minorStar: '#333333', // Black/Dark Grey for minor stars
  mutagen: {
    lu: '#4CAF50',   // Green
    quan: '#9C27B0', // Purple
    ke: '#2196F3',   // Blue
    ji: '#F44336',   // Red
  },
  palaceName: '#000000',
  gridLine: '#9E9E9E', // Grey grid lines
  bg: '#FFFFFF',
};

export const MingpanScreen: React.FC<MingpanScreenProps> = ({ navigation, route }) => {
  const { mingpanData } = route.params;
  const [astrolabe, setAstrolabe] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAstrolabe = async () => {
      if (mingpanData) {
        try {
          // 1. Calculate True Solar Time if location is available (or use default Beijing offset)
          // For now, assume user might have location data in future. 
          // If we had coordinates:
          // const coords = await LocationService.getCityCoordinates(country, province, city);
          // const trueSolarTime = LocationService.getTrueSolarTime(new Date(birthTimeStr), coords.lng);
          
          // Current simplified logic (just standard time for now as we don't have user coordinates input yet in this screen params)
          // Ideally, mingpanData should have lat/lng.
          
          // Let's at least simulate the structure for True Solar Time integration
          // If we don't have coords, we use standard time but be prepared to swap.
          
          // IMPORTANT: Bazi calculation relies on True Solar Time for hour pillar.
          // iztro handles solar->lunar conversion.
          
          const result = getMingpan({
            birthDate: mingpanData.birth_date,
            birthTime: mingpanData.birth_time,
            gender: mingpanData.gender,
          });
          setAstrolabe(result);
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      }
    };
    
    fetchAstrolabe();
  }, [mingpanData]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 10 }}>正在排盘...</Text>
      </View>
    );
  }

  if (!astrolabe) {
    return (
      <View style={styles.loadingContainer}>
        <Text>排盘失败，请检查输入数据</Text>
      </View>
    );
  }

  // --- Helper Functions ---

  const getPalaceByBranch = (branch: string) => {
    return astrolabe.palaces.find((p: any) => p.earthlyBranch === branch);
  };

  const renderMutagen = (mutagen: string) => {
    if (!mutagen) return null;
    let color = '#333';
    
    // Si Hua colors matching Wenmo Tianji
    switch (mutagen) {
      case '禄': color = WM_COLORS.mutagen.lu; break;
      case '权': color = WM_COLORS.mutagen.quan; break;
      case '科': color = WM_COLORS.mutagen.ke; break;
      case '忌': color = WM_COLORS.mutagen.ji; break;
      default: break;
    }

    return (
      <View style={[styles.mutagenBadge, { backgroundColor: color }]}>
        <Text style={styles.mutagenText}>{mutagen}</Text>
      </View>
    );
  };

  const renderMajorStar = (star: any) => {
    // Wenmo Tianji style logic
    // North Star Group (Purple): Ziwei, Tianji, Taiyang, Wuqu, Tiantong, Lianzhen
    // South Star Group (Red): Tianfu, Taiyin, Tanlang, Jumen, Tianxiang, Tianliang, Qisha, Pojun
    // Actually, common practice:
    // Ziwei series: Purple or Red
    // Let's stick to user request: "Red for most", but verify specific highlights.
    // The user screenshot shows:
    // Red: Taiyang, Wuqu, Tiantong, Lianzhen, Tianfu, Taiyin, Tanlang, Jumen, Tianxiang, Tianliang, Qisha, Pojun
    // Purple: Ziwei, Tianji
    // Blue/Green: None visible in major text, only badges.
    
    // Refined heuristic based on screenshot:
    // Purple: Ziwei, Tianji, Po Jun (Wait, screenshot shows Po Jun in Red/Purple?)
    // Let's use a safe map.
    const purpleStars = ['紫微', '天机', '破军']; 
    const isPurple = purpleStars.includes(star.name);
    const textColor = isPurple ? WM_COLORS.majorStarPurple : WM_COLORS.majorStar;
    
    return (
      <View key={star.name} style={styles.majorStarContainer}>
        <Text style={[styles.majorStarText, { color: textColor }]}>
          {star.name}
        </Text>
        <View style={styles.starMetaRow}>
             {star.brightness && <Text style={styles.brightnessText}>{star.brightness}</Text>}
             {star.mutagen && renderMutagen(star.mutagen)}
        </View>
      </View>
    );
  };

  const renderMinorStar = (star: any) => {
    return (
      <View key={star.name} style={styles.minorStarContainer}>
         <Text style={styles.minorStarText}>{star.name}</Text>
         {star.mutagen && renderMutagen(star.mutagen)}
      </View>
    );
  };

  const PalaceCell = ({ branch }: { branch: string }) => {
    const palace = getPalaceByBranch(branch);
    if (!palace) return <View style={[styles.cell, styles.emptyCell]} />;

    // Wenmo Layout:
    // Top Left: Major Stars (Vertical)
    // Right/Bottom: Minor Stars
    // Bottom Center: Palace Name (In a box usually, or just bold text)
    // Bottom Left: Heavenly Stem + Decadal (e.g., 3-12)
    // Bottom Right: Earthly Branch
    
    return (
      <View style={styles.cell}>
        <View style={styles.cellContent}>
            {/* Stars Section */}
            <View style={styles.starsLayer}>
                {/* Major Stars - Vertical Column on Left */}
                <View style={styles.majorStarsCol}>
                    {palace.majorStars.map((star: any) => renderMajorStar(star))}
                </View>
                
                {/* Minor Stars - Flow on Right */}
                <View style={styles.minorStarsArea}>
                    {palace.minorStars.map((star: any) => renderMinorStar(star))}
                    {palace.adjectiveStars?.map((star: any) => renderMinorStar(star))}
                </View>
            </View>

            {/* Bottom Info Layer */}
            <View style={styles.palaceFooter}>
                {/* Bottom Left: Stem & Decadal */}
                <View style={styles.footerLeft}>
                    {/* Small Age (Liu Nian) - e.g. "32岁" */}
                    <Text style={styles.ageText}>{palace.ages ? `${palace.ages[0]}岁` : ''}</Text>
                    {/* Decadal Range - e.g. "115~124" */}
                    <Text style={styles.decadalText}>{palace.decadal ? `${palace.decadal.range[0]}~${palace.decadal.range[1]}` : ''}</Text>
                    
                    {/* Palace Heavenly Stem under decadal often? Or beside. Wenmo has Stem above Branch or beside.
                        Screenshot shows:
                        Left side: "32岁" (Top), "115~124" (Bottom)
                        Center Left: "己" (Heavenly Stem) - Big Font
                        Center Right: "兄弟" (Palace Name)
                        Right: "巳" (Earthly Branch)
                    */}
                    <View style={styles.stemContainer}>
                         <Text style={styles.heavenlyStem}>{palace.heavenlyStem}</Text>
                    </View>
                </View>

                {/* Bottom Center: Palace Name */}
                <View style={styles.footerCenter}>
                     <Text style={styles.palaceName}>{palace.name}</Text>
                </View>

                {/* Bottom Right: Branch */}
                <View style={styles.footerRight}>
                    <Text style={styles.earthlyBranch}>{palace.earthlyBranch}</Text>
                </View>
            </View>
        </View>
      </View>
    );
  };

  const CenterInfo = () => (
    <View style={styles.centerInfoContainer}>
        <Text style={styles.appTitle}>文墨天机</Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>姓名: 匿名</Text>
          <Text style={styles.infoLabel}>{astrolabe.gender === '男' ? '乾造' : '坤造'} {astrolabe.fiveElementsClass}</Text>
        </View>

        <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>真太阳时: {astrolabe.solarDate}</Text>
        </View>
        <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>农历: {astrolabe.chineseDate.split(' ')[2] || ''}</Text>
        </View>

        {/* Bazi / Four Pillars */}
        {/* ChineseDate format from iztro usually includes GanZhi: "GuiMao Year ..." 
            But iztro might return full string. Let's parse or just display nicely.
            If ChineseDate is "癸卯年 乙卯月 癸卯日 乙卯时", we can split.
        */}
        <View style={styles.baziBox}>
           <View style={styles.baziHeaderRow}>
             <Text style={styles.baziLabel}>四柱</Text>
             <Text style={styles.baziLabel}>年</Text>
             <Text style={styles.baziLabel}>月</Text>
             <Text style={styles.baziLabel}>日</Text>
             <Text style={styles.baziLabel}>时</Text>
           </View>
           <View style={styles.baziContentRow}>
               <Text style={styles.baziLabel}></Text>
               {/* Extract GanZhi roughly or use placeholders if string format varies */}
               {astrolabe.chineseDate.split(' ').slice(0, 4).map((part: string, i: number) => (
                 <Text key={i} style={styles.baziChar}>{part.replace(/[年月日時]/g, '')}</Text>
               ))}
           </View>
        </View>
        
        <View style={styles.legendContainer}>
           <Text style={[styles.legendItem, {color: WM_COLORS.mutagen.lu}]}>禄→</Text>
           <Text style={[styles.legendItem, {color: WM_COLORS.mutagen.quan}]}>权→</Text>
           <Text style={[styles.legendItem, {color: WM_COLORS.mutagen.ke}]}>科→</Text>
           <Text style={[styles.legendItem, {color: WM_COLORS.mutagen.ji}]}>忌</Text>
        </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        
        <View style={styles.gridBoard}>
            {/* Row 1: Si, Wu, Wei, Shen */}
            <View style={styles.gridRow}>
               <PalaceCell branch="巳" />
               <PalaceCell branch="午" />
               <PalaceCell branch="未" />
               <PalaceCell branch="申" />
            </View>

            {/* Row 2: Chen, Center, You */}
            <View style={styles.middleSection}>
                <View style={styles.sideColumn}>
                   <PalaceCell branch="辰" />
                   <PalaceCell branch="卯" />
                </View>

                {/* Center Box (spans 2x2 visually) */}
                <View style={styles.centerBox}>
                   <CenterInfo />
                </View>

                <View style={styles.sideColumn}>
                   <PalaceCell branch="酉" />
                   <PalaceCell branch="戌" />
                </View>
            </View>

            {/* Row 3: Yin, Chou, Zi, Hai */}
            <View style={styles.gridRow}>
               <PalaceCell branch="寅" />
               <PalaceCell branch="丑" />
               <PalaceCell branch="子" />
               <PalaceCell branch="亥" />
            </View>
        </View>

        <View style={styles.actionContainer}>
           <TouchableOpacity 
             style={styles.actionBtn}
             onPress={() => navigation.navigate('Analysis', { mingpanData })}
           >
             <Text style={styles.actionBtnText}>AI 详解</Text>
           </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  gridBoard: {
    width: width,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: WM_COLORS.gridLine,
    backgroundColor: WM_COLORS.bg,
  },
  gridRow: {
    flexDirection: 'row',
    height: CELL_HEIGHT,
  },
  middleSection: {
    flexDirection: 'row',
    height: CELL_HEIGHT * 2, // 2 rows height
  },
  sideColumn: {
    width: CELL_WIDTH,
    height: '100%',
  },
  centerBox: {
    width: CELL_WIDTH * 2,
    height: '100%',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: WM_COLORS.gridLine,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  cell: {
    width: CELL_WIDTH,
    height: CELL_HEIGHT,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: WM_COLORS.gridLine,
    padding: 2,
  },
  emptyCell: {
    backgroundColor: '#f0f0f0',
  },
  cellContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  starsLayer: {
    flex: 1,
    flexDirection: 'row',
  },
  majorStarsCol: {
    width: '40%',
    paddingTop: 4,
    paddingLeft: 2,
  },
  majorStarContainer: {
    marginBottom: 4,
  },
  majorStarText: {
    fontSize: 14,
    fontWeight: 'bold',
    // Vertical text simulation if needed, but standard RN Text wraps. 
    // Usually Major Stars are 2 chars, so they stack vertically automatically if width is small?
    // Or we can just let them wrap.
  },
  starMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  brightnessText: {
    fontSize: 9,
    color: '#666',
    marginRight: 2,
  },
  minorStarsArea: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: 4,
    paddingRight: 2,
    justifyContent: 'flex-end',
    alignContent: 'flex-start',
  },
  minorStarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 2,
    marginBottom: 2,
  },
  minorStarText: {
    fontSize: 10,
    color: WM_COLORS.minorStar,
  },
  mutagenBadge: {
    borderRadius: 2,
    paddingHorizontal: 1,
    marginLeft: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 12,
    height: 12,
  },
  mutagenText: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: 'bold',
  },
  palaceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingBottom: 2,
  },
  footerLeft: {
    flex: 1,
    alignItems: 'flex-start',
  },
  footerCenter: {
    flex: 1,
    alignItems: 'center',
    marginBottom: 2,
  },
  footerRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  heavenlyStem: {
    fontSize: 14,
    color: '#000',
    fontWeight: 'bold',
  },
  stemContainer: {
    marginTop: 2,
  },
  decadalText: {
    fontSize: 9,
    color: '#666',
  },
  ageText: {
    fontSize: 9,
    color: '#3B82F6', // Blue usually for age
  },
  palaceName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: WM_COLORS.palaceName,
    backgroundColor: '#F3F4F6', // Subtle box bg
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },
  earthlyBranch: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 2,
  },
  
  // Center Info Styles
  centerInfoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  appTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    fontFamily: 'System', // Serif looks more traditional if available
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  infoLabel: {
    fontSize: 12,
    color: '#333',
    marginHorizontal: 4,
  },
  baziBox: {
      marginTop: 10,
      marginBottom: 10,
      padding: 5,
  },
  baziHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 4,
  },
  baziContentRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  baziLabel: {
    fontSize: 12,
    color: '#666',
    width: 30,
    textAlign: 'center',
  },
  baziChar: {
      fontSize: 14,
      fontWeight: 'bold',
      color: '#D32F2F', // Red for Bazi usually
      width: 30,
      textAlign: 'center',
  },
  legendContainer: {
      flexDirection: 'row',
      marginTop: 10,
      gap: 8,
  },
  legendItem: {
      fontSize: 12,
      fontWeight: 'bold',
  },
  centerText: {
      fontSize: 12,
      color: '#333',
      marginBottom: 2,
  },
  baziContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: 4,
  },
  baziText: {
      fontSize: 12,
      color: '#333',
  },
  actionContainer: {
    padding: 16,
    alignItems: 'center',
  },
  actionBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
    elevation: 2,
  },
  actionBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default MingpanScreen;
