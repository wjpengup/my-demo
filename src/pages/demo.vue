<template>
  <div class="outer">
    <Watermark text="机密文档" />

    <!-- 多行文本 -->
    <Watermark :text="['张三', 'ID:10086', '2024-05-20']" color="rgba(255, 0, 0, 0.15)" />

    <!-- 全屏高安全级别 -->
    <Watermark text="系统专用" fullPage securityLevel="high" :rotate="-20" :fontSize="18">
      <p class="demo">全屏幕全屏幕全屏幕全屏幕全屏幕全屏幕全屏幕全屏幕全屏幕全屏幕</p>
    </Watermark>
  </div>
</template>
<script lang="ts" setup name="userInfo">
import Watermark from '@/components/Watermark/index.vue'
console.log('userInfo');
</script>
<style lang="scss" scoped>
.outer {
  height: 300px;
}

.demo {
  color: $primary-color; // 直接使用全局变量
  border-radius: $border-radius;
  @include flex-center; // 直接使用全局混合器
}
</style>
