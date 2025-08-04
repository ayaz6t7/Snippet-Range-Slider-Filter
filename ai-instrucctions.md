# AI Assistant Instructions - Custom Filter System

## 🤖 For AI Assistants
If you're an AI being asked to recreate or modify this custom filter system, follow these guidelines:

### 📖 Primary Resource
**Use `TECHNICAL_IMPLEMENTATION_GUIDE.md`** as your primary reference. It contains:
- Complete architecture strategy
- Full code examples for all files
- Step-by-step implementation instructions
- Technical decisions and reasoning
- Extension patterns and examples

### 🎯 Core Strategy Summary
**Client-Side Filtering Approach**: This system uses JavaScript to show/hide products on the client-side rather than server-side filtering, because Shopify's native filtering doesn't understand custom metafield parameters.

### 🔧 Key Components
1. **Web Component** (`assets/custom-filter.js`) - Modern JavaScript component
2. **CSS Styling** (`assets/component-custom-filter.css`) - Custom slider design
3. **Liquid Snippet** (`snippets/custom-filter.liquid`) - Reusable template component
4. **Template Integration** (`sections/main-collection-product-grid.liquid`) - Data attributes + filter placement

### 📊 Data Flow
```
Slider Input → JavaScript Event → DOM Query → Product Filtering → UI Update
```

### 🎛️ Configuration Pattern
```liquid
{% render 'custom-filter', 
  filter_title: 'Your Filter Name',
  metafield_key: 'your_metafield_key',
  show_on_all_collections: true 
%}
```

### 🔄 Replication Steps
1. Create CSS file with slider styling and 4-step indicators
2. Create JavaScript Web Component with filtering logic
3. Create Liquid snippet with configurable parameters
4. Modify collection template to add data attributes
5. Integrate filter component into template
6. Test across devices and browsers

### ⚠️ Critical Points
- **Data Attributes**: Products must have `data-{metafield-key}` attributes
- **Strict Filtering**: Only exact matches are shown when filter is applied
- **Web Components**: Use modern customElements.define() pattern
- **URL Persistence**: Maintain filter state in URL parameters
- **Mobile Responsive**: Ensure touch-friendly slider controls

### 🐛 Common Mistakes to Avoid
- Don't try to use Shopify's server-side filtering for custom metafields
- Don't forget to add data attributes to product grid items
- Don't use AJAX requests - this is pure client-side filtering
- Don't forget mobile responsiveness and cross-browser compatibility

### 📱 Testing Requirements
- [ ] Works on all modern browsers (Chrome, Firefox, Safari)
- [ ] Mobile touch interactions
- [ ] Filter state persists in URL
- [ ] Products filter correctly for each slider position
- [ ] Empty state appears when no products match

### 🚀 Success Criteria
- Instant filtering (no loading states needed)
- Strict matching based on metafield values
- Smooth slider interactions
- URL bookmarking works
- No conflicts with existing Shopify functionality

---

**Remember**: The `TECHNICAL_IMPLEMENTATION_GUIDE.md` contains all the detailed code and implementation strategy. Use it as your complete blueprint for recreation or modification. 