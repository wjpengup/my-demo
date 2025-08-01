<template>
  <div class="watermark-wrapper" ref="wrapperRef">
    <!-- 主水印层 -->
    <canvas ref="primaryCanvas" class="watermark-canvas" />
    <!-- 备用水印层 (防删除) -->
    <canvas ref="backupCanvas" class="watermark-canvas" />
    <!-- 内容插槽 -->
    <slot />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';

// 水印配置参数
const props = defineProps({
  // 水印文本，支持字符串或数组（多行）
  text: {
    type: [String, Array],
    default: '内部机密',
  },
  // 字体大小
  fontSize: {
    type: Number,
    default: 16,
  },
  // 字体类型
  fontFamily: {
    type: String,
    default: 'Arial, sans-serif',
  },
  // 字体颜色
  color: {
    type: String,
    default: 'rgba(0, 0, 0, 0.1)',
  },
  // 旋转角度(度)
  rotate: {
    type: Number,
    default: -15,
  },
  // 透明度
  opacity: {
    type: Number,
    default: 1,
    validator: (v: number) => v >= 0 && v <= 1,
  },
  // 水平间距
  gapX: {
    type: Number,
    default: 120,
  },
  // 垂直间距
  gapY: {
    type: Number,
    default: 80,
  },
  // 单个水印宽度
  width: {
    type: Number,
    default: 150,
  },
  // 单个水印高度
  height: {
    type: Number,
    default: 100,
  },
  // 是否全屏显示
  fullPage: {
    type: Boolean,
    default: false,
  },
  // 防篡改级别: high/medium/low
  securityLevel: {
    type: String,
    default: 'high',
    validator: (v: string) => ['high', 'medium', 'low'].includes(v),
  },
});

// DOM引用
const wrapperRef = ref<HTMLDivElement | null>(null);
const primaryCanvas = ref<HTMLCanvasElement | null>(null);
const backupCanvas = ref<HTMLCanvasElement | null>(null);
let observer: MutationObserver | null = null;
let checkTimer: number | null = null;

// 处理文本输入，统一转为字符串数组
const processText = (input: string | any[]): string[] => {
  if (Array.isArray(input)) {
    return input
      .map(item => typeof item === 'string' ? item : String(item))
      .filter(text => text.trim().length > 0);
  }
  return typeof input === 'string' && input.trim() ? [input] : ['内部机密'];
};

// 绘制水印
const drawWatermark = (canvas: HTMLCanvasElement | null) => {
  if (!canvas || !wrapperRef.value) return;

  // 获取容器尺寸
  const { width, height } = props.fullPage
    ? { width: window.innerWidth, height: window.innerHeight }
    : wrapperRef.value.getBoundingClientRect();

  // 设置canvas尺寸
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 准备文本
  const textList = processText(props.text);
  const lineHeight = props.fontSize * 1.5;
  const totalHeight = textList.length * lineHeight;

  // 设置绘制样式
  ctx.fillStyle = props.color;
  ctx.font = `${props.fontSize}px ${props.fontFamily}`;
  ctx.globalAlpha = props.opacity;
  ctx.rotate((props.rotate * Math.PI) / 180);

  // 绘制水印网格
  for (let x = -props.width; x < width; x += props.width + props.gapX) {
    for (let y = -props.height; y < height; y += props.height + props.gapY) {
      ctx.save();
      ctx.translate(x, y);

      // 多行文本居中绘制
      textList.forEach((text, index) => {
        const yPos = (index * lineHeight) - (totalHeight / 2) + props.fontSize;
        ctx.fillText(text, 0, yPos);
      });

      ctx.restore();
    }
  }
};

// 重新绘制所有水印
const redrawAll = () => {
  drawWatermark(primaryCanvas.value);
  drawWatermark(backupCanvas.value);
};

// 初始化防篡改监控
const initProtection = () => {
  if (props.securityLevel === 'low' || !wrapperRef.value) return;

  // 监控DOM变化
  observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      const watermarks = [primaryCanvas.value, backupCanvas.value].filter(Boolean) as HTMLCanvasElement[];
      console.log('mutation', mutation, watermarks);
      // 检测水印删除
      mutation.removedNodes.forEach(node => {
        if (watermarks.includes(node as HTMLCanvasElement)) {
          redrawAll();
        }
      });

      // 检测水印属性修改
      if (mutation.type === 'attributes' && watermarks.includes(mutation.target as HTMLCanvasElement)) {
        redrawAll();
      }
    });
  });

  observer.observe(wrapperRef.value, {
    childList: true,
    attributes: true,
    subtree: true,
    attributeFilter: ['style', 'class', 'hidden'],
  });

  // 高安全级别定时检查
  if (props.securityLevel === 'high') {
    checkTimer = window.setInterval(() => {
      const check = (canvas: HTMLCanvasElement | null) => {
        if (!canvas) return true;
        return canvas.style.display === 'none' ||
               canvas.style.visibility === 'hidden' ||
               canvas.width === 0 ||
               canvas.height === 0;
      };

      if (check(primaryCanvas.value) || check(backupCanvas.value)) {
        redrawAll();
      }
    }, 800);
  }
};

// 窗口大小变化处理
const handleResize = () => {
  if (props.fullPage) redrawAll();
};

// 组件挂载时初始化
onMounted(() => {
  nextTick(() => {
    redrawAll();
    initProtection();
    window.addEventListener('resize', handleResize);
  });
});

// 监听属性变化
watch(props, () => nextTick(redrawAll), { deep: true });

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  if (observer) observer.disconnect();
  if (checkTimer) clearInterval(checkTimer);
});
</script>

<style scoped>
.watermark-wrapper {
  position: relative;
  width: 100%;
  min-height: 100%;
}

.watermark-canvas {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 9999;
  display: block !important;
  visibility: visible !important;
}

/* 备用水印使用不同层级 */
.watermark-canvas:nth-of-type(2) {
  z-index: 9998;
}
</style>
