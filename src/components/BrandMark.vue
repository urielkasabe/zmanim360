<template>
  <!-- Logo: ז dorada (David Libre Medium) sobre el cuadro azul; el tamaño lo define .z-brand-mark del componente padre -->
  <span class="z-brand-mark" aria-hidden="true">
    <svg class="z-brand-glyph" viewBox="0 0 100 100" focusable="false">
      <path :d="BRAND_GLYPH" />
    </svg>
  </span>
</template>

<script setup>
import { BRAND_GLYPH } from './brandGlyph.js';
</script>

<style scoped>
.z-brand-glyph {
  display: block;
  width: 100%;
  height: 100%;
  fill: #e7c880;
}
</style>
