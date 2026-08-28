javascript:(function(){
    var WFP = window.WFP = window.WFP || {},
        protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
    WFP.bookmarklet = 4;
    WFP.Picker && WFP.Picker.show();
    if (WFP.attached || WFP.Picker) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = protocol + '//djsnipa1.github.io/google-font-bookmarklet/WFP.css';
    document.head.appendChild(link);
    var script = document.createElement('script');
    script.src = protocol + '//djsnipa1.github.io/google-font-bookmarklet/WFP.full.min.js';
    document.head.appendChild(script);
    WFP.attached = true;
})();