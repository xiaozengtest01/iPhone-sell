<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Search } from 'lucide-react';

const phones = ref<any[]>([]);
const loading = ref(true);

onMounted(async () => {
  const res = await fetch('/api/phones');
  phones.value = await res.json();
  loading.value = false;
});

const brands = [
  { name: "苹果", icon: "🍎" },
  { name: "华为", icon: "🌸" },
  { name: "小米", icon: "📱" },
  { name: "OPPO", icon: "🟢" },
  { name: "VIVO", icon: "🔵" },
  { name: "全部", icon: "➕" },
];
</script>

<template>
  <div class="pb-20">
    <!-- Header -->
    <div class="sticky top-0 bg-white z-40 px-4 py-3 flex items-center gap-3">
      <div class="flex-1 bg-gray-100 rounded-full flex items-center px-4 py-2 gap-2 text-gray-400">
        <Search :size="16" />
        <span class="text-sm">搜索你想要的手机 (Vue 3.5)</span>
      </div>
    </div>

    <!-- Banner -->
    <div class="px-4 mt-2">
      <div class="h-32 bg-gradient-to-r from-red-600 to-red-400 rounded-xl flex items-center justify-between px-6 text-white shadow-lg">
        <div>
          <h2 class="text-xl font-bold italic">转转官方验</h2>
          <p class="text-[10px] opacity-90 mt-1">一机一验 · 顺丰包邮 · 1年质保</p>
        </div>
        <div class="text-4xl">📱</div>
      </div>
    </div>

    <!-- Brands -->
    <div class="grid grid-cols-6 gap-2 px-4 mt-6">
      <div v-for="brand in brands" :key="brand.name" class="flex flex-col items-center gap-1">
        <div class="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-xl">
          {{ brand.icon }}
        </div>
        <span class="text-[10px] text-gray-600">{{ brand.name }}</span>
      </div>
    </div>

    <!-- List -->
    <div class="px-4 mt-8">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-bold text-lg">精选好货</h3>
        <span class="text-xs text-gray-400">更多好物 ></span>
      </div>
      
      <div v-if="loading" class="text-center py-10 text-gray-400">加载中...</div>
      
      <div v-else class="grid grid-cols-2 gap-3">
        <router-link
          v-for="phone in phones"
          :key="phone.id"
          :to="`/detail/${phone.id}`"
          class="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100"
        >
          <img :src="phone.image" :alt="phone.name" class="w-full aspect-square object-cover" />
          <div class="p-3">
            <div class="flex items-center gap-1 mb-1">
              <span class="bg-red-50 text-red-500 text-[10px] px-1 rounded whitespace-nowrap">{{ phone.condition }}</span>
              <h4 class="text-sm font-medium truncate flex-1">{{ phone.name }}</h4>
            </div>
            <div class="flex items-baseline gap-1">
              <span class="text-red-500 font-bold text-lg">¥{{ phone.price }}</span>
              <span class="text-gray-300 text-[10px] line-through">¥{{ phone.originalPrice }}</span>
            </div>
          </div>
        </router-link>
      </div>
    </div>
  </div>
</template>
