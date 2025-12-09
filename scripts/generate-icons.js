const fs = require('fs');
const path = require('path');
const svg2img = require('svg2img');

const assetsDir = path.join(__dirname, '../assets');

// 图标配置
const iconConfigs = [
  {
    input: 'icon.svg',
    output: 'icon.png',
    width: 1024,
    height: 1024
  },
  {
    input: 'splash.svg',
    output: 'splash.png',
    width: 1242,
    height: 2688
  },
  {
    input: 'adaptive-icon.svg',
    output: 'adaptive-icon.png',
    width: 1024,
    height: 1024
  }
];

async function generateIcons() {
  console.log('开始生成应用图标...');
  
  for (const config of iconConfigs) {
    const inputPath = path.join(assetsDir, config.input);
    const outputPath = path.join(assetsDir, config.output);
    
    try {
      // 读取SVG文件
      const svgContent = fs.readFileSync(inputPath, 'utf8');
      
      console.log(`正在生成 ${config.output} (${config.width}x${config.height})...`);
      
      // 转换SVG到PNG
      svg2img(svgContent, {
        width: config.width,
        height: config.height,
        format: 'png'
      }, (error, buffer) => {
        if (error) {
          console.error(`生成 ${config.output} 失败:`, error);
          return;
        }
        
        // 保存PNG文件
        fs.writeFileSync(outputPath, buffer);
        console.log(`✓ ${config.output} 生成成功`);
      });
      
    } catch (error) {
      console.error(`处理 ${config.input} 失败:`, error);
    }
  }
  
  console.log('图标生成完成！');
}

// 运行脚本
generateIcons().catch(console.error);