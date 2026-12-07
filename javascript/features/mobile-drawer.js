window.mobileDrawer = function mobileDrawer() {
  const desktop = window.matchMedia("(min-width: 640px)");
  let observer;
  let gesture;

  return {
    isOpen: false,

    init() {
      this.$nextTick(() => {
        observer = new ResizeObserver(() => {
          if (!gesture?.dragging) this.resetPosition();
        });
        observer.observe(this.$refs.content);
        this.resetPosition();
        this.$refs.drawer.getBoundingClientRect();
        this.$refs.drawer.classList.add("is-ready");
      });
    },

    destroy() {
      observer?.disconnect();
      if (this.isOpen) this.setBackgroundInert(false);
    },

    resetPosition() {
      this.$refs.drawer.style.transform = this.isOpen
        ? "translateY(0)"
        : `translateY(${this.$refs.content.offsetHeight}px)`;
      this.$refs.backdrop.style.removeProperty("opacity");
    },

    setBackgroundInert(inert) {
      document.querySelectorAll("body > main, body > a[href='#webring-list']")
        .forEach((element) => { element.inert = inert; });
    },

    setOpen(open) {
      gesture = undefined;
      this.$refs.drawer.classList.remove("is-dragging");
      this.$refs.backdrop.classList.remove("is-dragging");

      if (this.isOpen !== open) {
        this.isOpen = open;
        this.setBackgroundInert(open);
        if (!desktop.matches) this.$refs.toggle.focus({ preventScroll: true });
      }
      this.resetPosition();
    },

    onResize() {
      if (desktop.matches && (this.isOpen || gesture)) this.setOpen(false);
    },

    keepFocus(event) {
      if (!this.isOpen) return;
      const controls = this.$refs.drawer.querySelectorAll("button, a[href], [tabindex='0']");
      const edge = event.shiftKey ? controls[0] : controls[controls.length - 1];
      if (event.target !== edge) return;
      event.preventDefault();
      const next = event.shiftKey ? controls[controls.length - 1] : controls[0];
      next.focus();
    },

    startDrag(event) {
      if (gesture || !event.isPrimary || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      gesture = {
        id: event.pointerId,
        startY: event.clientY,
        lastY: event.clientY,
        lastTime: event.timeStamp,
        velocity: 0,
        dragging: false,
      };
    },

    moveDrag(event) {
      if (gesture?.id !== event.pointerId) return;
      const delta = event.clientY - gesture.startY;
      if (!gesture.dragging) {
        if (Math.abs(delta) < 5) return;
        const drawer = this.$refs.drawer;
        gesture.closed = this.$refs.content.offsetHeight;
        gesture.origin = new DOMMatrixReadOnly(getComputedStyle(drawer).transform).m42;
        gesture.dragging = true;
        drawer.classList.add("is-dragging");
        this.$refs.backdrop.classList.add("is-dragging");
      }

      const elapsed = event.timeStamp - gesture.lastTime;
      if (elapsed > 0) gesture.velocity = (event.clientY - gesture.lastY) / elapsed;
      gesture.lastY = event.clientY;
      gesture.lastTime = event.timeStamp;

      const closed = gesture.closed;
      const position = Math.max(0, Math.min(closed, gesture.origin + delta));
      this.$refs.drawer.style.transform = `translateY(${position}px)`;
      this.$refs.backdrop.style.opacity = closed ? 1 - position / closed : 0;
    },

    finishDrag(event) {
      if (gesture?.id !== event.pointerId) return;
      if (!gesture.dragging) {
        this.setOpen(!this.isOpen);
        return;
      }

      const delta = event.clientY - gesture.startY;
      const position = gesture.origin + delta;
      const velocity = event.timeStamp - gesture.lastTime < 80 ? gesture.velocity : 0;
      const isFlick = Math.abs(delta) >= 12 && Math.abs(velocity) > 0.35;
      this.setOpen(isFlick ? velocity < 0 : position < this.$refs.content.offsetHeight / 2);
    },

    cancelDrag(event) {
      if (gesture?.id === event.pointerId) this.setOpen(this.isOpen);
    },
  };
};
