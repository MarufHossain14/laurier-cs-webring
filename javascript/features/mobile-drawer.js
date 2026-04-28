window.mobileDrawer = function mobileDrawer() {
  return {
    isOpen: false,
    dragging: false,
    backdropVisible: false,
    startY: 0,
    startTime: 0,
    closedOffset: 0,
    dragDelta: 0,

    init() {
      this.$nextTick(() => {
        this.closedOffset = this.getClosedOffset();
        this.setPosition(this.closedOffset);
      });

      window.addEventListener("mousemove", (event) => this.onMouseMove(event));
      window.addEventListener("mouseup", () => this.onMouseUp());
    },

    getClosedOffset() {
      const el = this.$refs.drawer;
      if (!el) return 300;

      const collapsedHeight = 72;
      return el.offsetHeight - collapsedHeight;
    },

    setPosition(y) {
      const el = this.$refs.drawer;
      if (!el) return;

      const clamped = Math.max(0, y);
      el.style.setProperty("--drawer-y", `${clamped}px`);

      const progress = 1 - clamped / (this.closedOffset || 1);
      this.backdropVisible = progress > 0.05;
    },

    snapTo(targetOpen) {
      this.isOpen = targetOpen;
      this.dragging = false;

      const target = targetOpen ? 0 : this.closedOffset;
      this.setPosition(target);
      this.backdropVisible = targetOpen;
    },

    toggle() {
      this.closedOffset = this.getClosedOffset();
      this.snapTo(!this.isOpen);
    },

    close() {
      this.closedOffset = this.getClosedOffset();
      this.snapTo(false);
    },

    onTouchStart(event) {
      if (event.touches.length !== 1) return;
      this.beginDrag(event.touches[0].clientY);
    },

    onTouchMove(event) {
      if (!this.dragging) return;
      this.updateDrag(event.touches[0].clientY);
    },

    onTouchEnd() {
      if (!this.dragging) return;
      this.endDrag();
    },

    onMouseDown(event) {
      this.beginDrag(event.clientY);
    },

    onMouseMove(event) {
      if (!this.dragging) return;

      event.preventDefault();
      this.updateDrag(event.clientY);
    },

    onMouseUp() {
      if (!this.dragging) return;
      this.endDrag();
    },

    beginDrag(y) {
      this.closedOffset = this.getClosedOffset();
      this.dragging = true;
      this.startY = y;
      this.startTime = Date.now();
      this.dragDelta = 0;
      document.body.style.userSelect = "none";
    },

    updateDrag(y) {
      const currentOffset = this.isOpen ? 0 : this.closedOffset;
      this.dragDelta = y - this.startY;

      const nextY = currentOffset + this.dragDelta;
      this.setPosition(nextY);
    },

    endDrag() {
      document.body.style.userSelect = "";
      this.dragging = false;

      const elapsed = Date.now() - this.startTime;
      const velocity = this.dragDelta / Math.max(elapsed, 1);
      const currentOffset = this.isOpen ? 0 : this.closedOffset;
      const finalY = currentOffset + this.dragDelta;
      const midpoint = this.closedOffset / 2;

      const isFlickDown = velocity > 0.3;
      const isFlickUp = velocity < -0.3;

      if (isFlickUp) {
        this.snapTo(true);
      } else if (isFlickDown) {
        this.snapTo(false);
      } else {
        this.snapTo(finalY < midpoint);
      }
    },
  };
};
