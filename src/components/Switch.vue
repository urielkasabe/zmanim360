<template>
  <button
    type="button"
    role="switch"
    class="z-switch"
    :aria-checked="!!modelValue"
    :aria-label="label"
    @click="$emit('update:modelValue', !modelValue)"
  >
    <span class="z-switch-thumb"></span>
  </button>
</template>

<script setup>
defineProps({ modelValue: Boolean, label: String });
defineEmits(['update:modelValue']);
</script>

<style scoped>
.z-switch {
  background: var(--z-line);
  border: 0;
  border-radius: 999px;
  flex: none;
  height: 30px;
  padding: 0;
  position: relative;
  transition: background-color 0.2s ease;
  width: 50px;
}

/* área táctil de 44 px */
.z-switch::after {
  content: '';
  inset: -8px -2px;
  position: absolute;
}

.z-switch[aria-checked='true'] {
  background: var(--z-success);
}

.z-switch-thumb {
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  height: 26px;
  inset-inline-start: 2px;
  position: absolute;
  top: 2px;
  transition: transform 0.2s ease;
  width: 26px;
}

.z-switch[aria-checked='true'] .z-switch-thumb {
  transform: translateX(20px);
}

[dir='rtl'] .z-switch[aria-checked='true'] .z-switch-thumb {
  transform: translateX(-20px);
}
</style>
