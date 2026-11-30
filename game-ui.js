(() => {
  const touchDevice = navigator.maxTouchPoints > 0 || window.matchMedia('(any-pointer: coarse)').matches;
  document.documentElement.classList.toggle('touch-device', touchDevice);
})();
