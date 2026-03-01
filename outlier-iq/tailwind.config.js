/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enable class-based dark mode
  theme: {
    extend: {
      colors: {
        // Dark mode color palette
        'app-bg': '#0F1117',           // App background (near black)
        'sidebar-bg': '#1A1D27',       // Sidebar background (dark navy)
        'card-bg': '#1E2130',          // Card/panel background (dark blue-grey)
        'table-row': '#1E2130',        // Table row default
        'table-hover': '#252840',      // Table row hover
        'table-outlier': '#3D1A1A',    // Table row outlier background
        'accent-primary': '#4F8EF7',   // Primary accent (electric blue)
        'accent-success': '#3ECF8E',   // Success (green)
        'accent-warning': '#FF4C4C',   // Warning/outlier (red)
        'text-primary': '#E8EAF0',     // Primary text (off-white)
        'text-secondary': '#8B8FA8',   // Secondary text (muted grey)
        'border-default': '#2A2D3E',   // Borders & dividers
        'input-bg': '#252840',         // Input background
        'input-border': '#3A3D52',     // Input border
        'button-primary': '#4F8EF7',   // Button primary
        'button-hover': '#3A7CE8',     // Button hover
      },
    },
  },
  plugins: [],
}
