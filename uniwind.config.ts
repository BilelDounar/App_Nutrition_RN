import { defineConfig } from 'tailwindcss'

export default defineConfig({
    content: ['./app/**/*.tsx', './components/**/*.tsx'],
    theme: {
        extend: {
            colors: {
                primary: '#3B82F6',
                'primary-dark': '#1E40AF',
                secondary: '#10B981',
                background: '#FFFFFF',
                'background-alt': '#F3F4F6',
                surface: '#FFFFFF',
                'surface-alt': '#F9FAFB',
                text: '#1F2937',
                'text-muted': '#6B7280',
                border: '#E5E7EB',
                error: '#EF4444',
                'error-light': '#FEE2E2',
                success: '#10B981',
            },
            fontFamily: {
                sans: ['System'],
            },
        },
    },
    plugins: [],
})
