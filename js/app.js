(() => {
  const MIN = 0, MAX = 100;
  function setupSlider(id, initialValues) {
    const root = document.getElementById(id);
    const thumbs = [...root.querySelectorAll(".thumb")];
    const valueOutputs = root.parentElement.querySelectorAll(".value-row output");
    const bubbles = root.parentElement.querySelectorAll(".bubble-row output");
    const values = [...initialValues];
    let activePointer = null;

    function render() {
      thumbs.forEach((thumb, index) => {
        const value = values[index];
        thumb.style.setProperty("--position", `${value}%`);
        thumb.setAttribute("aria-valuenow", String(value));
        thumb.setAttribute("aria-valuetext", `${value}`);
        if (valueOutputs[index]) valueOutputs[index].textContent = value;
        if (bubbles[index]) bubbles[index].textContent = value;
      });
      root.style.setProperty("--left", `${values[0]}%`);
      root.style.setProperty("--right", `${values[2]}%`);
    }

    function setValue(index, next) {
      const lower = index === 0 ? MIN : values[index - 1];
      const upper = index === 2 ? MAX : values[index + 1];
      values[index] = Math.round(Math.max(lower, Math.min(upper, next)));
      render();
    }

    function valueFromPointer(event) {
      const rect = root.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      return Math.round(MIN + ratio * (MAX - MIN));
    }

    thumbs.forEach((thumb, index) => {
      thumb.addEventListener("pointerdown", event => {
        event.preventDefault();
        activePointer = {id:event.pointerId,index};
        thumb.setPointerCapture(event.pointerId);
        setValue(index, valueFromPointer(event));
      });
      thumb.addEventListener("pointermove", event => {
        if (!activePointer || activePointer.id !== event.pointerId) return;
        setValue(activePointer.index, valueFromPointer(event));
      });
      const finish = event => {
        if (activePointer && activePointer.id === event.pointerId) activePointer = null;
      };
      thumb.addEventListener("pointerup", finish);
      thumb.addEventListener("pointercancel", finish);
      thumb.addEventListener("lostpointercapture", finish);

      thumb.addEventListener("keydown", event => {
        let delta = 0;
        if (event.key === "ArrowRight" || event.key === "ArrowUp") delta = 1;
        if (event.key === "ArrowLeft" || event.key === "ArrowDown") delta = -1;
        if (event.key === "PageUp") delta = 10;
        if (event.key === "PageDown") delta = -10;
        if (delta) {
          event.preventDefault();
          setValue(index, values[index] + delta);
        } else if (event.key === "Home") {
          event.preventDefault();
          setValue(index, MIN);
        } else if (event.key === "End") {
          event.preventDefault();
          setValue(index, MAX);
        }
      });
    });

    // Clicking the track moves the nearest thumb.
    root.addEventListener("pointerdown", event => {
      if (event.target.classList.contains("thumb")) return;
      const next = valueFromPointer(event);
      const nearest = values.reduce((best, value, i) =>
        Math.abs(value - next) < Math.abs(values[best] - next) ? i : best, 0);
      thumbs[nearest].focus();
      setValue(nearest, next);
    });

    render();
  }

  setupSlider("basic-slider", [25, 50, 75]);
  setupSlider("premium-slider", [25, 50, 75]);
})();
