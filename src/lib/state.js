import { reactive, ref } from 'vue';

// Estado de interfaz compartido entre pantallas.
export const ui = reactive({
  tab: 'today', // 'today' | 'calendar' | 'mizraj' | 'settings'
  dayOffset: 0, // días respecto de hoy en la pantalla "Hoy"
  locationSheet: false,
  toast: '',
});

// Reloj compartido (se actualiza cada 15 s y al volver a la app).
export const now = ref(new Date());
let timer = null;
export function startClock() {
  const tick = () => (now.value = new Date());
  clearInterval(timer);
  timer = setInterval(tick, 15000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
}

let toastTimer = null;
export function showToast(msg, ms = 3200) {
  ui.toast = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (ui.toast = ''), ms);
}
