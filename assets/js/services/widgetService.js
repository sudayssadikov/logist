/**
 * LogiFlow Dashboard Widget Layout Service
 * Draggable widget position persistence, hide/show, resize, layout save/restore
 * Backend-ready: mirrors GET /api/widgets/layout, PUT /api/widgets/layout
 */

const widgetService = {
  defaultLayout: [
    { id: "kpi-cards", label: "KPI Cards", visible: true, order: 0, size: "full" },
    { id: "revenue-chart", label: "Revenue Chart", visible: true, order: 1, size: "large" },
    { id: "delivery-map", label: "Delivery Map", visible: true, order: 2, size: "small" },
    { id: "top-routes", label: "Top Routes", visible: true, order: 3, size: "medium" },
    { id: "recent-freight", label: "Recent Freight", visible: true, order: 4, size: "medium" },
    { id: "activity-feed", label: "Activity Feed", visible: true, order: 5, size: "small" },
    { id: "quick-stats", label: "Quick Stats", visible: true, order: 6, size: "small" }
  ],

  getLayout() {
    const saved = storage.getObject(storage.keys.WIDGET_LAYOUT);
    return saved || [...this.defaultLayout];
  },

  saveLayout(layout) {
    storage.setObject(storage.keys.WIDGET_LAYOUT, layout);
  },

  resetLayout() {
    storage.setObject(storage.keys.WIDGET_LAYOUT, [...this.defaultLayout]);
    return [...this.defaultLayout];
  },

  toggleWidget(widgetId) {
    const layout = this.getLayout();
    const widget = layout.find(w => w.id === widgetId);
    if (widget) {
      widget.visible = !widget.visible;
      this.saveLayout(layout);
    }
    return layout;
  },

  showWidget(widgetId) {
    const layout = this.getLayout();
    const widget = layout.find(w => w.id === widgetId);
    if (widget) {
      widget.visible = true;
      this.saveLayout(layout);
    }
    return layout;
  },

  hideWidget(widgetId) {
    const layout = this.getLayout();
    const widget = layout.find(w => w.id === widgetId);
    if (widget) {
      widget.visible = false;
      this.saveLayout(layout);
    }
    return layout;
  },

  resizeWidget(widgetId, size) {
    const layout = this.getLayout();
    const widget = layout.find(w => w.id === widgetId);
    if (widget) {
      widget.size = size;
      this.saveLayout(layout);
    }
    return layout;
  },

  reorderWidgets(fromIndex, toIndex) {
    const layout = this.getLayout();
    const [moved] = layout.splice(fromIndex, 1);
    layout.splice(toIndex, 0, moved);
    layout.forEach((w, i) => w.order = i);
    this.saveLayout(layout);
    return layout;
  },

  getVisibleWidgets() {
    return this.getLayout().filter(w => w.visible).sort((a, b) => a.order - b.order);
  },

  getHiddenWidgets() {
    return this.getLayout().filter(w => !w.visible);
  },

  getSizeClass(size) {
    const classes = {
      full: "col-span-full",
      large: "col-span-full lg:col-span-8",
      medium: "col-span-full md:col-span-6",
      small: "col-span-full md:col-span-6 lg:col-span-4"
    };
    return classes[size] || classes.medium;
  }
};
