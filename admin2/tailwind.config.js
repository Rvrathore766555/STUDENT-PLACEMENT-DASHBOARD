/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
    	extend: {
    		borderRadius: {
    			lg: 'var(--radius)',
    			md: 'calc(var(--radius) - 2px)',
    			sm: 'calc(var(--radius) - 4px)',
    			xl: '1.5rem'
    		},
    		colors: {
    			background: 'hsl(var(--background))',
    			foreground: 'hsl(var(--foreground))',
    			card: {
    				DEFAULT: 'hsl(var(--card))',
    				foreground: 'hsl(var(--card-foreground))'
    			},
    			popover: {
    				DEFAULT: 'hsl(var(--popover))',
    				foreground: 'hsl(var(--popover-foreground))'
    			},
    			primary: {
    				'50': '#E6F3FF',
    				'100': '#B3DAFF',
    				'200': '#80C1FF',
    				'300': '#4DA8FF',
    				'400': '#1A90FF',
    				'500': '#0077E6',
    				'600': '#005BB5',
    				'700': '#004085',
    				'800': '#002654',
    				'900': '#001224',
    				DEFAULT: 'hsl(var(--primary))',
    				foreground: 'hsl(var(--primary-foreground))'
    			},
    			secondary: {
    				'50': '#F0F5FA',
    				'100': '#D1DCEE',
    				'200': '#B2C3E3',
    				'300': '#93AAD7',
    				'400': '#7491CC',
    				'500': '#5578C0',
    				'600': '#445F9A',
    				'700': '#334674',
    				'800': '#222D4E',
    				'900': '#111428',
    				DEFAULT: 'hsl(var(--secondary))',
    				foreground: 'hsl(var(--secondary-foreground))'
    			},
    			muted: {
    				DEFAULT: 'hsl(var(--muted))',
    				foreground: 'hsl(var(--muted-foreground))'
    			},
    			accent: {
    				'50': '#E6FFFA',
    				'100': '#B3F5EC',
    				'200': '#80EFD8',
    				'300': '#4DE9C4',
    				'400': '#1AE3B0',
    				'500': '#00D89C',
    				'600': '#00AD7D',
    				'700': '#00825E',
    				'800': '#00573F',
    				'900': '#002C20',
    				DEFAULT: 'hsl(var(--accent))',
    				foreground: 'hsl(var(--accent-foreground))'
    			},
    			destructive: {
    				'50': '#FFE6E6',
    				'100': '#FFB3B3',
    				'200': '#FF8080',
    				'300': '#FF4D4D',
    				'400': '#FF1A1A',
    				'500': '#E60000',
    				'600': '#B50000',
    				'700': '#850000',
    				'800': '#560000',
    				'900': '#260000',
    				DEFAULT: 'hsl(var(--destructive))',
    				foreground: 'hsl(var(--destructive-foreground))'
    			},
    			border: 'hsl(var(--border))',
    			input: 'hsl(var(--input))',
    			ring: 'hsl(var(--ring))',
    			chart: {
    				'1': '#FF6B6B',
    				'2': '#4ECDC4',
    				'3': '#45B7D1',
    				'4': '#96CEB4',
    				'5': '#FFEEAD'
    			},
    			slate: {
    				'25': '#F8FAFC',
    				'50': '#F1F5F9',
    				'100': '#E2E8F0',
    				'200': '#CBD5E1',
    				'300': '#94A3B8',
    				'400': '#64748B',
    				'500': '#475569',
    				'600': '#334155',
    				'700': '#1E3A8A',
    				'800': '#1E293B',
    				'900': '#0F172A'
    			},
    			cyan: {
    				'25': '#F0FDFA',
    				'50': '#ECFEFF',
    				'100': '#CFFAFE',
    				'200': '#A5F3FC',
    				'300': '#67E8F9',
    				'400': '#22D3EE',
    				'500': '#06B6D4',
    				'600': '#0891B2',
    				'700': '#0E7490',
    				'800': '#155E75',
    				'900': '#164E63'
    			},
    			gray: {
    				'25': '#FCFCFD',
    				'50': '#F9FAFB',
    				'100': '#F3F4F6',
    				'200': '#E5E7EB',
    				'300': '#D1D5DB',
    				'400': '#9CA3AF',
    				'500': '#6B7280',
    				'600': '#4B5563',
    				'700': '#374151',
    				'800': '#1F2A44',
    				'900': '#111827'
    			},
    			sidebar: {
    				DEFAULT: 'hsl(var(--sidebar-background))',
    				foreground: 'hsl(var(--sidebar-foreground))',
    				primary: 'hsl(var(--sidebar-primary))',
    				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
    				accent: 'hsl(var(--sidebar-accent))',
    				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
    				border: 'hsl(var(--sidebar-border))',
    				ring: 'hsl(var(--sidebar-ring))'
    			}
    		},
    		fontFamily: {
    			sans: [
    				'Inter',
    				'-apple-system',
    				'BlinkMacSystemFont',
    				'Segoe UI',
    				'Roboto',
    				'Oxygen',
    				'Ubuntu',
    				'Cantarell',
    				'Open Sans',
    				'Helvetica Neue',
    				'sans-serif'
    			]
    		},
    		boxShadow: {
    			sm: '0 2px 4px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1)'
    		}
    	}
    },
    plugins: [],
}