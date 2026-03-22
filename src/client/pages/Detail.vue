<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ChevronLeft, Smartphone } from 'lucide-react';

const route = useRoute();
const router = useRouter();
const phone = ref<any>(null);
const snatching = ref(false);
const msg = ref<string | null>(null);

onMounted(async () => {
  const res = await fetch(`/api/phones/${route.params.id}`);
  phone.value = await res.json();
});

const handleSnatch = async () => {
  snatching.value = true;
  msg.value = null;
  try {
    const res = await fetch('/api/phones/snatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneId: phone.value.id, userId: 'user_123' }),
    });
    const data = await res.json();
    msg.value = data.message;
    setTimeout(() => msg.value = null, 2000);
  } catch (e) {
    msg.value = "网络繁忙";
    setTimeout(() => msg.value = null, 2000);
  } finally {
    snatching.value = false;
  }
};
</script>

<template>
  <div v-if="phone" class="pb-24 bg-gray-50 min-h-screen">
    <div class="sticky top-0 bg-white/80 backdrop-blur-md px-4 py-3 flex items-center gap-4 z-40">
      <button @click="router.back()"><ChevronLeft :size="24" /></button>
      <span class="font-medium truncate">{{ phone.name }}</span>
    </div>

    <img :src="phone.image" :alt="phone.name" class="w-full aspect-square object-cover bg-white" />

    <div class="bg-white px-4 py-6">
      <div class="flex items-baseline gap-2">
        <span class="text-3xl font-bold text-red-500">¥{{ phone.price }}</span>
        <span class="text-gray-400 line-through text-sm">原价 ¥{{ phone.originalPrice }}</span>
      </div>
      <h1 class="text-xl font-bold mt-3">{{ phone.name }}</h1>
      <div class="flex gap-2 mt-4">
        <span class="bg-orange-50 text-orange-600 text-xs px-2 py-1 rounded">{{ phone.condition }}</span>
        <span class="bg-blue-50 text-blue-600 text-xs px-2 py-1 rounded">{{ phone.storage }}</span>
      </div>
    </div>

    <!-- Action Bar -->
    <div class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 flex items-center gap-4 z-50 max-w-md mx-auto">
      <div class="flex flex-col items-center text-gray-400">
        <Smartphone :size="20" />
        <span class="text-[10px]">客服</span>
      </div>
      <button 
        @click="handleSnatch"
        :disabled="snatching || phone.stock <= 0"
        class="flex-1 py-3 rounded-full font-bold text-white transition-all active:scale-95"
        :class="phone.stock > 0 ? 'bg-gradient-to-r from-red-600 to-red-400' : 'bg-gray-300'"
      >
        {{ snatching ? "抢购中..." : phone.stock > 0 ? "立即抢购" : "已抢光" }}
      </button>
    </div>

    <!-- Toast -->
    <div v-if="msg" class="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/80 text-white px-6 py-3 rounded-xl z-[100] text-sm">
      {{ msg }}
    </div>
  </div>
  <div v-else class="p-10 text-center">加载中...</div>
</template>
