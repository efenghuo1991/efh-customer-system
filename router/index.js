const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      // 所有路由都作为子路由
      { path: 'home', component: () => import('@/views/Home.vue') },
      { path: 'about', component: () => import('@/views/About.vue') },
      // 其他路由...
    ]
  }
] 