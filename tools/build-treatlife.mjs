// Builds the treatlife site from tools/treatlife-recipes.json.
// Run: node tools/build-treatlife.mjs   (output goes to treatlife/, which is committed as plain HTML)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'treatlife');
const recipes = JSON.parse(readFileSync(join(root, 'tools/treatlife-recipes.json'), 'utf8'));
const SITE = 'https://thetreatlife.netlify.app';

const CATS = [
  ['cookies-bars', 'cookies + bars'],
  ['cakes-muffins', 'cakes + muffins'],
  ['breads', 'breads'],
  ['dinners', 'dinners'],
  ['better-for-you', 'better-for-you treats'],
];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const logo = `<svg width="30" height="36" viewBox="0 0 48 56" aria-hidden="true"><rect x="12" y="3" width="24" height="9" rx="4.5" fill="#2EC4C0"/><path d="M14 16h20c5 3 8 8 8 14v12c0 6-5 11-11 11H17C11 53 6 48 6 42V30c0-6 3-11 8-14z" fill="#FFFFFF" stroke="#F56B9C" stroke-width="3.5" stroke-linejoin="round"/><path d="M8 36q6-4 12 0t12 0t9 0v6c0 5-4 9-9 9H17c-5 0-9-4-9-9z" fill="#FFE680"/></svg>`;

function page({ title, desc, path, pre, body, ld }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}/${path}">
<meta name="theme-color" content="#FFD6E8">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E🧁%3C/text%3E%3C/svg%3E">
<link rel="preload" href="${pre}assets/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${pre}assets/treat.css">
<meta property="og:type" content="website">
<meta property="og:site_name" content="the treatlife">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/${path}">
<meta property="og:locale" content="en_CA">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n` : ''}</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<header class="top">
<nav class="nav" aria-label="Main">
<a class="brand" href="${pre}index.html"><span class="brand-mark" aria-hidden="true">🧁</span><span class="fr">the treatlife</span></a>
<div class="nav-links">
<a href="${pre}index.html#recipes">recipes</a>
<a href="${pre}about.html">about</a>
<a class="nav-cta" href="https://www.instagram.com/thetreatlife/" rel="noopener" target="_blank">@thetreatlife</a>
</div>
</nav>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
<div class="wrap foot-in">
<p><span class="fr">the treatlife</span> · recipes I love, minus the life story.</p>
<p class="jj">${logo}<span>a <a href="https://jamjarprojects.netlify.app/">jamjar project</a> by Keddy Pavlik</span></p>
<p class="small"><a href="${pre}privacy.html">privacy</a> · <a href="https://www.instagram.com/thetreatlife/" rel="noopener" target="_blank">instagram</a></p>
</div>
</footer>
</body>
</html>
`;
}

const adSlot = name => `<div class="ad-slot" data-ad="${name}" hidden></div>`;

function card(r, pre) {
  return `<article class="rcard c-${r.colour}">
<a class="rcard-link" href="${pre}recipes/${r.slug}.html">
${r.image ? `<img class="rcard-img" src="${pre}assets/img/${r.image}.webp" alt="" width="400" height="400" loading="lazy">` : `<span class="rcard-emoji" aria-hidden="true">${r.emoji}</span>`}
<h3 class="h3">${esc(r.title)}</h3>
</a>
<p class="rcard-blurb">${esc(r.blurb)}</p>
<p class="tags">${r.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</p>
</article>`;
}


const GALLERY = [
  ['sourdough', 'A crusty sourdough loaf with a spiral score, cooling on a rack'],
  ['strawberry-cream-pie', 'A graham crust cream pie ringed with sliced strawberries'],
  ['sticky-pecan-buns', 'A pile of sticky pecan cinnamon buns'],
  ['peach-blueberry-clafoutis', 'Peach and blueberry clafoutis dusted with icing sugar in a cast iron pan'],
  ['orange-layer-cake', 'A naked layer cake stacked with dried orange slices'],
  ['tomato-galette', 'A rustic tomato galette topped with fresh basil'],
  ['chocolate-bundt', 'A bundt cake dripping with chocolate glaze on a pink plate'],
  ['pineapple-birthday-cake', 'A pink first birthday cake with sprinkles and a gold pineapple topper'],
];
// ---------- home ----------
const sections = CATS.map(([id, name]) => {
  const list = recipes.filter(r => r.category === id);
  if (!list.length) return '';
  return `<section class="cat" id="${id}" aria-labelledby="${id}-h">
<h2 class="h2" id="${id}-h">${name}</h2>
<div class="grid">
${list.map(r => card(r, '')).join('\n')}
</div>
</section>`;
}).join('\n');

const home = page({
  title: 'the treatlife · recipes I love, minus the life story',
  desc: 'Family-favourite cookies, cakes, breads, and easy dinners from @thetreatlife. Jump straight to the recipe, every time.',
  path: '',
  pre: '',
  body: `<section class="hero band-blush">
<div class="wrap stack">
<p class="chip">by keddy · @thetreatlife</p>
<h1 class="h1">recipes I love, minus the life story.</h1>
<p class="it lede">Family classics, Instagram favourites, and treats worth the dishes. Every recipe starts at the recipe.</p>
<nav class="cat-nav" aria-label="Recipe categories">
${CATS.filter(([id]) => recipes.some(r => r.category === id)).map(([id, name]) => `<a class="pill" href="#${id}">${name}</a>`).join('\n')}
</nav>
</div>
</section>
<div class="wrap" id="recipes">
${adSlot('home-top')}
${sections}
<section class="gallery" aria-labelledby="gal-h">
<h2 class="h2" id="gal-h">fresh out of my oven</h2>
<p class="it lede">Recipes for these are on the way. Follow <a href="https://www.instagram.com/thetreatlife/" rel="noopener" target="_blank">@thetreatlife</a> to see them first.</p>
<div class="gal-grid">
${GALLERY.map(([f, alt]) => `<img src="assets/img/${f}.webp" alt="${esc(alt)}" width="400" height="400" loading="lazy">`).join('\n')}
</div>
</section>
${adSlot('home-bottom')}
</div>`,
  ld: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'the treatlife', url: SITE + '/' },
});
mkdirSync(join(out, 'recipes'), { recursive: true });
writeFileSync(join(out, 'index.html'), home);

// ---------- recipe pages ----------
for (const r of recipes) {
  const cat = CATS.find(([id]) => id === r.category);
  const related = recipes.filter(x => x.category === r.category && x.slug !== r.slug).slice(0, 3);
  const ld = {
    '@context': 'https://schema.org', '@type': 'Recipe', name: r.title, description: r.blurb,
    author: { '@type': 'Person', name: 'Keddy Pavlik' }, recipeYield: r.yield, recipeCategory: cat[1],
    recipeIngredient: r.ingredients,
    recipeInstructions: r.method.map(t => ({ '@type': 'HowToStep', text: t })),
    keywords: r.tags.join(', '),
  };
  const body = `<article class="wrap recipe">
<header class="r-head c-${r.colour}${r.image ? ' has-img' : ''}">
${r.image ? `<img class="r-img" src="../assets/img/${r.image}.webp" alt="${esc(r.alt || r.title)}" width="800" height="800">` : ''}
<div class="r-head-text">
<p class="chip"><a href="../index.html#${cat[0]}">${cat[1]}</a></p>
<h1 class="h1-sm">${esc(r.title)}</h1>
<p class="it lede">${esc(r.blurb)}</p>
<p class="r-meta"><span><b>Makes</b> ${esc(r.yield)}</span><span><b>Prep</b> ${esc(r.prep)}</span><span><b>Cook</b> ${esc(r.cook)}</span><span><b>Heat</b> ${esc(r.temp)}</span></p>
<p class="row noprint"><button class="btn" type="button" onclick="window.print()">print it</button></p>
</div>
</header>
${adSlot('recipe-top')}
<div class="r-body">
<section class="ing" aria-labelledby="ing-h">
<h2 class="h3" id="ing-h">ingredients</h2>
<ul>
${r.ingredients.map(i => `<li>${esc(i)}</li>`).join('\n')}
</ul>
</section>
<section class="method" aria-labelledby="m-h">
<h2 class="h3" id="m-h">method</h2>
<ol>
${r.method.map(s => `<li>${esc(s)}</li>`).join('\n')}
</ol>
${r.note ? `<aside class="note"><p class="note-h fr">keds' note</p><p>${esc(r.note)}</p></aside>` : ''}
<p class="credit">${esc(r.credit)}</p>
</section>
</div>
${adSlot('recipe-bottom')}
${related.length ? `<section class="related noprint" aria-labelledby="rel-h">
<h2 class="h3" id="rel-h">more ${cat[1]}</h2>
<div class="grid">
${related.map(x => card(x, '../')).join('\n')}
</div>
</section>` : ''}
<p class="ig noprint">Made it? Tag <a href="https://www.instagram.com/thetreatlife/" rel="noopener" target="_blank">@thetreatlife</a> on Instagram.</p>
</article>`;
  writeFileSync(join(out, 'recipes', r.slug + '.html'), page({
    title: `${r.title} · the treatlife`, desc: r.blurb, path: `recipes/${r.slug}.html`, pre: '../', body, ld,
  }));
}

// ---------- about ----------
writeFileSync(join(out, 'about.html'), page({
  title: 'about · the treatlife',
  desc: 'the treatlife is Keddy Pavlik’s recipe box: family classics and Instagram favourites from Kelowna, BC.',
  path: 'about.html', pre: '',
  body: `<section class="hero band-butter">
<div class="wrap stack">
<p class="chip">about</p>
<h1 class="h1-sm">hi, I'm keds.</h1>
<p class="it lede">I bake to relax, cook for a crowd, and photograph everything before anyone gets a bite.</p>
</div>
</section>
<div class="wrap prose">
<p>the treatlife started as my Instagram, then became a food column in Kelowna Now. Now it's a home for the recipes I actually make: my grandma's cake, my dad's fishing-trip cookies, and the stuff my kids ask for on repeat.</p>
<p>Ground rules: the recipe comes first, ingredients come in real-life measurements, and every recipe here is one I'd make again tomorrow.</p>
<p>I live in Kelowna, BC, with my husband and two kids. the treatlife is a <a href="https://jamjarprojects.netlify.app/">jamjar project</a>: things I make for real life, with joy.</p>
<p><a class="btn" href="https://www.instagram.com/thetreatlife/" rel="noopener" target="_blank">follow @thetreatlife</a></p>
</div>`,
}));

// ---------- privacy ----------
writeFileSync(join(out, 'privacy.html'), page({
  title: 'privacy · the treatlife',
  desc: 'Privacy policy for the treatlife.',
  path: 'privacy.html', pre: '',
  body: `<div class="wrap prose" style="padding-top:56px">
<h1 class="h1-sm">privacy</h1>
<p><b>Short version:</b> this site doesn't track you.</p>
<ul>
<li>No cookies, analytics, ad pixels, or trackers.</li>
<li>No forms, so I collect no personal information here.</li>
<li>Netlify hosts the site and keeps standard server logs (like IP addresses) to run and protect it.</li>
<li>Links to Instagram take you to Instagram, which has its own policy.</li>
</ul>
<p>If I ever add ads, I'll update this page first and say exactly what they do.</p>
<p>Last updated: December 2026.</p>
</div>`,
}));

console.log(`Built ${recipes.length} recipes into ${out}`);
