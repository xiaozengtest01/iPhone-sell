<script setup lang="ts">
import { RouterView } from 'vue-router';
import { Home, Smartphone, ShoppingBag, User } from 'lucide-react';
import { useRoute } from 'vue-router';

const route = useRoute();

const navItems = [
  { path: '/', icon: Home, label: '首页' },
  { path: '/phones', icon: Smartphone, label: '手机' },
  { path: '/orders', icon: ShoppingBag, label: '订单' },
  { path: '/me', icon: User, label: '我的' },
];
</script>

<template>
  <div class="max-w-md mx-auto bg-white min-h-screen relative shadow-2xl overflow-x-hidden font-sans">
    <RouterView />
    
    <!-- Bottom Nav -->
    <nav class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around py-2 pb-safe z-50 max-w-md mx-auto">
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="flex flex-col items-center gap-1 transition-colors"
        :class="route.path === item.path ? 'text-red-500' : 'text-gray-400'"
      >
        <component :is="item.icon" :size="20" />
        <span class="text-[10px]">{{ item.label }}</span>
      </router-link>
    </nav>
  </div>
</template>
