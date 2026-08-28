import $ from 'jquery';
import _ from 'underscore';
import Backbone from 'backbone';
import '../sass/main.scss';

// The legacy code spliced in below expects these globals.
window.$ = $;
window.jQuery = $;
window._ = _;
window.Backbone = Backbone;
// Backbone captured `$` at import time, before the globals above existed.
Backbone.$ = $;

/* WFP_LEGACY */

// Restore the host page's globals (mirrors the old Grunt footer).
jQuery.noConflict(true);
_.noConflict();
Backbone.noConflict();
