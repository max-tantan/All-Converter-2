import { defineAsyncComponent } from 'vue'

// Satu sumber daftar tool: dipakai sidebar, bottom bar, dan hash router.
export const tools = [
  {
    id: 'todo',
    name: 'To-do',
    short: 'To-do',
    icon: ['M9 11.5l2 2 4-4', 'M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9'],
    component: defineAsyncComponent(() => import('./todo/TodoTool.vue')),
  },
  {
    id: 'video',
    name: 'Video ke Audio',
    short: 'Audio',
    icon: ['M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4'],
    component: defineAsyncComponent(() => import('./video/VideoTool.vue')),
  },
  {
    id: 'teks',
    name: 'Teks',
    short: 'Teks',
    icon: [
      'M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1',
      'M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1',
    ],
    component: defineAsyncComponent(() => import('./text/TextTool.vue')),
  },
  {
    id: 'qr',
    name: 'QR',
    short: 'QR',
    icon: ['M4 4h5v5H4z', 'M15 4h5v5h-5z', 'M4 15h5v5H4z', 'M15 15h.01', 'M15 19h.01', 'M19 15h.01', 'M19 19h.01'],
    component: defineAsyncComponent(() => import('./qr/QrTool.vue')),
  },
]
