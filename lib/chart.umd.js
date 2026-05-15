/*!
 * Chart.js UMD stub
 *
 * This is a minimal stub of Chart.js that exposes the Chart constructor
 * so the application does not crash when the real Chart.js library is
 * unavailable.  Replace this file with the real Chart.js UMD build
 * (https://cdn.jsdelivr.net/npm/chart.js/dist/chart.umd.js) for full
 * chart rendering support.
 */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined'
    ? (module.exports = factory())
    : typeof define === 'function' && define.amd
    ? define(factory)
    : ((global = typeof globalThis !== 'undefined' ? globalThis : global || self),
       (global.Chart = factory()));
})(this, function () {
  'use strict';

  /**
   * Minimal Chart constructor stub.
   * Accepts the same (canvas, config) signature as the real Chart.js.
   */
  function Chart(canvas, config) {
    this._canvas = canvas;
    this._config = config;
    this._destroyed = false;

    // Draw a simple fallback message on the canvas so the user knows
    // the real Chart.js library is not loaded.
    if (canvas && canvas.getContext) {
      var ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = '14px sans-serif';
        ctx.fillStyle = '#888';
        ctx.textAlign = 'center';
        ctx.fillText(
          'Chart.js not loaded — replace lib/chart.umd.js with the real build.',
          canvas.width / 2,
          canvas.height / 2
        );
      }
    }
  }

  /** Destroy the chart instance (no-op in stub). */
  Chart.prototype.destroy = function () {
    this._destroyed = true;
  };

  /** Update the chart (no-op in stub). */
  Chart.prototype.update = function () {};

  /** Minimal static register method (no-op in stub). */
  Chart.register = function () {};

  return Chart;
});
