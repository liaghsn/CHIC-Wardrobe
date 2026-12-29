const sampleProducts = [
  { id: 'sample-1', name: 'Pink Knit Cardigan', category: 'Tops', price: 85000, condition: 'Very good', seller: 'closetbyana', image: 'https://placehold.co/500x600/f7dce3/570d29?text=Pink+Cardigan', kind: 'item' },
  { id: 'sample-2', name: 'Classic Denim Skirt', category: 'Bottoms', price: 70000, condition: 'Good', seller: 'preloved.mia', image: 'https://placehold.co/500x600/e5d4c8/570d29?text=Denim+Skirt', kind: 'item' },
  { id: 'sample-3', name: 'Floral Mini Dress', category: 'Dresses', price: 110000, condition: 'Very good', seller: 'lilaccloset', image: 'https://placehold.co/500x600/f1d6e2/570d29?text=Floral+Dress', kind: 'item' },
  { id: 'sample-4', name: 'Vintage Shoulder Bag', category: 'Bags', price: 95000, condition: 'Good', seller: 'secondchance.id', image: 'https://placehold.co/500x600/e8d9c8/570d29?text=Vintage+Bag', kind: 'item' },
  { id: 'sample-5', name: 'Mary Jane Shoes', category: 'Shoes', price: 125000, condition: 'Very good', seller: 'closetbyrara', image: 'https://placehold.co/500x600/e7c9d1/570d29?text=Mary+Jane', kind: 'item' },
  { id: 'sample-6', name: 'White Ribbon Blouse', category: 'Tops', price: 65000, condition: 'Like new', seller: 'dearcloset', image: 'https://placehold.co/500x600/f4eee7/570d29?text=Ribbon+Blouse', kind: 'item' }
];

const grid = document.querySelector('#productGrid');
const search = document.querySelector('#searchProduct');
const filter = document.querySelector('#filterCategory');
const sellPanel = document.querySelector('#sellPanel');
const listingForm = document.querySelector('#listingForm');
const listingKind = document.querySelector('#listingKind');
const listingTitle = document.querySelector('#listingTitle');
const listingCategory = document.querySelector('#listingCategory');
const listingPrice = document.querySelector('#listingPrice');
const listingCondition = document.querySelector('#listingCondition');
const listingTypeInput = document.querySelector('#listingType');
const listingDescription = document.querySelector('#listingDescription');
const listingPreview = document.querySelector('#listingPreview');
const listingPhoto = document.querySelector('#listingPhoto');

const readList = key => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const rupiah = amount => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0
}).format(Number(amount) || 0);

function getSellerName() {
  return localStorage.getItem('chicWardrobeLoggedIn') || 'chic_member';
}

function categoryForItem(category) {
  const map = {
    Top: 'Tops', Bottom: 'Bottoms', Outerwear: 'Outerwear',
    Shoes: 'Shoes', Accessories: 'Accessories', Bag: 'Bags', Dress: 'Dresses'
  };
  return map[category] || category || 'Other';
}

function openSellForm(pending) {
  sellPanel.hidden = false;
  sellPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  listingPreview.replaceChildren();
  listingPhoto.value = '';
  listingKind.value = pending?.kind === 'outfit' ? 'outfit' : 'item';
  listingTitle.value = '';
  listingCategory.value = 'Other';
  listingPrice.value = '';
  listingCondition.value = 'Very good';
  listingTypeInput.value = 'preloved';
  listingDescription.value = '';

  if (pending?.kind === 'item' && pending.item) {
    const item = pending.item;
    listingTitle.value = item.name || '';
    listingCategory.value = categoryForItem(item.category);
    addPreviewImage(item.image, item.name);
    document.querySelector('#sellFormHeading').textContent = 'Sell this wardrobe piece ♡';
  } else if (pending?.kind === 'outfit' && pending.outfit) {
    const outfit = pending.outfit;
    listingTitle.value = outfit.name || 'My Chic Outfit';
    listingCategory.value = 'Complete Outfit';
    (outfit.pieces || []).forEach(piece => addPreviewImage(piece.image, piece.name));
    document.querySelector('#sellFormHeading').textContent = 'Sell this complete outfit ♡';
  } else {
    document.querySelector('#sellFormHeading').textContent = 'List a new treasure ♡';
    addPreviewText('Choose an item from Mix & Match first, or fill in your listing details.');
  }
}

function addPreviewImage(src, alt) {
  if (!src) return;
  const image = document.createElement('img');
  image.src = src;
  image.alt = alt || 'Listing photo';
  listingPreview.append(image);
}

function addPreviewText(text) {
  const note = document.createElement('p');
  note.textContent = text;
  listingPreview.append(note);
}

function render() {
  const query = search.value.trim().toLowerCase();
  const category = filter.value;
  const ownListings = readList('cw_store_listings');
  const allProducts = [...ownListings, ...sampleProducts];
  const products = allProducts.filter(product => {
    const matchesText = (product.name || '').toLowerCase().includes(query) ||
      (product.seller || '').toLowerCase().includes(query) ||
      (product.description || '').toLowerCase().includes(query);
    const matchesCategory = category === 'all' || product.category === category;
    return matchesText && matchesCategory;
  });

  grid.replaceChildren();
  if (!products.length) {
    grid.textContent = 'No treasures found. Try another search ♡';
    return;
  }

  products.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';

    const image = document.createElement('img');
    image.className = 'product-photo';
    image.src = product.image || (product.images && product.images[0]) || '';
    image.alt = product.name || 'Fashion listing';

    const tag = document.createElement('span');
    tag.className = 'product-tag';
    tag.textContent = product.kind === 'outfit' ? 'FULL OUTFIT SET' : (product.listingType === 'new' ? 'NEW' : String(product.condition || 'PRELOVED').toUpperCase());

    const title = document.createElement('h3');
    title.textContent = product.name || 'Untitled listing';

    const price = document.createElement('p');
    price.className = 'price';
    price.textContent = rupiah(product.price);

    const meta = document.createElement('p');
    meta.className = 'product-meta';
    meta.textContent = product.category + ' · Seller: @' + (product.seller || 'chic_member');

    const description = document.createElement('p');
    description.className = 'product-description';
    description.textContent = product.description || (product.kind === 'outfit' ? 'A complete look, sold as one set.' : 'A lovely piece looking for a new home.');

    const actions = document.createElement('div');
    actions.className = 'product-actions';
    const like = document.createElement('button');
    like.type = 'button';
    like.className = 'like-button';
    like.textContent = '♡ LIKE';
    like.addEventListener('click', () => {
      like.classList.toggle('liked');
      like.textContent = like.classList.contains('liked') ? '♥ LIKED' : '♡ LIKE';
    });

    const view = document.createElement('button');
    view.type = 'button';
    view.className = 'button secondary';
    view.textContent = 'VIEW ITEM';
    view.addEventListener('click', () => {
      const details = [product.name, rupiah(product.price), product.category, 'Seller: @' + (product.seller || 'chic_member'), product.description || ''];
      alert(details.filter(Boolean).join('\n\n'));
    });

    actions.append(like, view);
    card.append(image);

    if (product.kind === 'outfit' && Array.isArray(product.images) && product.images.length > 1) {
      const thumbs = document.createElement('div');
      thumbs.className = 'store-set-thumbs';
      product.images.forEach((src, index) => {
        const thumb = document.createElement('img');
        thumb.src = src;
        thumb.alt = 'Outfit piece ' + (index + 1);
        thumbs.append(thumb);
      });
      card.append(thumbs);
    }

    card.append(tag, title, price, meta, description, actions);
    grid.append(card);
  });
}

document.querySelector('#openSellForm').addEventListener('click', () => openSellForm(null));
document.querySelector('#cancelListing').addEventListener('click', () => {
  sellPanel.hidden = true;
  listingForm.reset();
});

listingForm.addEventListener('submit', event => {
  event.preventDefault();
  const kind = listingKind.value;
  let pending = null;
  try {
    pending = JSON.parse(localStorage.getItem('cw_pending_listing') || 'null');
  } catch {
    pending = null;
  }

  let images = kind === 'outfit'
    ? (pending?.outfit?.pieces || []).map(piece => piece.image).filter(Boolean)
    : (pending?.item?.image ? [pending.item.image] : []);

  const saveListing = finalImages => {
    if (!finalImages.length) {
      alert('Please add at least one product photo.');
      return;
    }
    const price = Number(listingPrice.value);
    if (!Number.isFinite(price) || price <= 0) {
      alert('Please enter a valid price.');
      listingPrice.focus();
      return;
    }

    const listings = readList('cw_store_listings');
    listings.unshift({
      id: 'listing-' + Date.now(),
      kind,
      name: listingTitle.value.trim(),
      category: listingCategory.value,
      price,
      condition: listingCondition.value,
      listingType: listingTypeInput.value,
      description: listingDescription.value.trim(),
      seller: getSellerName(),
      image: finalImages[0],
      images: finalImages,
      createdAt: new Date().toISOString()
    });

    try {
      localStorage.setItem('cw_store_listings', JSON.stringify(listings));
      localStorage.removeItem('cw_pending_listing');
      sellPanel.hidden = true;
      listingForm.reset();
      const params = new URLSearchParams(window.location.search);
      params.delete('sell');
      const newUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '') + '#storeListings';
      window.history.replaceState({}, '', newUrl);
      render();
      document.querySelector('#storeListings').scrollIntoView({ behavior: 'smooth', block: 'start' });
      alert('Your listing is now in the Store ♡');
    } catch {
      alert('Browser storage is full. Try a smaller photo or remove an old listing.');
    }
  };

  const uploadedFile = listingPhoto.files[0];
  if (uploadedFile) {
    if (!uploadedFile.type.startsWith('image/')) {
      alert('Please choose an image file.');
      return;
    }
    if (uploadedFile.size > 2 * 1024 * 1024) {
      alert('Please use an image under 2 MB for this demo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => saveListing(kind === 'outfit' ? [reader.result, ...images] : [reader.result]);
    reader.readAsDataURL(uploadedFile);
    return;
  }

  saveListing(images);
});

listingPhoto.addEventListener('change', () => {
  const file = listingPhoto.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
    alert('Choose an image under 2 MB.');
    listingPhoto.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => { listingPreview.replaceChildren(); addPreviewImage(reader.result, file.name); };
  reader.readAsDataURL(file);
});

search.addEventListener('input', render);
filter.addEventListener('change', render);

const params = new URLSearchParams(window.location.search);
if (params.get('sell')) {
  let pending = null;
  try {
    pending = JSON.parse(localStorage.getItem('cw_pending_listing') || 'null');
  } catch {
    pending = null;
  }
  openSellForm(pending);
} else {
  const pending = localStorage.getItem('cw_pending_listing');
  if (pending) {
    try { openSellForm(JSON.parse(pending)); } catch { /* ignore invalid demo data */ }
  }
}

render();
