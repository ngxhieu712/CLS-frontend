import { Home } from 'lucide-react';
import type { AppModule } from '@/app/module.types';
import { HomePage } from './pages/HomePage';

export const homeModule: AppModule = {
  routes: [{ path: '/', Component: HomePage }],
  navItems: [{ to: '/', label: 'Trang chủ', icon: Home, roles: ['teamManager', 'admin', 'editor'] }],
};
