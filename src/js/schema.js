/*
 * Dylan's Island · small schema checks for the browser (no dependencies).
 * Every value that comes from outside the code goes through here before the
 * site uses it: localStorage, the URL and hash, and realtime messages.
 * A bad value never throws. It falls back to the default instead.
 */
(function (g) {
  'use strict';

  // A rule is a function that returns true when the value is allowed.
  var str = function (o) {
    o = o || {};
    var max = o.max == null ? 500 : o.max;
    return function (v) {
      if (typeof v !== 'string' || v.length > max) return false;
      if (o.re && !o.re.test(v)) return false;
      if (o.oneOf && o.oneOf.indexOf(v) < 0) return false;
      return true;
    };
  };
  var num = function (o) {
    o = o || {};
    return function (v) {
      if (typeof v !== 'number' || !isFinite(v)) return false;
      if (o.min != null && v < o.min) return false;
      if (o.max != null && v > o.max) return false;
      if (o.int && Math.floor(v) !== v) return false;
      return true;
    };
  };
  var bool = function () { return function (v) { return typeof v === 'boolean'; }; };
  var oneOf = function (list) { return function (v) { return list.indexOf(v) >= 0; }; };
  var arr = function (item, o) {
    o = o || {};
    var max = o.max == null ? 200 : o.max;
    return function (v) { return Array.isArray(v) && v.length <= max && v.every(item); };
  };
  // A plain object whose keys all match keyRe and whose values pass val.
  var map = function (keyRe, val, o) {
    o = o || {};
    var max = o.max == null ? 200 : o.max;
    return function (v) {
      if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
      var keys = Object.keys(v);
      return keys.length <= max && keys.every(function (k) { return keyRe.test(k) && val(v[k]); });
    };
  };
  var obj = function (shape) {
    return function (v) {
      if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
      return Object.keys(shape).every(function (k) { return v[k] === undefined || shape[k](v[k]); });
    };
  };

  // Build a clean copy: every key in `shape` gets the input value when it passes,
  // otherwise the default. Keys that are not in the shape are dropped.
  function pick(input, shape, defaults) {
    var out = {};
    var src = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
    Object.keys(shape).forEach(function (k) {
      out[k] = src[k] !== undefined && shape[k](src[k]) ? src[k] : defaults[k];
    });
    return out;
  }

  // JSON.parse that returns null for anything broken or too large.
  function parseJSON(text, maxBytes) {
    if (typeof text !== 'string' || text.length > (maxBytes || 65536)) return null;
    try { return JSON.parse(text); } catch (e) { return null; }
  }

  function readStore(key, shape, defaults) {
    var raw = null;
    try { raw = g.localStorage.getItem(key); } catch (e) { raw = null; }
    return pick(parseJSON(raw), shape, defaults);
  }

  function writeStore(key, value) {
    try { g.localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }

  // The only hash routes the site knows. Anything else counts as home.
  var ROUTES = ['', '#island'];
  function route(hash) {
    var h = String(hash || '').toLowerCase();
    if (h.indexOf('#island') === 0) return '#island';
    return ROUTES[0];
  }

  g.DI = g.DI || {};
  g.DI.schema = { str: str, num: num, bool: bool, oneOf: oneOf, arr: arr, map: map, obj: obj, pick: pick, parseJSON: parseJSON, readStore: readStore, writeStore: writeStore, route: route };
})(window);
