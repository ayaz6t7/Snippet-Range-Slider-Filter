//  /assets/custom-filter.js

class CustomFilter extends HTMLElement {
    constructor() {
      super();
      this.slider = this.querySelector('.custom-filter__slider');
      this.currentValueDisplay = this.querySelector('.custom-filter__current-value');
      this.labels = this.querySelectorAll('.custom-filter__label');
      this.resetButton = this.querySelector('.custom-filter__reset');
      
      // Filter steps: 0 = None, 1 = Low, 2 = Medium, 3 = High
      this.filterSteps = ['None', 'Low', 'Medium', 'High'];
      this.filterValues = ['', 'low', 'medium', 'high'];
      
      this.init();
    }
  
    init() {
      if (!this.slider) return;
      
      // Set initial state
      this.updateDisplay();
      
      // Add event listeners
      this.slider.addEventListener('input', this.handleSliderChange.bind(this));
      this.slider.addEventListener('change', this.handleSliderCommit.bind(this));
      
      if (this.resetButton) {
        this.resetButton.addEventListener('click', this.handleReset.bind(this));
      }
      
      // Initialize from URL parameters
      this.initializeFromURL();
    }
  
    handleSliderChange(event) {
      const value = parseInt(event.target.value);
      this.updateDisplay(value);
    }
  
    handleSliderCommit(event) {
      const value = parseInt(event.target.value);
      this.updateDisplay(value);
      this.applyFilter(value);
    }
  
    updateDisplay(value = null) {
      if (value === null) {
        value = parseInt(this.slider.value);
      }
      
      // Update current value display
      if (this.currentValueDisplay) {
        this.currentValueDisplay.textContent = this.filterSteps[value];
      }
      
      // Update label states
      this.labels.forEach((label, index) => {
        label.classList.toggle('active', index === value);
      });
      
      // Show/hide reset button
      if (this.resetButton) {
        this.resetButton.classList.toggle('hidden', value === 0);
      }
    }
  
    applyFilter(value) {
      const filterValue = this.filterValues[value];
      const metafieldKey = this.getAttribute('data-metafield-key') || 'intensity';
      
      // Update URL without page refresh
      this.updateURL(metafieldKey, filterValue);
      
      // Apply client-side filtering
      this.filterProducts(metafieldKey, filterValue);
      
      // Update product count
      this.updateProductCount();
    }
  
    filterProducts(metafieldKey, filterValue) {
      const productGrid = document.getElementById('product-grid');
      if (!productGrid) return;
      
      const productItems = productGrid.querySelectorAll('.grid__item[data-product-id]');
      let visibleCount = 0;
      
      productItems.forEach(item => {
        const productMetafieldValue = item.getAttribute(`data-${metafieldKey.replace('_', '-')}`);
        
        let shouldShow = false;
        
        if (filterValue === '') {
          // Show all products when filter is "None"
          shouldShow = true;
        } else {
          // STRICT FILTERING: Only show products that exactly match the filter value
          // Products without metafield values will be hidden when filter is applied
          shouldShow = (productMetafieldValue === filterValue);
        }
        
        if (shouldShow) {
          item.style.display = '';
          item.classList.remove('custom-filter-hidden');
          visibleCount++;
        } else {
          item.style.display = 'none';
          item.classList.add('custom-filter-hidden');
        }
      });
      
      // Show/hide empty state
      this.toggleEmptyState(visibleCount === 0);
    }
  
    toggleEmptyState(isEmpty) {
      const productGrid = document.getElementById('product-grid');
      const collection = productGrid?.closest('.collection');
      
      if (!collection) return;
      
      let emptyState = collection.querySelector('.custom-filter-empty-state');
      
      if (isEmpty) {
        if (!emptyState) {
          emptyState = document.createElement('div');
          emptyState.className = 'custom-filter-empty-state';
          emptyState.innerHTML = `
            <div style="text-align: center; padding: 3rem 1rem;">
              <h3 style="margin-bottom: 1rem;">No products match your filter</h3>
              <p style="color: #666; margin-bottom: 1.5rem;">Try adjusting your filter or reset to see all products.</p>
              <button type="button" class="button button--secondary custom-filter-reset-from-empty">
                Show All Products
              </button>
            </div>
          `;
          collection.appendChild(emptyState);
          
          // Add event listener to reset button
          const resetBtn = emptyState.querySelector('.custom-filter-reset-from-empty');
          resetBtn?.addEventListener('click', () => {
            this.slider.value = 0;
            this.updateDisplay(0);
            this.applyFilter(0);
          });
        }
        emptyState.style.display = 'block';
      } else {
        if (emptyState) {
          emptyState.style.display = 'none';
        }
      }
    }
  
    updateProductCount() {
      const productGrid = document.getElementById('product-grid');
      if (!productGrid) return;
      
      const visibleProducts = productGrid.querySelectorAll('.grid__item[data-product-id]:not(.custom-filter-hidden)');
      const totalProducts = productGrid.querySelectorAll('.grid__item[data-product-id]');
      
      // Update product count displays
      const countElements = document.querySelectorAll('#ProductCount, #ProductCountDesktop');
      countElements.forEach(element => {
        if (element) {
          const currentText = element.textContent;
          const newText = currentText.replace(/\d+/, visibleProducts.length);
          element.textContent = newText;
        }
      });
      
      // Add filter info if filtering is active
      const currentStep = parseInt(this.slider.value);
      if (currentStep > 0) {
        countElements.forEach(element => {
          if (element && !element.querySelector('.filter-info')) {
            const filterInfo = document.createElement('span');
            filterInfo.className = 'filter-info';
            filterInfo.style.cssText = 'font-size: 0.85em; color: #666; margin-left: 0.5rem;';
            filterInfo.textContent = `(filtered by ${this.filterSteps[currentStep]})`;
            element.appendChild(filterInfo);
          }
        });
      } else {
        // Remove filter info when not filtering
        document.querySelectorAll('.filter-info').forEach(info => info.remove());
      }
    }
  
    updateURL(metafieldKey, filterValue) {
      const url = new URL(window.location);
      const paramName = `custom_filter_${metafieldKey}`;
      
      if (filterValue && filterValue !== '') {
        url.searchParams.set(paramName, filterValue);
      } else {
        url.searchParams.delete(paramName);
      }
      
      // Update URL without page refresh
      window.history.replaceState({}, '', url.toString());
    }
  
    initializeFromURL() {
      const url = new URL(window.location);
      const metafieldKey = this.getAttribute('data-metafield-key') || 'intensity';
      const paramName = `custom_filter_${metafieldKey}`;
      const currentValue = url.searchParams.get(paramName);
      
      if (currentValue) {
        const valueIndex = this.filterValues.indexOf(currentValue);
        if (valueIndex !== -1) {
          this.slider.value = valueIndex;
          this.updateDisplay(valueIndex);
          // Apply filter immediately
          setTimeout(() => {
            this.applyFilter(valueIndex);
          }, 100);
        }
      }
    }
  
    handleReset(event) {
      event.preventDefault();
      this.slider.value = 0;
      this.updateDisplay(0);
      this.applyFilter(0);
    }
  
    // Static method to initialize all custom filters
    static initializeAll() {
      const customFilters = document.querySelectorAll('custom-filter');
      customFilters.forEach(filter => {
        // Re-apply current filter if active
        const slider = filter.querySelector('.custom-filter__slider');
        if (slider && parseInt(slider.value) > 0) {
          const metafieldKey = filter.getAttribute('data-metafield-key') || 'intensity';
          const filterValue = filter.filterValues[parseInt(slider.value)];
          filter.filterProducts(metafieldKey, filterValue);
          filter.updateProductCount();
        }
      });
    }
  }
  
  // Custom element definition
  customElements.define('custom-filter', CustomFilter);
  
  // Initialize when DOM is loaded
  document.addEventListener('DOMContentLoaded', () => {
    // Small delay to ensure all elements are ready
    setTimeout(() => {
      CustomFilter.initializeAll();
    }, 200);
  });
  
  // Re-initialize after any dynamic content changes
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        // Check if product grid was updated
        const hasProductGrid = Array.from(mutation.addedNodes).some(node => 
          node.nodeType === 1 && (
            node.id === 'product-grid' || 
            node.querySelector && node.querySelector('#product-grid')
          )
        );
        
        if (hasProductGrid) {
          setTimeout(() => {
            CustomFilter.initializeAll();
          }, 100);
        }
      }
    });
  });
  
  // Observe changes to the main content area
  const mainContent = document.getElementById('ProductGridContainer') || document.body;
  observer.observe(mainContent, {
    childList: true,
    subtree: true
  });
  
  // Disable the original facet system integration for custom filters
  // (Keep the existing facet system working for other filters)
  console.log('Custom Filter System: Client-side filtering enabled'); 