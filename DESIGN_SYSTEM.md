# Design System - TaskCo

## Color Palette (Modern, Minimalist)

- **Primary**: Gray-900 (#111827) - Untuk akses fokus, utama
- **Surface**: White (#FFFFFF) - Background utama
- **Surface Alt**: Gray-50 (#F9FAFB) - Subtle backgrounds
- **Border**: Gray-200 (#E5E7EB) - Untuk borders standar
- **Border Strong**: Gray-300 (#D1D5DB) - Untuk borders lebih prominent
- **Text Primary**: Gray-900 (#111827) - Text utama
- **Text Secondary**: Gray-600 (#4B5563) - Text secondary
- **Text Tertiary**: Gray-500 (#6B7280) - Text tertiary/hint
- **Hover**: Gray-50 (#F9FAFB) - Hover state background
- **Disabled**: Gray-300 (#D1D5DB) - Disabled state
- **Accent**: Blue-600 (#2563EB) - Accent untuk actions
- **Success**: Green-600 (#16A34A)
- **Warning**: Amber-600 (#D97706)
- **Danger**: Red-600 (#DC2626)

## Spacing Scale (8px base)

- xs: 4px
- sm: 8px
- md: 12px
- lg: 16px
- xl: 24px
- 2xl: 32px
- 3xl: 48px

## Typography

- **Display**: 28px, font-bold (600), line-height 1.2
- **Heading1**: 24px, font-bold (600), line-height 1.3
- **Heading2**: 20px, font-semibold (600), line-height 1.3
- **Heading3**: 16px, font-semibold (600), line-height 1.4
- **Body**: 14px, font-normal (400), line-height 1.5
- **Small**: 12px, font-normal (400), line-height 1.4
- **Label**: 12px, font-semibold (600), line-height 1.4

## Components Styling

### Button

- **Border Radius**: rounded-lg (8px)
- **Padding**: px-4 py-2.5 (sm), px-6 py-3 (md), px-8 py-4 (lg)
- **Primary**: bg-blue-600 hover:bg-blue-700 text-white
- **Secondary**: bg-gray-100 hover:bg-gray-200 text-gray-900 border border-gray-200
- **Ghost**: bg-transparent hover:bg-gray-100 text-gray-900
- **Danger**: bg-red-600 hover:bg-red-700 text-white
- **Hover Effect**: shadow-md hover:shadow-lg hover:-translate-y-0.5
- **Transition**: transition-all duration-200

### Card

- **Border Radius**: rounded-xl (12px)
- **Padding**: p-6 (standar)
- **Background**: bg-white
- **Border**: border border-gray-200
- **Hover**: hover:shadow-md hover:border-gray-300 transition-all duration-300
- **Shadow**: shadow-sm

### Input

- **Border Radius**: rounded-lg (8px)
- **Padding**: px-4 py-2.5
- **Background**: bg-white
- **Border**: border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500
- **Text**: text-gray-900
- **Label**: text-sm font-semibold text-gray-700 mb-2

### Header

- **Background**: bg-white
- **Border**: border-b border-gray-200
- **Height**: h-16 (md) / h-20 (lg)
- **Padding**: px-4 sm:px-6 lg:px-8
- **Shadow**: shadow-sm

### Badge

- **Border Radius**: rounded-full
- **Padding**: px-3 py-1
- **Font**: text-xs font-semibold
- **Colors**: Sesuai dengan status/priority yang ada

## Transitions & Animations

- **Standard**: transition-all duration-200
- **Smooth**: transition-all duration-300
- **Hover Y**: hover:-translate-y-0.5
- **Disabled**: opacity-50 cursor-not-allowed

## Border Radius Hierarchy

- Small elements (buttons, inputs): rounded-lg (8px)
- Medium elements (cards): rounded-xl (12px)
- Large elements (modals): rounded-2xl (16px)
- Extra large (special): rounded-3xl (24px)

## Consistency Rules

1. **Spacing**: Selalu gunakan scale yang sama (8px base)
2. **Colors**: Selalu gunakan palet yang didefinisikan
3. **Borders**: Standar border-gray-200, strong border-gray-300
4. **Shadows**: shadow-sm untuk cards, shadow-md untuk hover buttons
5. **Text**: Selalu gunakan text-gray-900 untuk primary, gray-600 untuk secondary
6. **Hover States**: Konsisten dengan shadow dan translate-y
7. **Accessibility**: Maintain contrast ratios, focus states jelas
