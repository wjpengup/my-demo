<template>
  <div class="demo">姓名：张三 年龄：18 性别：男</div>
</template>
<script lang="ts" setup name="userInfo">
console.log('userInfo');
</script>
<style lang="scss" scoped>
.demo {
  color: $primary-color; // 直接使用全局变量
  border-radius: $border-radius;
  @include flex-center; // 直接使用全局混合器
}
</style>
