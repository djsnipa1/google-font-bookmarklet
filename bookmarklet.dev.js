javascript:(function(){
    var WFP = window.WFP = window.WFP || {};
    WFP.bookmarklet = 4;
    WFP.Picker && WFP.Picker.show();
    if (WFP.attached || WFP.Picker) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'http://localhost:5173/WFP.css';
    document.head.appendChild(link);
    var script = document.createElement('script');
    script.src = 'http://localhost:5173/WFP.full.min.js';
    document.head.appendChild(script);
})();
