export default [
  { name: '登录', path: '/login', layout: false, component: './Login' },
  {
    path: '/welcome',
    name: '运行概览',
    icon: 'dashboard',
    component: './Dashboard',
  },
  {
    path: '/interfaces',
    name: '接口目录',
    icon: 'api',
    component: './interfaces',
  },
  {
    path: '/authorizations',
    name: '授权额度',
    icon: 'safetyCertificate',
    component: './authorizations',
  },
  {
    path: '/invoke-logs',
    name: '调用日志',
    icon: 'history',
    component: './invoke-logs',
  },
  {
    path: '/admin/users',
    name: '用户管理',
    icon: 'team',
    access: 'canAdmin',
    component: './admin-users',
  },
  { path: '/', redirect: '/welcome' },
  { path: '*', layout: false, component: './404' },
];
