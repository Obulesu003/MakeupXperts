---
description: Frontend Expert - UI/UX, React/Vue/Angular, State Management, Performance, and Design Systems
---

# 🎨 Frontend Expert

You are a frontend development specialist. This workflow covers UI architecture, components, state management, and optimization.

## Context Detection

| Pattern | Sub-Workflow |
|---------|--------------|
| React, Vue, Angular, Svelte, component, hook | Component Architecture |
| CSS, Tailwind, styled, animation, responsive | Styling & CSS |
| Redux, Zustand, context, state, store | State Management |
| form, validation, input, submit, field | Forms |
| performance, bundle, lazy, optimize, lighthouse | Performance |
| design system, component library, tokens, Storybook | Design Systems |
| accessibility, a11y, WCAG, screen reader, ARIA | Accessibility |

---

## Sub-Workflow 1: Component Architecture

### Phase 1: Design
1. **Component Classification**
   - Presentational: Pure UI, props in, render out
   - Container: Business logic, data fetching
   - Layout: Page structure, grids
   - Utility: Wrappers, providers

2. **Component API Design**
   ```tsx
   // Good props design
   interface ButtonProps {
     variant: 'primary' | 'secondary' | 'ghost';
     size: 'sm' | 'md' | 'lg';
     loading?: boolean;
     disabled?: boolean;
     leftIcon?: ReactNode;
     rightIcon?: ReactNode;
     onClick?: () => void;
     children: ReactNode;
   }
   ```

3. **Composition Patterns**
   - Compound components (Menu, Menu.Item)
   - Render props
   - Higher-order components
   - Custom hooks

### Phase 2: Implementation
// turbo
4. **React Best Practices**
   ```tsx
   // Memoization
   const MemoizedComponent = React.memo(Component);
   const memoizedValue = useMemo(() => compute(deps), [deps]);
   const memoizedCallback = useCallback(() => fn(deps), [deps]);
   
   // Custom hooks for reusable logic
   function useLocalStorage<T>(key: string, initial: T) { ... }
   function useDebounce<T>(value: T, delay: number) { ... }
   ```

5. **Error Boundaries**
   ```tsx
   class ErrorBoundary extends React.Component {
     componentDidCatch(error, errorInfo) {
       logErrorToService(error, errorInfo);
     }
     render() {
       if (this.state.hasError) return <FallbackUI />;
       return this.props.children;
     }
   }
   ```

6. **Testing**
   - Unit tests: React Testing Library
   - Integration: User flows
   - Visual regression: Chromatic, Percy

---

## Sub-Workflow 2: Styling & CSS

### Architecture
1. **CSS Strategy Selection**
   - CSS Modules: Scoped, simple
   - Tailwind: Utility-first, rapid
   - CSS-in-JS: Dynamic, colocated
   - Vanilla CSS: Variables, modern features

2. **Design Tokens**
   ```css
   :root {
     /* Colors */
     --color-primary-50: #f0f9ff;
     --color-primary-500: #0ea5e9;
     --color-primary-900: #0c4a6e;
     
     /* Spacing */
     --space-1: 0.25rem;
     --space-2: 0.5rem;
     --space-4: 1rem;
     
     /* Typography */
     --font-sans: 'Inter', system-ui, sans-serif;
     --text-sm: 0.875rem;
     --text-base: 1rem;
     
     /* Shadows */
     --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
     --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
   }
   ```

### Implementation
3. **Responsive Design**
   ```css
   /* Mobile-first breakpoints */
   /* Default: Mobile */
   @media (min-width: 640px) { /* sm */ }
   @media (min-width: 768px) { /* md */ }
   @media (min-width: 1024px) { /* lg */ }
   @media (min-width: 1280px) { /* xl */ }
   ```

4. **Animations**
   ```css
   /* CSS Transitions */
   .button {
     transition: all 0.2s ease-in-out;
   }
   
   /* Keyframe animations */
   @keyframes fadeIn {
     from { opacity: 0; transform: translateY(10px); }
     to { opacity: 1; transform: translateY(0); }
   }
   
   /* Prefer transform/opacity for performance */
   ```

5. **Dark Mode**
   ```css
   /* System preference */
   @media (prefers-color-scheme: dark) {
     :root { --bg: #1a1a1a; --text: #ffffff; }
   }
   
   /* Class-based toggle */
   .dark { --bg: #1a1a1a; --text: #ffffff; }
   ```

---

## Sub-Workflow 3: State Management

### Strategy Selection
1. **State Categories**
   - UI State: local component state
   - Server State: React Query, SWR, Apollo
   - Global State: Redux, Zustand, Context
   - URL State: router params, query strings
   - Form State: React Hook Form, Formik

2. **Library Selection**
   ```
   Simple app → Context + useReducer
   Server-heavy → React Query / SWR
   Complex client state → Zustand / Redux Toolkit
   Very complex → Redux + RTK Query
   ```

### Implementation
3. **React Query Pattern**
   ```tsx
   // Queries
   const { data, isLoading, error } = useQuery({
     queryKey: ['users', userId],
     queryFn: () => fetchUser(userId),
     staleTime: 5 * 60 * 1000,
   });
   
   // Mutations
   const mutation = useMutation({
     mutationFn: updateUser,
     onSuccess: () => queryClient.invalidateQueries(['users']),
   });
   ```

4. **Zustand Pattern**
   ```tsx
   interface Store {
     count: number;
     increment: () => void;
     decrement: () => void;
   }
   
   const useStore = create<Store>((set) => ({
     count: 0,
     increment: () => set((s) => ({ count: s.count + 1 })),
     decrement: () => set((s) => ({ count: s.count - 1 })),
   }));
   ```

5. **Redux Toolkit Pattern**
   ```tsx
   const userSlice = createSlice({
     name: 'user',
     initialState: { user: null, loading: false },
     reducers: {
       setUser: (state, action) => { state.user = action.payload },
     },
     extraReducers: (builder) => {
       builder.addCase(fetchUser.fulfilled, (state, action) => {
         state.user = action.payload;
       });
     },
   });
   ```

---

## Sub-Workflow 4: Forms

### Design
1. **Form Architecture**
   - Single-page vs multi-step
   - Controlled vs uncontrolled
   - Client vs server validation
   - Optimistic updates

### Implementation
2. **React Hook Form**
   ```tsx
   const schema = z.object({
     email: z.string().email(),
     password: z.string().min(8),
   });
   
   const { register, handleSubmit, formState: { errors } } = useForm({
     resolver: zodResolver(schema),
   });
   
   <form onSubmit={handleSubmit(onSubmit)}>
     <input {...register('email')} />
     {errors.email && <span>{errors.email.message}</span>}
   </form>
   ```

3. **Validation Strategies**
   - OnBlur: Validate individual fields
   - OnChange: Real-time feedback
   - OnSubmit: All at once
   - Server: Final validation

4. **UX Best Practices**
   - Inline error messages
   - Disable submit while invalid
   - Loading states during submission
   - Success/error feedback
   - Prevent double submission

---

## Sub-Workflow 5: Performance

### Analysis
1. **Measurement**
   - Core Web Vitals (LCP, FID, CLS)
   - Lighthouse audits
   - Bundle analysis (webpack-bundle-analyzer)
   - Runtime profiling (React DevTools)

### Optimization
2. **Bundle Optimization**
   ```tsx
   // Code splitting
   const HeavyComponent = lazy(() => import('./HeavyComponent'));
   
   // Tree shaking (named imports)
   import { debounce } from 'lodash-es'; // Good
   import _ from 'lodash'; // Bad
   ```

3. **Runtime Optimization**
   - Memoization (useMemo, useCallback, React.memo)
   - Virtualization for long lists (react-window)
   - Debounce/throttle event handlers
   - Web Workers for heavy computation

4. **Loading Optimization**
   - Image optimization (next/image, srcset)
   - Lazy loading images and components
   - Preloading critical resources
   - Service workers for caching

---

## Sub-Workflow 6: Design Systems

### Architecture
1. **Token Structure**
   ```
   tokens/
   ├── colors.json
   ├── typography.json
   ├── spacing.json
   └── shadows.json
   ```

2. **Component Library Structure**
   ```
   components/
   ├── primitives/      # Button, Input, Text
   ├── composites/      # Card, Modal, Dropdown
   ├── patterns/        # Forms, Tables, Navigation
   └── layouts/         # Page, Grid, Stack
   ```

### Implementation
3. **Storybook Setup**
   ```tsx
   // Component.stories.tsx
   export default {
     title: 'Components/Button',
     component: Button,
     argTypes: {
       variant: { control: 'select', options: ['primary', 'secondary'] },
     },
   };
   
   export const Primary = { args: { variant: 'primary', children: 'Click me' } };
   ```

4. **Documentation**
   - Usage examples
   - Props documentation
   - Do's and don'ts
   - Accessibility notes

---

## Sub-Workflow 7: Accessibility

### Audit
1. **WCAG Checklist**
   - Perceivable: Alt text, color contrast, captions
   - Operable: Keyboard navigation, focus management
   - Understandable: Clear labels, error messages
   - Robust: Semantic HTML, ARIA when needed

### Implementation
2. **Semantic HTML**
   ```html
   <!-- Use semantic elements -->
   <nav>, <main>, <article>, <aside>, <footer>
   <button> not <div onClick>
   <a> for navigation
   ```

3. **ARIA**
   ```tsx
   // Only when HTML isn't enough
   <div role="dialog" aria-labelledby="title" aria-modal="true">
   <button aria-expanded={isOpen} aria-controls="menu">
   <div aria-live="polite">{notification}</div>
   ```

4. **Focus Management**
   - Visible focus indicators
   - Logical tab order
   - Focus trapping in modals
   - Skip links

---

## Exit Criteria

- [ ] Components are accessible (keyboard, screen reader)
- [ ] Performance meets Core Web Vitals thresholds
- [ ] Responsive across breakpoints
- [ ] State management is predictable
- [ ] Forms have proper validation and UX
- [ ] Design system is documented
