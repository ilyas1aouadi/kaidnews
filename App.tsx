@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&display=swap');
@import "tailwindcss";

@theme {
  --font-sans: "Tajawal", ui-sans-serif, system-ui, sans-serif;
  --color-brand: #dc2626;
  --color-brand-dark: var(--bg-primary);
  --color-glass: var(--glass-bg);
  --color-glass-border: var(--glass-border);
}

:root {
  --bg-primary: #f8fafc;
  --bg-secondary: #f1f5f9;
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #64748b;
  --glass-bg: rgba(255, 255, 255, 0.7);
  --glass-border: rgba(0, 0, 0, 0.05);
  --glass-hover: rgba(255, 255, 255, 0.9);
  --sidebar-bg: rgba(255, 255, 255, 0.8);
  --blob-opacity: 0.1;
  --panel-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
}

.dark {
  --bg-primary: #020617;
  --bg-secondary: rgba(255, 255, 255, 0.03);
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
  --glass-bg: rgba(255, 255, 255, 0.05);
  --glass-border: rgba(255, 255, 255, 0.1);
  --glass-hover: rgba(255, 255, 255, 0.08);
  --sidebar-bg: rgba(255, 255, 255, 0.05);
  --blob-opacity: 0.2;
  --panel-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

@layer base {
  body {
    @apply font-sans antialiased transition-colors duration-500 min-h-screen;
    background-color: var(--bg-primary);
    color: var(--text-primary);
  }
  
  h1, h2, h3, h4, h5, h6 {
    @apply text-[var(--text-primary)];
  }

  /* Custom Scrollbar */
  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  ::-webkit-scrollbar-track {
    background: transparent;
  }

  ::-webkit-scrollbar-thumb {
    @apply bg-slate-400/20 rounded-full transition-colors hover:bg-slate-400/40;
  }

  .dark ::-webkit-scrollbar-thumb {
    @apply bg-slate-100/10 hover:bg-slate-100/20;
  }
}

@layer components {
  .custom-scroll {
    scrollbar-gutter: stable;
    overflow-y: auto;
  }
  
  .glass-panel {
    @apply backdrop-blur-xl border transition-all duration-300;
    background-color: var(--glass-bg);
    border-color: var(--glass-border);
    box-shadow: var(--panel-shadow);
  }
  
  .glass-card {
    @apply backdrop-blur-md border rounded-2xl transition-all duration-300;
    background-color: var(--glass-bg);
    border-color: var(--glass-border);
  }

  .mesh-blob {
    @apply absolute rounded-full blur-[120px] pointer-events-none transition-opacity duration-1000;
    opacity: var(--blob-opacity);
  }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}

.animate-shake {
  animation: shake 0.2s ease-in-out 0s 2;
}
