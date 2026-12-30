/* The one settings block for this site (read by stack.js). An empty value keeps that piece off. The game in play/ does not read it and loads no script.
   KIT_TAG_ID is empty: Kit has no tag for this game yet, so sign-ups join the studio list without the game's name. Put the tag's number here when it exists.
   Below it: what is taken off the address and off the sending site's address before stack.js starts, so that no count can carry it. privacy.html says so in words. */
window.SITE = {
 "GAME_SLUG": "moving-parts",
 "APPSTORE_URL": "",
 "PRICE_TEXT": "$4.99",
 "ANALYTICS_ENABLED": true,
 "ANALYTICS_HOSTS": "moving-parts.thecullenstudios.com",
 "CF_WEB_ANALYTICS_TOKEN": "",
 "UMAMI_SCRIPT_URL": "https://cloud.umami.is/script.js",
 "UMAMI_WEBSITE_ID": "43296fd5-9ab5-4f7b-b5ac-ff7fd303afec",
 "COUNTER_URL": "https://pulse.thecullenstudios.com/e",
 "KIT_FORM_ID": "10282545",
 "KIT_FORM_ACTION": "",
 "KIT_TAG_ID": ""
};
(function () {
  try {   /* the page's address keeps its campaign tags (utm_...) and nothing else: no click number (fbclid, gclid), no other word */
    var tags = (location.search.match(/[?&]utm_(source|medium|campaign|term|content)=[^&#]*/g) || []).map(function (x) { return x.slice(1); }).join('&');
    if (location.search !== (tags ? '?' + tags : '') || location.hash) history.replaceState(null, '', location.pathname + (tags ? '?' + tags : ''));
    if (location.search !== (tags ? '?' + tags : '')) SITE.ANALYTICS_ENABLED = false;
  } catch (e) { SITE.ANALYTICS_ENABLED = false; }
  try {   /* of the site that sent the visitor, its name only, never the page */
    var from = document.referrer, a = document.createElement('a'), name = ''; if (from) { a.href = from; name = a.protocol + '//' + a.host + '/'; }
    if (from !== name) Object.defineProperty(document, 'referrer', { configurable: true, get: function () { return name; } });
    if (document.referrer !== name) SITE.ANALYTICS_ENABLED = false;   /* a browser that will not have it counts nothing */
  } catch (e) { SITE.ANALYTICS_ENABLED = false; }
})();
