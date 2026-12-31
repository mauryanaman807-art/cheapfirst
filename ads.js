/* CheapFirst sponsored units — real Meesho listings, rotated per load.
   No third-party ad network. Click opens the Meesho product page. */
(function () {
  'use strict';
  var ADS = [
  {
    "t": "Ghar Soaps Magic Facewash 100ml",
    "p": 297,
    "m": 333,
    "img": "https://images.meesho.com/images/products/434200566/ivj5b_512.avif?width=400",
    "u": "https://www.meesho.com/ghar-soaps-magic-de-tan-face-wash-i-with-sandalwood-saffron-glutathione-tan-removal-brightening-and-glowing-skin-i-for-all-skin-type-skin-i-for-man-women-100ml/p/76ifau"
  },
  {
    "t": "Men Popcorn Boxy Tshirts",
    "p": 248,
    "m": null,
    "img": "https://images.meesho.com/images/products/1064678097/rjcpx_512.avif?width=400",
    "u": "https://www.meesho.com/winter-boxy-fit-t-shirt/p/hlvqvl"
  },
  {
    "t": "Body Lotions",
    "p": 266,
    "m": 480,
    "img": "https://images.meesho.com/images/products/218243929/yahym_512.avif?width=400",
    "u": "https://www.meesho.com/600ml-cocoa-butter-body-care-lotion-300ml-2-pack-of-2-non-sticky-fast-observing-lotion-for-dry-all-skin-type/p/3lxq3d"
  },
  {
    "t": "Ghar Soaps Magic Soap 100g",
    "p": 189,
    "m": 210,
    "img": "https://images.meesho.com/images/products/328554683/muhna_512.avif?width=400",
    "u": "https://www.meesho.com/ghar-soaps-magic-soap-with-saffron-and-sandalwood-tan-reducing-soap-for-all-skin-types-100-gm/p/5fm2ez"
  },
  {
    "t": "Dettol Antiseptic Liquid 250ml",
    "p": 137,
    "m": 159,
    "img": "https://images.meesho.com/images/products/557322973/nj2hm_512.avif?width=400",
    "u": "https://www.meesho.com/dettol-germ-defence-antiseptic-liquid-250ml/p/97td5p"
  },
  {
    "t": "Sizzling Chunky Women Necklaces & Chains",
    "p": 113,
    "m": null,
    "img": "https://images.meesho.com/images/products/456884037/wueg7_512.avif?width=400",
    "u": "https://www.meesho.com/gold-heart-shap-necklace-chain-fancy-micro-gold-plated-pendent-set-for-girls-and-women-premium-stainless-steel-heart-with-bow-pendant-necklace-for-girls-gold-plated-plated-alloy-stainless-steel-choker-pack-of-1/p/7k0lz9"
  },
  {
    "t": "VOKKA New Unisex Perfumes",
    "p": 84,
    "m": 390,
    "img": "https://images.meesho.com/images/products/716759106/pmkte_512.avif?width=400",
    "u": "https://www.meesho.com/vokka-pure-luxury-long-lasting-unisex-perfume-20ml-eau-de-parfum-perfume-for-man-woman-premium-fragrance-pocket-perfumes-gifts-for-him-her-fresh-fruity-vanilla-notes/p/buqmv6"
  },
  {
    "t": "Sassy Women Briefs",
    "p": 215,
    "m": null,
    "img": "https://images.meesho.com/images/products/366183314/dylok_512.avif?width=400",
    "u": "https://www.meesho.com/fanmade-pack-of-6-printed-pure-cotton-briefs-for-womensgirls-for-everyday-use-pantys-comfortable-multicolour-panties-pack-of-6/p/620kuq"
  },
  {
    "t": "Trendy Latest Women Tops & Tunics",
    "p": 192,
    "m": null,
    "img": "https://images.meesho.com/images/products/205175644/6uzva_512.avif?width=400",
    "u": "https://www.meesho.com/full-sleeves-high-neck-top/p/3e5mjg"
  },
  {
    "t": "Cotton Blend Men Cotton Blend Regular Tshirts",
    "p": 292,
    "m": null,
    "img": "https://images.meesho.com/images/products/893800312/bpta4_512.avif?width=400",
    "u": "https://www.meesho.com/hoodler-men-henley-neck-t-shirt-cotton-blend-waffel-knit/p/es58qg"
  },
  {
    "t": "Premium Unique Lipsticks",
    "p": 89,
    "m": null,
    "img": "https://images.meesho.com/images/products/473187188/o8clv_512.avif?width=400",
    "u": "https://www.meesho.com/pack-of-3aloe-vera-moisturizing-lipstick-long-lasting-notorious-lip-balm/p/7tq1kk"
  },
  {
    "t": "Ponds Face Wash 100G",
    "p": 158,
    "m": 252,
    "img": "https://images.meesho.com/images/products/468339856/4n1q5_512.avif?width=400",
    "u": "https://www.meesho.com/ponds-bright-beauty-spot-less-facewash-100-g/p/7qu5cg"
  },
  {
    "t": "Men Cotton Blend Regular Tshirts",
    "p": 241,
    "m": null,
    "img": "https://images.meesho.com/images/products/648172896/wxub6_512.avif?width=400",
    "u": "https://www.meesho.com/white-half-zipper-hyneck/p/apwleo"
  },
  {
    "t": "Urbane Ravishing Women Women Trousers",
    "p": 178,
    "m": null,
    "img": "https://images.meesho.com/images/products/530993978/vkbtm_512.avif?width=400",
    "u": "https://www.meesho.com/trendy-retro-women-women-trousers/p/8s51kq"
  }
];

  var ROTATE_MS = 12000;
  var INFEED_EVERY = 8;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function inr(n) { return '\u20B9' + Number(n).toLocaleString('en-IN'); }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  var pool = shuffle(ADS.slice());
  var cursor = 0;
  function take() { var a = pool[cursor % pool.length]; cursor++; return a; }

  function priceLine(a, cls) {
    var off = (a.m && a.m > a.p) ? Math.round((1 - a.p / a.m) * 100) : 0;
    return '<div class="' + cls + '"><span class="ad-price">' + inr(a.p) + '</span>' +
      (a.m && a.m > a.p ? '<span class="ad-mrp">' + inr(a.m) + '</span>' : '') +
      (off ? '<span class="ad-off">' + off + '% off</span>' : '') + '</div>';
  }

  function leaderHTML(a) {
    return '<a class="ad-card ad-card-leader" href="' + esc(a.u) + '" target="_blank" rel="sponsored nofollow noopener">' +
      '<span class="ad-badge">Sponsored</span>' +
      '<span class="ad-thumb"><img src="' + esc(a.img) + '" alt="' + esc(a.t) + '" loading="lazy" decoding="async"></span>' +
      '<span class="ad-body">' +
        '<span class="ad-title">' + esc(a.t) + '</span>' +
        priceLine(a, 'ad-prices') +
        '<span class="ad-meta">Meesho</span>' +
      '</span>' +
      '<span class="ad-cta">Dekhein<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></span>' +
    '</a>';
  }

  function feedHTML(a) {
    return '<a class="ad-card ad-card-feed" href="' + esc(a.u) + '" target="_blank" rel="sponsored nofollow noopener">' +
      '<span class="ad-badge">Sponsored</span>' +
      '<span class="ad-thumb"><img src="' + esc(a.img) + '" alt="' + esc(a.t) + '" loading="lazy" decoding="async"></span>' +
      '<span class="ad-body">' +
        '<span class="ad-title">' + esc(a.t) + '</span>' +
        priceLine(a, 'ad-prices') +
        '<span class="ad-meta">Meesho \u00b7 sponsored pick</span>' +
      '</span>' +
      '<span class="ad-cta">Dekhein<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></span>' +
    '</a>';
  }

  function railHTML(a) {
    return '<a class="ad-card ad-card-rail" href="' + esc(a.u) + '" target="_blank" rel="sponsored nofollow noopener">' +
      '<span class="ad-badge">Sponsored</span>' +
      '<span class="ad-rail-img"><img src="' + esc(a.img) + '" alt="' + esc(a.t) + '" loading="lazy" decoding="async"></span>' +
      '<span class="ad-title ad-title-rail">' + esc(a.t) + '</span>' +
      priceLine(a, 'ad-prices') +
      '<span class="ad-cta ad-cta-block">Meesho par dekhein</span>' +
    '</a>';
  }

  function mount(el, kind, html) {
    if (!el) return;
    el.innerHTML = html;
    el.classList.add('ad-ready');
  }

  var leader = document.getElementById('adLeaderboard');
  var rail = document.getElementById('adRailInner');
  if (leader) mount(leader, 'leader', leaderHTML(take()));
  if (rail) mount(rail, 'rail', railHTML(take()));

  if (leader || rail) {
    setInterval(function () {
      if (leader && leader.offsetParent !== null) {
        leader.classList.add('ad-fade');
        setTimeout(function () { mount(leader, 'leader', leaderHTML(take())); leader.classList.remove('ad-fade'); }, 260);
      }
      if (rail && rail.offsetParent !== null) {
        rail.classList.add('ad-fade');
        setTimeout(function () { mount(rail, 'rail', railHTML(take())); rail.classList.remove('ad-fade'); }, 260);
      }
    }, ROTATE_MS);
  }

  var grid = document.getElementById('productGrid');
  if (!grid) return;
  var lastSig = '';
  function decorate() {
    var cards = [];
    for (var i = 0; i < grid.children.length; i++) {
      if (grid.children[i].classList.contains('card')) cards.push(grid.children[i]);
    }
    var sig = cards.length + '|' + (cards.length ? (cards[0].getAttribute('data-idx') + '-' + cards[cards.length - 1].getAttribute('data-idx')) : '');
    if (sig === lastSig) return;
    lastSig = sig;
    var stale = grid.querySelectorAll('.ad-infeed');
    for (var k = 0; k < stale.length; k++) stale[k].parentNode.removeChild(stale[k]);
    for (var j = 0; j < cards.length; j++) {
      if ((j + 1) % INFEED_EVERY === 0 && j + 1 < cards.length) {
        var wrap = document.createElement('div');
        wrap.className = 'ad-infeed';
        wrap.innerHTML = feedHTML(take());
        grid.insertBefore(wrap, cards[j].nextSibling);
      }
    }
  }
  new MutationObserver(decorate).observe(grid, { childList: true });
  decorate();
})();
