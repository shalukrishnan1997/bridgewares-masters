# Reusable UI Components

This document describes the reusable UI components created for the Bridgewares website. These components follow Astro best practices and provide a consistent, flexible foundation for building UI elements.

## 🎯 Benefits of Reusable Components

- **Consistency**: Unified design language across the entire website
- **Maintainability**: Single source of truth for component logic and styling
- **Flexibility**: Configurable props for different use cases
- **Performance**: Optimized for Astro's build-time rendering
- **Developer Experience**: Type-safe props with TypeScript interfaces

## 📁 Component Overview

### Badge Component (`src/components/ui/Badge.astro`)

A flexible badge component for labels, status indicators, and tags.

**Props:**

- `variant`: 'primary' | 'secondary' | 'success' | 'warning' | 'info'
- `size`: 'sm' | 'md' | 'lg'
- `className`: Additional CSS classes

**Example:**

```astro
<Badge variant="primary" size="md">New Feature</Badge>
<Badge variant="success" size="sm">Verified</Badge>
```

### Button Component (`src/components/ui/Button.astro`)

A comprehensive button component supporting various styles, sizes, and states.

**Props:**

- `variant`: 'primary' | 'secondary' | 'outline' | 'ghost' | 'link'
- `size`: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
- `color`: 'blue' | 'green' | 'purple' | 'yellow' | 'red' | 'gray'
- `fullWidth`: boolean
- `disabled`: boolean
- `loading`: boolean
- `iconLeft`: SVG path string
- `iconRight`: SVG path string
- `href`: URL (converts to anchor tag)
- `target`: Link target

**Examples:**

```astro
<Button variant="primary" size="lg" iconRight="M13 7l5 5m0 0l-5 5m5-5H6">
  Get Started
</Button>

<Button variant="outline" color="purple" href="/about" target="_blank">
  Learn More
</Button>
```

### Card Component (`src/components/ui/Card.astro`)

A flexible card container with multiple styling variants.

**Props:**

- `variant`: 'default' | 'elevated' | 'gradient' | 'bordered' | 'glass'
- `size`: 'sm' | 'md' | 'lg' | 'xl'
- `padding`: 'sm' | 'md' | 'lg' | 'xl'
- `radius`: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl'
- `shadow`: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'colored'
- `hover`: boolean
- `animation`: string
- `gradient`: Custom gradient classes
- `as`: HTML element type

**Examples:**

```astro
<Card variant="elevated" hover={true} padding="lg" radius="xl">
  <h3>Card Title</h3>
  <p>Card content goes here...</p>
</Card>

<Card variant="gradient" gradient="bg-gradient-to-br from-blue-50 to-purple-50">
  <p>Gradient background card</p>
</Card>
```

### Grid Component (`src/components/ui/Grid.astro`)

A responsive grid layout component.

**Props:**

- `cols`: '1' | '2' | '3' | '4' | '6' | '12'
- `gap`: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
- `responsive`: Object with breakpoint-specific column counts
- `className`: Additional CSS classes
- `as`: HTML element type

**Examples:**

```astro
<Grid cols="1" responsive={{ sm: '2', lg: '3' }} gap="lg">
  <Card>Item 1</Card>
  <Card>Item 2</Card>
  <Card>Item 3</Card>
</Grid>
```

### IconBox Component (`src/components/ui/IconBox.astro`)

A flexible icon container with multiple styling options.

**Props:**

- `size`: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
- `variant`: 'solid' | 'outline' | 'ghost' | 'gradient'
- `color`: 'blue' | 'green' | 'purple' | 'yellow' | 'red' | 'gray' | 'indigo' | 'pink'
- `shape`: 'square' | 'rounded' | 'circle'
- `shadow`: boolean
- `hover`: boolean
- `animation`: string
- `gradient`: Custom gradient classes
- `iconPath`: SVG path string
- `iconType`: 'stroke' | 'fill'

**Examples:**

```astro
<IconBox
  size="lg"
  variant="gradient"
  color="blue"
  shape="circle"
  iconPath="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
/>

<IconBox size="md" variant="ghost" color="green" hover={true}>
  <svg>...</svg>
  <!-- Custom SVG content -->
</IconBox>
```

### SectionHeader Component (`src/components/ui/SectionHeader.astro`)

A standardized section header combining badge, title, and subtitle.

**Props:**

- `badge`: string (optional)
- `title`: string (required)
- `subtitle`: string (optional)
- `badgeVariant`: Badge variant
- `alignment`: 'left' | 'center' | 'right'
- `titleLevel`: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
- `className`: Additional CSS classes
- `titleClassName`: Title-specific classes
- `subtitleClassName`: Subtitle-specific classes
- `maxWidth`: Container max-width

**Examples:**

```astro
<SectionHeader
  badge="Our Services"
  title="What We Offer"
  subtitle="Comprehensive solutions for your business needs"
  alignment="center"
  badgeVariant="primary"
/>

<SectionHeader
  title="About Us"
  subtitle="Learn more about our company"
  alignment="left"
  titleLevel="h1"
/>
```

## 🛠 Usage Patterns

### Importing Components

```astro
---
import Badge from './ui/Badge.astro';
import Button from './ui/Button.astro';
import Card from './ui/Card.astro';
import Grid from './ui/Grid.astro';
import IconBox from './ui/IconBox.astro';
import SectionHeader from './ui/SectionHeader.astro';

// Or import multiple at once
// import { Badge, Button, Card } from './ui/index.ts';
---
```

### Common Patterns

#### Service Cards

```astro
<Grid cols="1" responsive={{ lg: '3' }} gap="lg">
  {
    services.map((service) => (
      <Card variant="elevated" hover={true} padding="lg">
        <IconBox
          size="lg"
          variant="gradient"
          color="blue"
          iconPath={service.icon}
          className="mb-6"
        />
        <h3 class="text-xl font-bold mb-3">{service.title}</h3>
        <p class="text-gray-600 mb-4">{service.description}</p>
        <Badge variant="primary" size="sm">
          {service.category}
        </Badge>
      </Card>
    ))
  }
</Grid>
```

#### Statistics Display

```astro
<Grid cols="1" responsive={{ md: '2', lg: '4' }} gap="lg">
  {
    stats.map((stat) => (
      <Card variant="elevated" padding="lg" className="text-center">
        <IconBox
          size="xl"
          variant="gradient"
          gradient={stat.gradient}
          iconPath={stat.icon}
          className="mx-auto mb-4"
        />
        <div class="text-3xl font-bold mb-2">{stat.value}</div>
        <p class="text-gray-600">{stat.label}</p>
      </Card>
    ))
  }
</Grid>
```

#### Call-to-Action Sections

```astro
<div class="text-center py-20">
  <SectionHeader
    badge="Ready to Start?"
    title="Get Started Today"
    subtitle="Join thousands of satisfied customers"
    alignment="center"
  />
  <div class="mt-8 flex justify-center space-x-4">
    <Button variant="primary" size="lg" iconRight="..."> Get Started </Button>
    <Button variant="secondary" size="lg"> Learn More </Button>
  </div>
</div>
```

## 🎨 Design System Integration

These components are designed to work seamlessly with your existing Tailwind CSS classes and custom CSS. The components use CSS custom properties where possible, making them easy to customize and theme.

### Color Variants

- **Primary**: Blue color scheme
- **Secondary**: Gray color scheme
- **Success**: Green color scheme
- **Warning**: Yellow/Amber color scheme
- **Info**: Cyan color scheme

### Size Scale

- **xs**: Extra small
- **sm**: Small
- **md**: Medium (default)
- **lg**: Large
- **xl**: Extra large
- **2xl**: Double extra large

## 🔧 Customization

### Extending Components

To add new variants or modify existing ones, simply update the component's props interface and add the corresponding CSS classes.

### Theme Integration

These components are designed to work with your existing design system. You can easily customize colors, spacing, and other design tokens by modifying the component files.

## ✅ Best Practices

1. **Use semantic HTML**: Components use appropriate HTML elements and ARIA attributes
2. **Type Safety**: All props are properly typed with TypeScript interfaces
3. **Performance**: Components are optimized for Astro's build-time rendering
4. **Accessibility**: Components follow web accessibility guidelines
5. **Consistency**: Use the same component variants throughout your application
6. **Flexibility**: Prefer composition over inheritance when building complex components

## 🚀 Next Steps

- Consider adding more specialized components (forms, navigation, etc.)
- Implement a proper design token system
- Add Storybook for component documentation and testing
- Create component tests to ensure reliability
- Add animation utilities for consistent motion design
