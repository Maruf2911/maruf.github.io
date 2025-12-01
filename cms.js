// ================================
//   CMS SYSTEM - LOAD JSON DATA
// ================================

let CMS = null;

// Load CMS JSON
async function loadCMS() {
    try {
        const res = await fetch("site-data.json");
        CMS = await res.json();
        return CMS;
    } catch (err) {
        console.error("CMS Load Error:", err);
    }
}

// ================================
//  INDEX PAGE CONTENT LOADER
// ================================
async function initIndexPage() {
    await loadCMS();
    if (!CMS) return;

    // Set Title + Meta
    document.title = CMS.site_info.title;

    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", CMS.site_info.meta_description);

    // Homepage Hero
    const hero_title = document.getElementById("hero_title");
    const hero_desc = document.getElementById("hero_desc");

    if (hero_title) hero_title.textContent = CMS.homepage.hero_title;
    if (hero_desc) hero_desc.textContent = CMS.homepage.hero_description;

    // Product Grid
    const grid = document.getElementById("product-grid");
    if (grid) {
        grid.innerHTML = "";

        CMS.products.forEach(p => {
            const card = document.createElement("div");
            const bg = gradient(p.badge_color);
            card.className = "bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all";

            card.innerHTML = `
                <div class="relative bg-gradient-to-br ${bg} p-4 h-48">
                    ${p.is_sale ? `<div class="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">Sale!</div>` : ""}
                    <div class="flex flex-col h-full justify-center items-center text-center text-white">
                        <h3 class="font-bold text-lg">${p.title}</h3>
                        <a href="product.html?id=${p.id}" class="bg-red-500 mt-3 px-3 py-1 text-xs rounded">ORDER NOW</a>
                    </div>
                </div>

                <div class="p-4">
                    <p class="text-xs text-gray-500">${p.category}</p>
                    <a href="product.html?id=${p.id}" class="font-semibold block hover:text-blue-600">${p.title}</a>
                    <p class="text-gray-600 text-sm">$${p.min_price} - $${p.max_price}</p>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    // Categories for menu
    loadCategories();
}

// ================================
//  PRODUCT PAGE LOADER
// ================================
async function initProductPage() {
    await loadCMS();
    if (!CMS) return;

    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get("id"));
    const product = CMS.products.find(p => p.id === id) || CMS.products[0];

    // Set SEO
    document.title = product.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", product.short_description);

    // Fill Product Details
    setText("display-title", product.title.replace("Buy ", ""));
    setText("detail-title", product.title);
    setText("detail-category", product.category);
    setText("crumb-category", product.category);
    setText("crumb-title", product.title);

    setText("detail-desc", product.short_description);
    setText("long-desc", product.long_description);

    setText("detail-price", `$${product.min_price} - $${product.max_price}`);

    // Background Gradient
    const bg = document.getElementById("product-bg");
    bg.classList.add(...gradient(product.badge_color).split(" "));

    // Features
    const f1 = document.getElementById("detail-features");
    const f2 = document.getElementById("bottom-features");
    f1.innerHTML = "";
    f2.innerHTML = "";

    product.features.forEach(f => {
        const line = `<li class="flex items-start gap-2 text-gray-600">
            <i data-lucide="check" class="w-4 h-4 text-green-500"></i> ${f}
        </li>`;
        f1.innerHTML += line;
        f2.innerHTML += line;
    });

    // Related Products
    const related = CMS.products
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 4);

    const grid = document.getElementById("related-grid");
    if (related.length === 0) {
        document.querySelector(".mt-12").style.display = "none";
    } else {
        related.forEach(p => {
            const bgc = gradient(p.badge_color);
            const card = document.createElement("div");
            card.className = "bg-white rounded-xl shadow-sm border hover:shadow-md";

            card.innerHTML = `
                <div class="bg-gradient-to-br ${bgc} p-4 h-40 text-center text-white">
                    <h3 class="font-bold text-lg">${p.title}</h3>
                    <a href="product.html?id=${p.id}" class="bg-white/20 px-3 py-1 rounded text-xs mt-2">ORDER NOW</a>
                </div>
                <div class="p-4">
                    <p class="text-xs text-gray-500">${p.category}</p>
                    <a href="product.html?id=${p.id}" class="font-bold block hover:text-blue-600">${p.title}</a>
                    <p class="text-gray-600 text-xs">$${p.min_price} - $${p.max_price}</p>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    lucide.createIcons();
}

// ================================
//  LOAD CATEGORY MENU
// ================================
function loadCategories() {
    const nav = document.getElementById("desktop-nav");
    if (!nav) return;

    CMS.products.forEach(p => {
        // Already handled inside your website
    });
}

// ================================
//  HELPERS
// ================================

function gradient(color) {
    const map = {
        blue: "from-blue-500 to-blue-600",
        red: "from-red-500 to-red-600",
        pink: "from-pink-500 to-pink-600",
        green: "from-green-500 to-green-600",
        purple: "from-purple-500 to-purple-600",
        orange: "from-orange-500 to-orange-600",
        cyan: "from-cyan-500 to-cyan-600",
        indigo: "from-indigo-500 to-indigo-600",
        gray: "from-gray-600 to-gray-700"
    };
    return map[color] || map.blue;
}

function setText(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
}


// ================================
// AUTO INITIALIZE
// ================================
document.addEventListener("DOMContentLoaded", () => {
    if (document.body.classList.contains("product-page")) {
        initProductPage();
    } else {
        initIndexPage();
    }
});
