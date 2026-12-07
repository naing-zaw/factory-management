export default {content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      colors: {
        canvas: '#F5F7FA',
        line: '#E6E8EE',
        ink: '#0F172A',
        subtle: '#64748B',
        navy: '#0E1C33',
        navtext: '#C9D4E5',
        brand: {
          DEFAULT: '#1D4ED8',
          hover: '#1E40AF',
          soft: '#E8F0FE'
        }
      },
      fontFamily: {
        sans: ['Inter', '"Noto Sans Myanmar"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        myanmar: ['"Noto Sans Myanmar"', 'Inter', 'sans-serif']
      }
    }
  }
}
