/* Runs synchronously in <head>, before first paint.
 * Initializes theme tokens and preferences cleanly with zero text-hiding.
 */
(function () {
    try {
        var root = document.documentElement;
        root.classList.add('js-ready');
    } catch (e) {
        // Fallback gracefully
    }
})();
