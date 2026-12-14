// Apply an explicit preference before the first paint, even on slow connections.
document.documentElement.classList.add('js');
try {
    if (localStorage.getItem('theme') === 'dark') document.documentElement.dataset.theme = 'dark';
} catch { /* Storage is optional. */ }
