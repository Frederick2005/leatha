# LEATHA — UI DESIGN SYSTEM

## 1. Design philosophy

Create a distinctive, modern, polished and trustworthy learning platform.

The interface should feel intentionally designed, not like a generic admin template.

Prioritize:
- Clarity and simplicity.
- Excellent usability.
- Consistency across all pages.
- Strong visual hierarchy.
- Responsive design.
- Accessibility.
- Performance.

## 2. Existing visual identity

Before designing:
- Inspect the existing theme and colour tokens.
- Identify the existing typography and font configuration.
- Inspect existing components and layouts.
- Preserve the established brand identity.
- Do not invent replacement brand colours.
- Do not introduce conflicting design systems.

All new components must integrate naturally with the existing application.

## 3. Colour system

Use semantic design tokens rather than scattered hardcoded colours.

Support:
- Primary brand colour.
- Secondary colour.
- Accent colour.
- Background and surface colours.
- Primary and secondary text.
- Borders and separators.
- Success, warning, error and informational states.

Respect the existing dark mode and theme implementation.

Ensure readable contrast in every theme.

## 4. Typography

Establish a consistent typographic hierarchy:
- Page titles.
- Section headings.
- Card headings.
- Body text.
- Supporting descriptions.
- Labels.
- Metadata.

Use appropriate font weights, line heights and sizes.

Avoid excessive font sizes and inconsistent typography.

## 5. Layout and spacing

Use a consistent spacing scale.

Maintain:
- Predictable page margins.
- Consistent content widths.
- Clear section separation.
- Balanced card layouts.
- Proper alignment.
- Appropriate whitespace.

Avoid overcrowding and unnecessary nested cards.

## 6. Components

Maintain consistent styles for:
- Buttons.
- Cards.
- Inputs.
- Selects.
- Dropdowns.
- Dialogs.
- Navigation.
- Tabs.
- Tables.
- Badges.
- Tooltips.
- Notifications.
- Empty states.
- Loading indicators.

Components must have consistent dimensions, radii, typography and interaction behaviour.

Prefer existing shadcn/ui components where appropriate.

## 7. Navigation

Navigation must:
- Make important destinations easy to discover.
- Clearly indicate the active page.
- Support mobile layouts.
- Preserve intuitive navigation hierarchy.
- Avoid unnecessary navigation complexity.

Do not redesign navigation without understanding the existing user roles and permissions.

## 8. Interaction design

Every interactive element should provide appropriate feedback.

Define:
- Hover states.
- Focus states.
- Active states.
- Disabled states.
- Loading states.
- Success feedback.
- Error feedback.

Use subtle transitions and meaningful animations.

Avoid distracting or excessive motion.

## 9. Responsive design

Design mobile-first where practical.

Verify:
- Small mobile screens.
- Larger mobile screens.
- Tablets.
- Laptops.
- Desktop displays.

Prevent:
- Horizontal overflow.
- Clipped content.
- Overlapping elements.
- Unusable navigation.
- Tiny touch targets.

Adapt layouts to available screen space instead of simply shrinking desktop interfaces.

## 10. Data-heavy interfaces

For dashboards, learning analytics and tables:
- Prioritize readability.
- Present important information clearly.
- Use meaningful visualizations.
- Avoid unnecessary decoration.
- Provide useful empty and loading states.
- Make filtering and navigation intuitive.

Do not invent metrics or display misleading information.

## 11. Accessibility

Follow accessible design practices:
- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Appropriate ARIA attributes.
- Sufficient colour contrast.
- Descriptive labels.
- Reduced-motion support.

Do not communicate important information through colour alone.

## 12. Visual quality assurance

Before considering a page complete:
- Inspect the rendered page using Playwright.
- Compare its appearance with the rest of the application.
- Check spacing and alignment.
- Test all interactive elements.
- Inspect mobile and desktop layouts.
- Check for visual inconsistencies.
- Fix obvious design defects.

## 13. Design consistency rule

Every new page must look like part of the same product.

Reuse the established design tokens, components, typography, navigation patterns and interaction conventions.

Do not create a new visual identity for individual pages.

## 14. Final quality standard

A finished interface must be:
- Visually polished.
- Functionally complete.
- Responsive.
- Accessible.
- Consistent with Leatha.
- Maintainable.
- Suitable for real users.

Never prioritize visual decoration over usability.
