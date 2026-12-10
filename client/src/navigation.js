// Single source of truth for main navigation (sidebar and page title in the top bar)
export const navItems = [
  {
    path: '/',
    labelKey: 'nav.overview',
    icon: 'M3 3h7v9H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 16h7v5H3z'
  },
  {
    path: '/inventory',
    labelKey: 'nav.inventory',
    icon: 'M21 8l-9-5-9 5v8l9 5 9-5V8z M3 8l9 5 9-5 M12 13v8'
  },
  {
    path: '/orders',
    labelKey: 'nav.orders',
    icon: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2 M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z M9 12h6 M9 16h4'
  },
  {
    path: '/spending',
    labelKey: 'nav.finance',
    icon: 'M12 2v20 M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'
  },
  {
    path: '/demand',
    labelKey: 'nav.demandForecast',
    icon: 'M3 17l6-6 4 4 8-8 M15 7h6v6'
  },
  {
    path: '/reports',
    labelKey: 'nav.reports',
    icon: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5 M9 13h6 M9 17h6'
  }
]
