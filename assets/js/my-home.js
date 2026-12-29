const SESSION_KEY = 'chicWardrobeLoggedIn';
const username = localStorage.getItem(SESSION_KEY);

if (!username) {
  location.replace('login.html?next=my-home.html');
} else {
  const readList = key => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch { return []; }
  };
  const users = (() => {
    try { return JSON.parse(localStorage.getItem('chicWardrobeUsers') || '[]'); }
    catch { return []; }
  })();
  const currentUser = users.find(user => user.username === username) || {};
  const listings = readList('cw_store_listings').filter(item => item.seller === username);
  const wardrobe = readList('cw_wardrobe');
  const looks = readList('cw_saved_outfits');

  const name = currentUser.name || username;
  document.querySelector('#welcomeName').textContent = name.toUpperCase() + '!';
  document.querySelector('#profileName').textContent = name;
  document.querySelector('#profileHandle').textContent = '@' + username + (currentUser.email ? ' · ' + currentUser.email : '');
  document.querySelector('#listingCount').textContent = listings.length;
  document.querySelector('#wardrobeCount').textContent = wardrobe.length;
  document.querySelector('#savedCount').textContent = looks.length;

  const listingContainer = document.querySelector('#myListings');
  if (!listings.length) {
    const empty = document.createElement('p');
    empty.className = 'myhome-empty panel';
    empty.textContent = 'You have not listed anything yet. Ready to give a piece a new home? ♡';
    listingContainer.append(empty);
  } else {
    listings.forEach(item => {
      const card = document.createElement('article');
      card.className = 'product-card';
      const image = document.createElement('img');
      image.className = 'product-photo';
      image.src = item.image || (item.images && item.images[0]) || '';
      image.alt = item.name || 'My listing';
      const tag = document.createElement('span');
      tag.className = 'product-tag';
      tag.textContent = item.kind === 'outfit' ? 'FULL OUTFIT SET' : (item.listingType === 'new' ? 'NEW' : 'PRELOVED');
      const title = document.createElement('h3');
      title.textContent = item.name || 'Untitled listing';
      const price = document.createElement('p');
      price.className = 'price';
      price.textContent = new Intl.NumberFormat('id-ID', {style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(item.price) || 0);
      const meta = document.createElement('p');
      meta.className = 'product-meta';
      meta.textContent = (item.category || 'Other') + ' · ' + (item.condition || 'Condition not set');
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'tiny-danger';
      remove.textContent = 'REMOVE LISTING';
      remove.addEventListener('click', () => {
        if (!confirm('Remove this listing from your demo Store?')) return;
        const all = readList('cw_store_listings').filter(row => row.id !== item.id);
        localStorage.setItem('cw_store_listings', JSON.stringify(all));
        location.reload();
      });
      card.append(image, tag, title, price, meta, remove);
      listingContainer.append(card);
    });
  }

  const savedContainer = document.querySelector('#mySavedLooks');
  if (!looks.length) {
    const empty = document.createElement('p');
    empty.className = 'myhome-empty panel';
    empty.textContent = 'No saved looks yet. Create your first outfit in Mix & Match! ♡';
    savedContainer.append(empty);
  } else {
    looks.forEach(look => {
      const card = document.createElement('article');
      card.className = 'saved-look myhome-look';
      const title = document.createElement('b');
      title.textContent = '♡ ' + (look.name || 'My outfit');
      const thumbs = document.createElement('div');
      thumbs.className = 'saved-thumbs';
      (look.pieces || []).forEach(piece => {
        if (!piece.image) return;
        const img = document.createElement('img');
        img.src = piece.image;
        img.alt = piece.name || 'Outfit piece';
        thumbs.append(img);
      });
      const link = document.createElement('a');
      link.className = 'button secondary';
      link.href = 'mix-match.html';
      link.textContent = 'OPEN MIX & MATCH';
      card.append(title, thumbs, link);
      savedContainer.append(card);
    });
  }
}
