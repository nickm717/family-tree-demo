import { CONF, SRC } from './state.js';
import { chip, el } from './helpers.js';

  // ---------- research ----------
  function renderResearch() {
    var dl = document.getElementById('labels'); dl.textContent = '';
    ['rec', 'ok', 'doc', 'mid', 'low'].forEach(function (k) { var dt = el('dt'); dt.appendChild(chip(k)); dl.appendChild(dt); dl.appendChild(el('dd', '', CONF[k][2])); });
    var ol = document.getElementById('srclist'); ol.textContent = '';
    Object.keys(SRC).forEach(function (k) { var li = el('li'); li.id = 'src-' + k; li.innerHTML = SRC[k]; ol.appendChild(li); });
  }

export { renderResearch };
