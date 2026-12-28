// Shared Toast Delegate — Uses unified Civentral ToastUtils (#civToastStack)
(function (root) {
  if (root.ToastUtils && typeof root.ToastUtils.showToast === 'function') {
    root.showToast = root.ToastUtils.showToast;
    return;
  }
  root.showToast = function (msg) {
    console.warn('[CiventralToast]', msg);
  };
})(typeof window !== 'undefined' ? window : this);
