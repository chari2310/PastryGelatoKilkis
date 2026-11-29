(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const products = Array.isArray(window.GELATO_PRODUCTS) ? window.GELATO_PRODUCTS : [];
  const basket = new Map();
  let activeProduct = null;
  let activeVariant = null;
  let currentCategory = null;
  let currentLanguage = localStorage.getItem('gelato-language') === 'en' ? 'en' : 'el';
  let toastTimer;
  let bundleChoices = [];
  const tr = (el, en) => currentLanguage === 'el' ? el : en;

  const copy = {
    el: {
      pricePending: 'Η τιμή θα ανακοινωθεί', unavailable: 'Διαθέσιμο σύντομα', remove: 'Αφαίρεση', added: 'Προστέθηκε στο καλάθι',
      gallery: [
        ['Μια κουταλιά χαράς', 'Ατομικά και οικογενειακά γλυκά, για τις μικρές και τις μεγάλες στιγμές της ημέρας.', 'Η βιτρίνα με ατομικά και οικογενειακά γλυκά'],
        ['Γλυκά που μοιράζονται', 'Μια ποικιλία από τυλιχτά κεράσματα για να διαλέξεις τις αγαπημένες σου γεύσεις.', 'Ποικιλία από τυλιχτά κεράσματα']
      ]
    },
    en: {
      pricePending: 'Price coming soon', unavailable: 'Available soon', remove: 'Remove', added: 'Added to cart',
      gallery: [
        ['A spoonful of joy', 'Individual and family desserts for the small and big moments of the day.', 'Display with individual and family desserts'],
        ['Sweets made to share', 'A variety of wrapped treats so you can choose your favourite flavours.', 'A variety of wrapped treats']
      ]
    }
  };

  const trayVariants = [
    { id: '1kg', label: 'Μικρό ταψί · 1 kg', labelEn: 'Small tray · 1 kg', price: 10 },
    {
      id: '2-5kg',
      label: 'Μεγάλο ταψί · 2,5 kg',
      labelEn: 'Large tray · 2.5 kg',
      price: 20
    }
  ];

  const syrupVariants = [
    { id: '0-5kg', label: '0,5 kg', labelEn: '0.5 kg', price: 6.5 },
    { id: '1kg', label: '1 kg', labelEn: '1 kg', price: 13 }
  ];

  const cakeNames = {
    'cake-flavour-6': { el: 'Τούρτα Black Forest', en: 'Black Forest cake' },
    'cake-flavour-7': { el: 'Τούρτα Αμυγδάλου', en: 'Almond cake' }
  };

  const syrupNames = [
    { el: 'Κουρκουμπίνια', en: 'Kourkoubinia' },
    { el: 'Μπακλαβαδάκια', en: 'Mini baklava' },
    { el: 'Ροξάκια', en: 'Roxakia' },
    { el: 'Τουλουμπάκια', en: 'Mini tulumba' },
    { el: 'Γαλακτομπούρεκα', en: 'Galaktoboureko' },
    { el: 'Σαραγλάκια', en: 'Saraglakia' },
    { el: 'Κρεμάκια', en: 'Cream pastries' },
    { el: 'Κανταϊφάκια', en: 'Mini kataifi' }
  ];

  products.forEach(product => {
    if (cakeNames[product.id]) {
      product.name = cakeNames[product.id].el;
      product.nameEn = cakeNames[product.id].en;
      product.imageAlt = cakeNames[product.id].el;
      product.imageAltEn = cakeNames[product.id].en;
    }
    if (product.category === 'cakes') {
      product.price = 14;
      product.purchasable = true;
      product.description = product.name + ' σε οικογενειακό μέγεθος.';
      product.descriptionEn = (product.nameEn || product.name) + ' in family size.';
    }
    if (product.id.startsWith('syrup-dessert-')) {
      const number = product.id.split('-').pop();
      const syrupName = syrupNames[Number(number) - 1];
      product.name = syrupName.el;
      product.nameEn = syrupName.en;
      product.imageAlt = syrupName.el;
      product.imageAltEn = syrupName.en;
      product.description = 'Διατίθεται σε συσκευασία 0,5 kg και 1 kg.';
      product.descriptionEn = 'Available in 0.5 kg and 1 kg packs.';
      product.category = 'syrup';
      product.hidePrice = false;
      product.purchasable = true;
      product.variants = syrupVariants;
    }
  });

  products.push(
    {
      id: 'byzantine-small',
      name: 'Βυζαντινό · μικρό ταψί',
      nameEn: 'Byzantine dessert · small tray',
      description: 'Βυζαντινό σε μικρό ταψί.',
      descriptionEn: 'Byzantine dessert in a small tray.',
      image: 'assets/byzantine.webp',
      imageAlt: 'Βυζαντινό σε μικρό ταψί',
      imageAltEn: 'Byzantine dessert in a small tray',
      price: 14,
      category: 'cakes'
    },
    {
      id: 'byzantine-large',
      name: 'Βυζαντινό · μεγάλο ταψί',
      nameEn: 'Byzantine dessert · large tray',
      description: 'Βυζαντινό σε μεγάλο ταψί 2,5 kg. Για 12 κομμάτια: περίπου 2,08 € το κομμάτι.',
      descriptionEn: 'Byzantine dessert in a large 2.5 kg tray. Serves 12: approximately €2.08 per piece.',
      image: 'assets/byzantine.webp',
      imageAlt: 'Βυζαντινό σε μεγάλο ταψί',
      imageAltEn: 'Byzantine dessert in a large tray',
      price: 25,
      unit: '2,5 kg',
      category: 'trays'
    },
    {
      id: 'cake-new-3',
      name: 'Τούρτα Σοκολάτα',
      nameEn: 'Chocolate cake',
      description: 'Τούρτα σοκολάτα σε οικογενειακό μέγεθος.',
      descriptionEn: 'Chocolate cake in family size.',
      image: 'assets/cake-new-3.webp',
      imageAlt: 'Τούρτα Σοκολάτα',
      imageAltEn: 'Chocolate cake',
      price: 14,
      category: 'cakes'
    },
    {
      id: 'cake-new-4',
      name: 'Τούρτα Σοκολάτα Ferrero',
      nameEn: 'Ferrero chocolate cake',
      description: 'Τούρτα σοκολάτα Ferrero σε οικογενειακό μέγεθος.',
      descriptionEn: 'Ferrero chocolate cake in family size.',
      image: 'assets/cake-new-4.webp',
      imageAlt: 'Τούρτα Σοκολάτα Ferrero',
      imageAltEn: 'Ferrero chocolate cake',
      price: 14,
      category: 'cakes'
    },
    ...[
      { id: 'family-1', name: 'Cheesecake Αμαρένα', nameEn: 'Amarena cheesecake', image: 'assets/family-1.webp' },
      { id: 'family-2', name: 'Εκμέκ κανταΐφι', nameEn: 'Ekmek kataifi', image: 'assets/family-2.webp' },
      { id: 'family-3', name: 'Προφιτερόλ', nameEn: 'Profiterole', image: 'assets/family-3.webp' },
      { id: 'family-millefeuille', name: 'Μιλφέιγ', nameEn: 'Mille-feuille', image: 'assets/family-millefeuille.webp' }
    ].map(dessert => ({
      id: dessert.id,
      name: dessert.name,
      nameEn: dessert.nameEn,
      description: dessert.name + ' σε οικογενειακό μέγεθος.',
      descriptionEn: dessert.nameEn + ' in family size.',
      image: dessert.image,
      imageAlt: 'Οικογενειακό ' + dessert.name,
      imageAltEn: 'Family-size ' + dessert.nameEn,
      price: 14,
      category: 'family'
    })),
    ...[
      { name: 'Παστάκι', nameEn: 'Pastaki' },
      { name: 'Γκοφρέ', nameEn: 'Gofre' },
      { name: 'Noisetta', nameEn: 'Noisetta' },
      { name: 'Πουράκι', nameEn: 'Pouraki' },
      { name: 'Mon Amour', nameEn: 'Mon Amour' },
      { name: 'Ferrero', nameEn: 'Ferrero' },
      { name: 'Φράουλα', nameEn: 'Strawberry' },
      { name: 'Amarena', nameEn: 'Amarena' },
      { name: 'Τιραμισού', nameEn: 'Tiramisu' },
      { name: 'Καριόκα', nameEn: 'Karioka' },
      { name: 'Amore', nameEn: 'Amore' },
      { name: 'Πορτοκάλι', nameEn: 'Orange' },
      { name: 'Νουγκά', nameEn: 'Nougat' },
      { name: 'Πυραμίδα', nameEn: 'Pyramid' }
    ].map((treat, index) => {
      const number = index + 1;
      return {
        id: 'treat-' + number,
        name: treat.name,
        nameEn: treat.nameEn,
        description: treat.name + ', διαθέσιμο με το κιλό.',
        descriptionEn: treat.nameEn + ', available by the kilogram.',
        image: 'assets/treat-' + number + '.webp',
        imageAlt: 'Κέρασμα ' + treat.name,
        imageAltEn: treat.nameEn + ' pastry treat',
        price: 18,
        unit: 'kg',
        category: 'treats'
      };
    }),
    ...[
      { id: 'tray-bueno', name: 'Ταψί Bueno', nameEn: 'Bueno tray', image: 'assets/tray-bueno.webp' },
      { id: 'tray-chocolate', name: 'Ταψί Σοκολάτα', nameEn: 'Chocolate tray', image: 'assets/tray-chocolate.webp' },
      { id: 'tray-walnut', name: 'Ταψί Καρυδόπιτα', nameEn: 'Walnut cake tray', image: 'assets/tray-walnut.webp' },
      { id: 'tray-orange', name: 'Ταψί Πορτοκαλόπιτα', nameEn: 'Orange cake tray', image: 'assets/tray-orange.webp' },
      { id: 'tray-revani', name: 'Ταψί Ρεβανί', nameEn: 'Revani tray', image: 'assets/tray-revani.webp' }
    ].map(tray => ({
      ...tray,
      description: tray.name + ' σε δύο διαθέσιμα μεγέθη.',
      descriptionEn: tray.nameEn + ' in two available sizes.',
      imageAlt: tray.name,
      imageAltEn: tray.nameEn,
      category: 'trays',
      purchasable: true,
      variants: trayVariants
    }))
  );

  products.push({id:'lotus-cup',name:'Lotus Biscoff',nameEn:'Lotus Biscoff',image:'assets/lotus-new.jpeg',imageAlt:'Lotus Biscoff',price:2.5,category:'individual',description:'Lotus Biscoff σε ατομικό κυπελάκι.',descriptionEn:'Individual Lotus Biscoff cup.'});
  [['loukoumadakia','Λουκουμαδάκια','Mini doughnuts'],['kornedakia','Κορνεδάκια','Mini cream horns']].forEach(([id,name,nameEn])=>products.push({id,name,nameEn,image:'assets/'+id+'.jpeg',imageAlt:name,category:'syrup',variants:syrupVariants,purchasable:true,description:'0,5 kg: 6,50 € · 1 kg: 13 €',descriptionEn:'0.5 kg: €6.50 · 1 kg: €13'}));
  const kataifi=products.find(p=>p.id==='syrup-dessert-8'); if(kataifi) kataifi.image='assets/kataifi-new.jpeg';
  products.forEach(p=>{if(p.category==='treats'){p.description+=' Περίπου 25–26 τεμάχια / kg. Επιλογή έως 5 kg.';} if(p.category==='trays' && p.variants){p.description+=' Μεγάλο ταψί: ενδεικτικά 12 μερίδες, περίπου 1,67 € / μερίδα. Πωλείται μόνο ολόκληρο.';}});
  const categoryOrder = { offers: 0, individual: 1, cakes: 2, family: 3, trays: 4, treats: 5, syrup: 6 };
  products.sort((first, second) => {
    const firstRank = categoryOrder[first.category || 'individual'] ?? 99;
    const secondRank = categoryOrder[second.category || 'individual'] ?? 99;
    return firstRank - secondRank;
  });

  const categoryInfoCopy = {
    treats: {
      el: '<strong>Κεράσματα · 18 € / kg</strong><span>Από 0,5 έως 5 kg · 1 kg αντιστοιχεί περίπου σε 25–26 τεμάχια.</span>',
      en: '<strong>Treats · €18 / kg</strong><span>Choose 0.5–5 kg · Approximately 25–26 pieces per kg.</span>'
    },
    syrup: {
      el: '<strong>Σιροπιαστά</strong><span>0,5 kg · 6,50 € &nbsp;&nbsp; 1 kg · 13 €</span>',
      en: '<strong>Syrup desserts</strong><span>0.5 kg · €6.50 &nbsp;&nbsp; 1 kg · €13</span>'
    }
  };

  function applyLanguage(language) {
    currentLanguage = language;
    document.documentElement.lang = language;
    localStorage.setItem('gelato-language', language);
    document.querySelectorAll('[data-el]').forEach(element => {
      const value = element.dataset[language];
      if (value !== undefined) element.textContent = value;
    });
    document.querySelectorAll('[data-el-html]').forEach(element => {
      const value = element.dataset[language + 'Html'];
      if (value !== undefined) element.innerHTML = value;
    });
    $('languageSelect').value = language;
    document.title = language === 'el' ? 'GELATO PASTRY — Μια γλυκιά στάση στο Κιλκίς' : 'GELATO PASTRY — A sweet stop in Kilkis';
    renderProducts();
    renderBasket();
  }

  const dialogs = [...document.querySelectorAll('dialog')];
  function openDialog(id) {
    $(id).showModal();
    document.body.classList.add('modal-open');
    if (id === 'navigation') $('menuOpen').setAttribute('aria-expanded', 'true');
  }
  function closeDialog(id) { if ($(id).open) $(id).close(); }
  dialogs.forEach(dialog => {
    dialog.addEventListener('close', () => {
      if (!dialogs.some(item => item.open)) document.body.classList.remove('modal-open');
      if (dialog.id === 'navigation') $('menuOpen').setAttribute('aria-expanded', 'false');
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  });
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => closeDialog(button.dataset.close)));
  $('menuOpen').addEventListener('click', () => openDialog('navigation'));
  $('cartOpen').addEventListener('click', () => openDialog('cart'));
  $('menuCart').addEventListener('click', () => { closeDialog('navigation'); openDialog('cart'); });
  document.querySelectorAll('#navigation nav a').forEach(link => link.addEventListener('click', () => closeDialog('navigation')));
  $('browseProducts').addEventListener('click', () => { closeDialog('cart'); location.hash = 'products'; });
  $('discoverProducts').addEventListener('click', () => {
    if (currentCategory === null) return;
    currentCategory = null;
    updateCategoryTabs();
    renderProducts();
  });
  $('languageSelect').addEventListener('change', event => applyLanguage(event.target.value));
  $('year').textContent = new Date().getFullYear();

  function updateCategoryTabs() {
    document.querySelectorAll('.category-tab').forEach(item => {
      const active = item.dataset.category === currentCategory;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
  }
  document.querySelectorAll('.category-tab').forEach(button => button.addEventListener('click', () => {
    currentCategory = currentCategory === button.dataset.category ? null : button.dataset.category;
    updateCategoryTabs();
    renderProducts();
  }));

  document.querySelectorAll('[data-gallery]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.gallery);
    const gallery = copy[currentLanguage].gallery[index];
    $('galleryImage').src = index === 0 ? 'assets/IMG_1235.jpeg' : 'assets/IMG_1236.jpeg';
    $('galleryImage').alt = gallery[2];
    $('galleryTitle').textContent = gallery[0];
    $('galleryDescription').textContent = gallery[1];
    openDialog('gallery');
  }));

  function localized(product, field) {
    if (currentLanguage === 'en' && product[field + 'En']) return product[field + 'En'];
    return product[field] || '';
  }
  function priceLabel(product, variant) {
    if (product.hidePrice === true) return '';
    if (variant) return formatEuro(variant.price);
    if (Array.isArray(product.variants) && product.variants.length) {
      const prices = product.variants.map(item => item.price);
      const minimum = Math.min(...prices);
      const maximum = Math.max(...prices);
      return minimum === maximum ? formatEuro(minimum) : formatEuro(minimum) + ' – ' + formatEuro(maximum);
    }
    if (typeof product.price !== 'number' || !Number.isFinite(product.price)) return copy[currentLanguage].pricePending;
    return formatEuro(product.price) + (product.unit ? ' / ' + product.unit : '');
  }
  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function renderProducts() {
    $('catalog').replaceChildren();
    const info = currentCategory && categoryInfoCopy[currentCategory];
    $('categoryInfo').hidden = !info;
    $('categoryInfo').innerHTML = info ? info[currentLanguage] : '';
    const visibleProducts = currentCategory
      ? products.filter(product => (product.category || 'individual') === currentCategory)
      : products;
    visibleProducts.forEach(product => {
      const card = node('article', null, 'product-card');
      const details = node('button', null, 'product-details');
      details.type = 'button';
      details.setAttribute('aria-haspopup', 'dialog');
      const image = node('img');
      image.src = product.image;
      image.alt = localized(product, 'imageAlt') || localized(product, 'name');
      image.loading = 'lazy';
      image.decoding = 'async';
      const dims = product.id === 'offer-1-plus-1' ? [1145,1374] : product.id === 'offer-trays-cups' ? [1122,1402]
        : /(?:kornedakia|loukoumadakia|kataifi-new)\.jpeg$/.test(product.image) ? [4,3]
        : !product.category || ['individual','treats'].includes(product.category) ? [3,4] : [1,1];
      [image.width,image.height]=dims;
      image.style.aspectRatio='auto '+dims.join(' / ');
      details.append(image, node('h3', localized(product, 'name')), node('p', priceLabel(product)));
      const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
      const add = node('button', hasVariants ? (currentLanguage === 'el' ? 'Επιλογή μεγέθους' : 'Choose size') : (currentLanguage === 'el' ? 'Προσθήκη στο καλάθι' : 'Add to cart'), 'button yellow product-add');
      add.type = 'button';
      const configured = ['offers', 'treats', 'cakes'].includes(product.category);
      if (configured) add.textContent = product.category === 'offers' ? tr('Επίλεξε συνδυασμό', 'Choose combination') : tr('Επιλογές προϊόντος', 'Choose options');
      const canOrder = product.category === 'offers' || (product.purchasable !== false && (typeof product.price === 'number' || hasVariants));
      if (canOrder) add.addEventListener('click', () => hasVariants || configured ? openProduct(product, image.alt) : addToBasket(product));
      else {
        add.textContent = copy[currentLanguage].unavailable;
        add.disabled = true;
      }
      card.append(details, add);
      details.addEventListener('click', () => openProduct(product, image.alt));
      $('catalog').append(card);
    });
  }
  function openProduct(product, imageAlt) {
    activeProduct = product;
    activeVariant = null;
    bundleChoices = [];
    $('productTitle').textContent = localized(product, 'name');
    $('productImage').src = product.image;
    $('productImage').alt = imageAlt;
    $('productDescription').textContent = localized(product, 'description');
    $('productOptions').replaceChildren();
    const variants = Array.isArray(product.variants) ? product.variants : [];
    $('productOptions').hidden = variants.length === 0;
    variants.forEach((variant, index) => {
      const option = node('button', null, 'product-option');
      option.type = 'button';
      const label = currentLanguage === 'en' ? variant.labelEn : variant.label;
      option.append(node('strong', label), node('span', formatEuro(variant.price)));
      const note = currentLanguage === 'en' ? variant.noteEn : variant.note;
      if (note) option.append(node('small', note));
      option.addEventListener('click', () => {
        activeVariant = variant;
        document.querySelectorAll('.product-option').forEach(item => item.classList.toggle('active', item === option));
        $('productPrice').textContent = priceLabel(product, variant);
        $('addProduct').disabled = false;
      });
      $('productOptions').append(option);
      if (variants.length === 1 && index === 0) option.click();
    });
    const canOrder = product.purchasable !== false && (typeof product.price === 'number' || variants.length > 0);
    $('productPrice').textContent = priceLabel(product);
    $('addProduct').disabled = !canOrder || (variants.length > 1 && !activeVariant);
    $('addProduct').textContent = canOrder ? (currentLanguage === 'el' ? 'Προσθήκη στο καλάθι' : 'Add to cart') : copy[currentLanguage].unavailable;
    if (product.category === 'offers') {
      $('productOptions').hidden = false;
      $('productOptions').replaceChildren(node('h3', tr('Επίλεξε συνδυασμό', 'Choose your combination')));
      const cakeOffer = product.id === 'offer-1-plus-1';
      const slots = cakeOffer ? ['cakes', 'cakes'] : ['trays', 'trays', 'individual', 'individual'];
      $('productDescription').textContent = cakeOffer ? tr('Δύο τούρτες ή οικογενειακά, σε όποιον συνδυασμό θέλεις, με 22 €. Μπορείς να επιλέξεις και δύο φορές την ίδια γεύση.', 'Any two cakes or family desserts for €22. Repeating a flavour is welcome.') : tr('Δύο μικρά ταψιά του 1 kg και δύο ατομικά κυπελλάκια, με 20 €.', 'Two small 1 kg trays and two individual dessert cups for €20.');
      slots.forEach((category, index) => {
        const label = node('label', tr('Επιλογή ', 'Choice ') + (index + 1) + (category === 'trays' ? ' · 1 kg' : ''));
        const select = node('select');
        select.append(new Option(tr('Διάλεξε γεύση', 'Choose a flavour'), ''));
        const pool = products.filter(p => category === 'cakes' ? ['cakes','family'].includes(p.category) : category === 'trays' ? p.category === 'trays' || p.id === 'byzantine-small' : (p.category || 'individual') === category);
        pool.forEach(p => select.append(new Option(localized(p, 'name'), p.id)));
        select.addEventListener('change', () => { bundleChoices[index] = pool.find(p => p.id === select.value); $('addProduct').disabled = !slots.every((_, i) => bundleChoices[i]); });
        label.append(select); $('productOptions').append(label);
      });
      $('addProduct').textContent = tr('Προσθήκη συνδυασμού', 'Add combination');
      $('addProduct').disabled = true;
    }
    if (product.category === 'treats') {
      $('productOptions').hidden = false;
      const label = node('label', tr('Πόσα κιλά θέλεις;', 'Choose the weight'));
      const range = node('input'); range.type = 'range'; range.min = '0.5'; range.max = '5'; range.step = '0.5'; range.value = '0.5';
      const output = node('output');
      const updateWeight = () => {
        const kg = Number(range.value);
        activeVariant = {id: 'weight-' + kg, label: kg.toLocaleString('el-GR') + ' kg', labelEn: kg + ' kg', price: kg * 18};
        output.textContent = activeVariant.label + ' · ' + formatEuro(activeVariant.price);
        $('productPrice').textContent = formatEuro(activeVariant.price);
      };
      range.addEventListener('input', updateWeight); label.append(range, output);
      $('productOptions').append(label, node('p', tr('1 kg περιέχει περίπου 25–26 κεράσματα. Ο αριθμός διαφέρει ανάλογα με το μέγεθος.', '1 kg contains approximately 25–26 treats; the count varies by size.')));
      updateWeight(); $('addProduct').disabled = false;
    }
    if ((product.category === 'cakes' && !product.id.startsWith('byzantine-')) || product.id === 'offer-1-plus-1') {
      $('productOptions').hidden = false;
      const section=node('fieldset',null,'candle-picker');
      section.append(node('legend',tr('Κεράκια γενεθλίων','Birthday candles')),node('p',tr('1 € το κεράκι.','€1 per candle.'),'candle-rate'));
      const rows=[], more=node('button',tr('Πρόσθεσε δεύτερο νούμερο','Add a second number'),'candle-more');
      const total=node('p',null,'candle-total'); total.setAttribute('role','status');
      for(let i=0;i<2;i++){
        const row=node('div',null,'candle-row');
        const which=node('label',i===0?tr('Ποιο νούμερο;','Which number?'):tr('Δεύτερο νούμερο','Second number'));
        const howMany=node('label',tr('Πόσα τεμάχια;','How many?'));
        const symbol=node('select'), qty=node('select');
        symbol.append(new Option(i===0?tr('Χωρίς κεράκι','No candle'):tr('Χωρίς δεύτερο','No second candle'),''));
        for(const s of '0123456789?')symbol.append(new Option(s,s));
        qty.append(new Option('—','0'));
        for(let n=1;n<=20;n++)qty.append(new Option(String(n),String(n)));
        qty.options[0].disabled=true;
        qty.setAttribute('aria-label',i===0?tr('Τεμάχια για το πρώτο νούμερο','Quantity for the first number'):tr('Τεμάχια για το δεύτερο νούμερο','Quantity for the second number'));
        symbol.addEventListener('change',()=>{
          if(!symbol.value && i===0){rows[1].symbol.value='';rows[1].row.hidden=true;}
          refresh();
        });
        qty.addEventListener('change',refresh);
        which.append(symbol);howMany.append(qty);row.append(which,howMany);row.hidden=i===1;
        rows.push({row,symbol,qty});section.append(row);
      }
      more.type='button';
      more.addEventListener('click',()=>{rows[1].row.hidden=false;refresh();rows[1].symbol.focus();});
      function refresh(){
        let amount=0;
        for(const {row,symbol,qty} of rows){
          qty.disabled=row.hidden || symbol.value==='';
          if(qty.disabled){qty.value='0';delete qty.dataset.candle;}
          else {if(!Number(qty.value))qty.value='1';qty.dataset.candle=symbol.value;amount+=Number(qty.value);}
        }
        more.hidden=rows[0].symbol.value==='' || !rows[1].row.hidden;
        total.hidden=!amount;
        total.textContent=tr('Σύνολο για κεράκια: ','Candle total: ')+formatEuro(amount);
        $('productPrice').textContent=amount?tr('Σύνολο με κεράκια: ','Total with candles: ')+formatEuro(product.price+amount):priceLabel(product);
      }
      section.append(more,total);refresh();$('productOptions').append(section);
    }
    openDialog('productDialog');
  }
  function formatEuro(value) {
    return new Intl.NumberFormat(currentLanguage === 'el' ? 'el-GR' : 'en-IE', { style: 'currency', currency: 'EUR' }).format(value);
  }
  function renderBasket() {
    $('cartItems').replaceChildren();
    let count = 0;
    let subtotal = 0;
    let eligible = 0;
    basket.forEach((line, id) => {
      const product = line.product;
      let quantity = line.quantity;
      count += quantity;
      if (typeof product.price === 'number') subtotal += product.price * quantity;
      if (['cakes','family'].includes(product.category) && product.price === 14) eligible += quantity;
      const row = node('div', null, 'cart-line');
      row.append(node('h3', localized(product, 'name')), node('p', priceLabel(product)));
      const controls = node('div', null, 'quantity-control');
      const minus = node('button', '−');
      const plus = node('button', '+');
      const remove = node('button', copy[currentLanguage].remove, 'remove');
      const value = node('span', String(quantity));
      minus.addEventListener('click', () => { quantity > 1 ? basket.set(id, { product, quantity: quantity - 1 }) : basket.delete(id); renderBasket(); });
      plus.addEventListener('click', () => { basket.set(id, { product, quantity: Math.min(99, quantity + 1) }); renderBasket(); });
      remove.addEventListener('click', () => { basket.delete(id); renderBasket(); });
      controls.append(minus, value, plus, remove);
      row.append(controls);
      $('cartItems').append(row);
    });
    $('cartCount').textContent = String(count);
    $('cartEmpty').hidden = count > 0;
    $('cartSummary').hidden = count === 0;
    $('subtotal').textContent = formatEuro(subtotal);
    const discount = Math.floor(eligible / 2) * 6;
    $('offerDiscount').hidden = discount === 0;
    $('discountValue').textContent = '−' + formatEuro(discount);
    $('total').textContent = formatEuro(subtotal - discount + 2.2);
    $('orderDetails').hidden = count === 0;
    const itemsTotal = subtotal - discount;
    const remaining = Math.max(0, 10 - itemsTotal);
    $('orderMinimum').textContent = remaining > 0 ? tr('Πρόσθεσε ακόμη ', 'Add ') + formatEuro(remaining) + tr(' για την ελάχιστη παραγγελία των 10 €.', ' more to reach the €10 minimum order.') : tr('Έφτασες την ελάχιστη παραγγελία.', 'Minimum order reached.');
    $('orderMinimum').classList.toggle('complete', remaining === 0);
    // Order transmission is not connected yet; do not enable a dead checkout.
    $('checkoutButton').disabled = true;
  }
  function addToBasket(product, variant, units=1, defer=false) {
    const lineProduct = variant ? {
      ...product,
      id: product.id + '--' + variant.id,
      name: product.name + ' · ' + variant.label,
      nameEn: (product.nameEn || product.name) + ' · ' + variant.labelEn,
      price: variant.price,
      unit: null,
      variants: null
    } : product;
    const existing = basket.get(lineProduct.id);
    basket.set(lineProduct.id, { product: lineProduct, quantity: Math.min(99, (existing ? existing.quantity : 0) + units) });
    if(defer)return;
    renderBasket();
    closeDialog('productDialog');
    $('toast').textContent = copy[currentLanguage].added;
    $('toast').classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 2200);
  }
  $('addProduct').addEventListener('click', () => {
    if (!activeProduct) return;
    const candles = [...$('productOptions').querySelectorAll('[data-candle]')];
    if (candles.some(input => !input.checkValidity())) { candles.find(input => !input.checkValidity()).reportValidity(); return; }
    const putCandles=()=>candles.forEach(input=>{
      const s=input.dataset.candle;
      addToBasket({id:'candle-'+s,name:'Κεράκι '+s,nameEn:'Candle '+s,price:1,category:'candles'},null,Number(input.value),true);
    });
    if (activeProduct.category === 'offers') {
      const expected = activeProduct.id === 'offer-1-plus-1' ? 2 : 4;
      if (bundleChoices.filter(Boolean).length !== expected) return;
      putCandles();
      const names = bundleChoices.map((p,i) => p.name + (activeProduct.id === 'offer-trays-cups' && i < 2 ? ' · 1 kg' : '')).join(' + ');
      const namesEn = bundleChoices.map((p,i) => (p.nameEn || p.name) + (activeProduct.id === 'offer-trays-cups' && i < 2 ? ' · 1 kg' : '')).join(' + ');
      addToBasket({...activeProduct, id: activeProduct.id + '--' + bundleChoices.map(p=>p.id).join('--'), name: activeProduct.name + ' · ' + names, nameEn: activeProduct.nameEn + ' · ' + namesEn, purchasable:true});
    } else {putCandles();addToBasket(activeProduct, activeVariant);}
  });

  $('orderDetails').addEventListener('submit', event => {
    event.preventDefault();
    let sum = 0, eligible = 0;
    basket.forEach(({product, quantity}) => { sum += product.price * quantity; if (['cakes','family'].includes(product.category) && product.price === 14) eligible += quantity; });
    sum -= Math.floor(eligible / 2) * 6;
    const change = event.currentTarget.elements.change;
    change.setCustomValidity('');
    if (change.value !== 'exact' && Number(change.value) < sum + 2.2) {
      change.setCustomValidity(tr('Το ποσό πρέπει να καλύπτει το σύνολο της παραγγελίας.', 'The cash amount must cover the order total.')); change.reportValidity(); return;
    }
    $('orderFeedback').textContent = sum < 10 ? tr('Η ελάχιστη αξία προϊόντων είναι 10 €.', 'Minimum items total is €10.') : tr('Τα στοιχεία ελέγχθηκαν. Δεν στάλθηκε παραγγελία — η σύνδεση με το κατάστημα δεν έχει ενεργοποιηθεί ακόμη.', 'Details checked. No order was sent — the store connection is not active yet.');
  });
  $('orderDetails').elements.change.addEventListener('change', event => event.target.setCustomValidity(''));
  applyLanguage(currentLanguage);
})();
