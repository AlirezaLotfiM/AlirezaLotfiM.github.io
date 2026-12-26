<script setup>
import { computed, ref, watch } from 'vue';

const online = ref(true);
const issued = ref(104);
const called = ref(104);
const props = defineProps({ english: Boolean });
const digits = n => props.english ? String(n) : String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);

const processing = computed(() => online.value && called.value < issued.value);
watch(processing, (active, _, cleanup) => {
  if (!active) return;
  const timer = setInterval(() => called.value++, 1800);
  cleanup(() => clearInterval(timer));
});
</script>

<template>
  <section class="queue" :aria-label="english ? 'Queue simulator' : 'شبیه‌ساز نوبت‌دهی'">
    <header>
      <strong>{{ english ? 'Queue demo' : 'شبیه‌ساز شعبه' }}</strong>
      <button :class="{ offline: !online }" @click="online = !online">
        {{ english ? (online ? 'Disconnect' : 'Reconnect') : (online ? 'قطع ارتباط' : 'اتصال دوباره') }}
      </button>
    </header>
    <div class="stub">
      <div class="serial" dir="ltr"><b>ALM / Q</b><span>BRANCH 01</span></div>
      <div class="number" :key="issued">{{ digits(issued) }}</div>
      <div class="barcode" aria-hidden="true"></div>
      <div class="readout" role="status">
        <span>{{ english ? 'Calling' : 'فراخوان' }} {{ digits(called) }}</span>
        <span>{{ english ? (online ? 'Online' : 'Offline') : (online ? 'متصل' : 'آفلاین') }} · {{ digits(issued - called) }} {{ english ? 'waiting' : 'در صف' }}</span>
      </div>
    </div>
    <div class="flow" :class="{ paused: !online }" aria-hidden="true">
      <span>{{ english ? 'Kiosk' : 'کیوسک' }}</span>
      <i :key="called" :class="{ running: processing }"></i>
      <span>{{ english ? 'Counter' : 'باجه' }} · {{ digits(called) }}</span>
    </div>
    <p class="hint">{{ online
      ? (processing ? (english ? 'Calling tickets in order…' : 'نوبت‌ها به‌ترتیب فراخوان می‌شوند…')
        : (english ? 'Try disconnecting before taking a ticket.' : 'برای تست آفلاین، ارتباط را قطع کنید و نوبت بگیرید.'))
      : (english ? 'Tickets stay here until you reconnect.' : 'نوبت‌ها تا اتصال دوباره در کیوسک می‌مانند.') }}</p>
    <button class="issue" @click="issued++">{{ english ? 'Take a ticket' : 'دریافت نوبت' }} <span aria-hidden="true">＋</span></button>
  </section>
</template>

<style scoped>
.queue {
  background: radial-gradient(#ffffff24 1px, transparent 1px) 0 0 / 14px 14px, #102725;
  color: #f3fffb;
  border-radius: 22px;
  padding: 18px 22px 22px;
  box-shadow: inset 0 0 0 1px #ffffff25;
  --mint: #89f4c4;
}
.is-paper .queue { --mint: #ffca93; background-color: #39281e; }
header, .serial, .readout, .issue {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
button { font: inherit; cursor: pointer; border: 0; background: transparent; color: var(--mint); }
header button { font-size: .82rem; padding: 8px 0; text-decoration: underline dotted; text-underline-offset: 5px; }
.offline { color: #ffcb88; }
.stub {
  background: #fffdf6;
  color: #142823;
  max-width: 235px;
  margin: 22px auto 28px;
  transform: rotate(-3deg);
  box-shadow: 5px 12px 20px #0004;
  border-radius: 5px;
  mask: radial-gradient(circle at 0 calc(100% - 46px), transparent 7px, black 8px),
        radial-gradient(circle at 100% calc(100% - 46px), transparent 7px, black 8px);
  mask-composite: intersect;
}
.serial { padding: 16px 18px 0; font: 11px monospace; letter-spacing: 1px; }
.number { text-align: center; padding-top: 12px; font-size: 4.2rem; line-height: 1.3; font-weight: 900; }
.barcode {
  height: 23px;
  margin: 6px 24px 18px;
  background: repeating-linear-gradient(90deg,currentColor 0 2px,transparent 2px 4px,currentColor 4px 5px, transparent 5px 8px,currentColor 8px 12px, transparent 12px 14px,currentColor 14px 15px,transparent 15px 16px);
}
.readout { height: 46px; border-top: 1px dashed #82948c; padding: 0 16px; font-size: .82rem; font-weight: 650; }
.issue { background: var(--mint); width: 100%; color: #102725; padding: 10px 18px; border-radius: 10px; font-weight: 800; }
:lang(en) .readout { font-size: .73rem; }
:lang(en) .number { font-size: 3.7rem; }
.issue:hover { filter: brightness(1.08); }
.issue:active { transform: translateY(2px); }
@media (prefers-reduced-motion: no-preference) {
  .number { animation: print-ticket .32s ease-out; }
}
@keyframes print-ticket { from { opacity: 0; transform: translateY(-12px); } }

.flow { display:flex; align-items:center; gap:12px; color:var(--mint); font-size:.84rem; font-weight:700; }
.flow i { flex:1; position:relative; border-top:1px solid currentColor; }
.flow i::after { content:''; position:absolute; inset-inline-start:0; top:-4px; background:currentColor; width:7px; height:7px; border-radius:50%; }
.paused { color:#ffcb88; }
.paused i { border-top-style:dashed; }
.hint { color:#fff; min-height:3.1em; margin:5px 0 10px; font-size:.8rem; line-height:1.55; text-align:start; }
@media(prefers-reduced-motion:no-preference) {
  .running::after { animation:deliver 1.8s linear forwards; }
  .stub { transition:transform .28s ease; }
  .queue:focus-within .stub { transform:rotate(0); }
}
@keyframes deliver { to { inset-inline-start:calc(100% - 7px); } }
</style>
