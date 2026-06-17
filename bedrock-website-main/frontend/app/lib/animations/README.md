# Animation System

A production-ready micro-animation system built on Framer Motion with CMS integration, performance monitoring, and accessibility support.

## Quick Start

### 1. Setup the Provider

```tsx
// app/layout.tsx
import { AnimationProvider } from '@/app/lib/animations';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <AnimationProvider>
          {children}
        </AnimationProvider>
      </body>
    </html>
  );
}
```

### 2. Add Animations to Components

```tsx
// Using hooks in existing components
import { useAnimation, useTapAnimation } from '@/app/lib/animations';

export function Button({ children, animationPreset = 'button.lift', ...props }) {
  const hoverAnimation = useAnimation(animationPreset);
  const tapAnimation = useTapAnimation();

  return (
    <motion.button 
      {...props}
      {...hoverAnimation.bind}
      {...tapAnimation.bind}
    >
      {children}
    </motion.button>
  );
}
```

### 3. Entrance Animations

```tsx
import { useEntranceAnimation } from '@/app/lib/animations';

export function Heading({ children, ...props }) {
  const animation = useEntranceAnimation('text.fadeIn');

  return (
    <motion.h1 
      ref={animation.ref}
      {...animation.bind}
      {...props}
    >
      {children}
    </motion.h1>
  );
}
```

## Available Presets

### Button Animations
- `button.lift` - Lift and slight scale on hover
- `button.scale` - Scale up on hover
- `button.glow` - Add glow effect on hover
- `button.tap` - Scale down on press
- `button.none` - No animation

### Text Animations
- `text.fadeIn` - Fade in with slight upward movement
- `text.slideUp` - Slide up from below
- `text.slideIn` - Slide in from left
- `text.stagger` - For staggered list animations
- `text.none` - No animation

### Card Animations
- `card.hover` - Lift with shadow on hover
- `card.lift` - Simple lift effect
- `card.glow` - Glow effect on hover
- `card.none` - No animation

## Configuration

### CMS Settings (Sanity)

Animation settings can be configured through the Sanity CMS in Settings > Animation Settings:

- **Enable/Disable**: Toggle animations globally
- **Reduced Motion**: Respect user preferences, force on, or force off
- **Mobile Settings**: Reduce animations on mobile devices
- **Preset Selection**: Choose default animation styles
- **Intensity**: Global animation intensity multiplier (0.5 - 1.5)

### URL Parameters (Testing)

```
?animation=disabled           # Disable all animations
?animation=minimal           # Reduce intensity to 0.5
?animation=aggressive        # Increase intensity to 1.5
?animation=subtle           # Set intensity to 0.8
?reduced-motion=on          # Force reduced motion
?reduced-motion=off         # Force full motion
```

### localStorage (User Preferences)

Settings are automatically saved to localStorage and persist across sessions.

## Performance

### Bundle Size
- Core system: ~5kb gzipped
- Uses LazyMotion for optimal bundle splitting
- Tree-shakeable presets

### Monitoring
```tsx
const animation = useAnimation('button.lift', {
  onMetrics: (metrics) => {
    console.log({
      fps: metrics.fps,
      duration: metrics.duration,
      dropped: metrics.dropped
    });
  }
});
```

### Thresholds
- Target FPS: 60
- Minimum FPS: 45
- Max dropped frames: 5

## Accessibility

- Automatically respects `prefers-reduced-motion`
- Provides force override options
- Mobile-optimized animations
- Zero animation fallbacks

## Testing

### A/B Testing
```tsx
import { setAnimationVariant } from '@/app/lib/animations';

// Set variant for testing
setAnimationVariant('experimental');
```

### Performance Testing
```tsx
import { AnimationPerformanceMonitor } from '@/app/lib/animations';

const monitor = new AnimationPerformanceMonitor();
monitor.start();
// ... run animations
const metrics = monitor.stop();
```

## Custom Presets

```tsx
import { registerPreset } from '@/app/lib/animations';

registerPreset('custom.bounce', {
  initial: { scale: 1 },
  animate: { scale: 1.1 },
  transition: {
    duration: 0.2,
    ease: [0.68, -0.55, 0.265, 1.55], // Bounce easing
  },
});
```

## Architecture

```
animations/
├── core/           # Provider, context, types
├── hooks/          # Animation hooks
├── presets/        # Animation definitions
├── utils/          # Accessibility, performance, responsive
├── adapters/       # External integrations (Sanity, localStorage)
└── index.ts        # Public API
```

## Migration Guide

### From CSS Transitions
```css
/* Before */
.button {
  transition: transform 0.2s ease;
}
.button:hover {
  transform: translateY(-2px) scale(1.02);
}
```

```tsx
// After
const animation = useAnimation('button.lift');
<motion.button {...animation.bind} />
```

### From Other Animation Libraries
1. Remove existing animation library
2. Replace animation props with `useAnimation` hooks
3. Configure presets to match existing animations
4. Test performance and adjust settings

## Troubleshooting

### Common Issues

1. **Animations not working**: Check that `AnimationProvider` wraps your app
2. **Poor performance**: Enable performance monitoring and check mobile settings
3. **Preset not found**: Verify preset key exists with `hasPreset()`
4. **Reduced motion ignored**: Check CMS settings and user preferences

### Debug Mode
```tsx
// Enable detailed logging
<AnimationProvider settings={{ enabled: true /* debug: true */ }}>
```

### Performance Issues
```tsx
// Disable animations for debugging
<AnimationProvider settings={{ enabled: false }}>
```