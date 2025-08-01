<template>
  <svg :style="iconStyle" aria-hidden="true">
    <use :xlink:href="symbolId" :fill="fill" />
  </svg>
</template>

<script lang="ts" setup name="SvgIcon">
import { computed, CSSProperties } from 'vue';
interface SvgProps {
  name: string;
  prefix?: string;
  fill: string;
  iconStyle?: CSSProperties;
}
const props = withDefaults(defineProps<SvgProps>(), {
  prefix: 'icon',
  iconStyle: () => ({ width: '14px', height: '14px' })
});

const symbolId = computed(() => `#${props.prefix}-${props.name}`);
</script>
