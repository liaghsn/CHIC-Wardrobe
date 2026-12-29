const uploadInput = document.querySelector('#itemUpload');
const categoryInput = document.querySelector('#category');
const closetGrid = document.querySelector('#closetGrid');
const savedOutfits = document.querySelector('#savedOutfits');
const outfitNameInput = document.querySelector('#outfitName');

const readList = key => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

let wardrobeItems = readList('cw_wardrobe');
let savedLooks = readList('cw_saved_outfits').map((look, index) => ({ ...look, id: look.id ?? 'saved-' + index }));
let currentOutfit = {};

function persistWardrobe() {
  try {
    localStorage.setItem('cw_wardrobe', JSON.stringify(wardrobeItems));
    return true;
  } catch {
    alert('Storage browser penuh. Coba upload foto yang ukurannya lebih kecil.');
    return false;
  }
}

function persistLooks() {
  try {
    localStorage.setItem('cw_saved_outfits', JSON.stringify(savedLooks));
    return true;
  } catch {
    alert('Storage browser penuh. Coba hapus beberapa foto atau outfit lama.');
    return false;
  }
}

function makeButton(label, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className || 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

function showItemActions(item) {
  const overlay = document.createElement('div');
  overlay.className = 'cw-modal-backdrop';
  overlay.setAttribute('role', 'presentation');

  const dialog = document.createElement('section');
  dialog.className = 'cw-modal';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', 'Item options');

  const bar = document.createElement('div');
  bar.className = 'titlebar';
  const barTitle = document.createElement('b');
  barTitle.textContent = '✿ WHAT WOULD YOU LIKE TO DO?';
  const closeModal = () => {
    overlay.remove();
    document.removeEventListener('keydown', closeOnEscape);
  };
  const closeOnEscape = event => {
    if (event.key === 'Escape') closeModal();
  };
  const close = makeButton('×', 'modal-close', closeModal);
  bar.append(barTitle, close);

  const content = document.createElement('div');
  content.className = 'cw-modal-content';
  const image = document.createElement('img');
  image.src = item.image;
  image.alt = item.name;
  const title = document.createElement('h2');
  title.textContent = item.name;
  const category = document.createElement('p');
  category.textContent = item.category + ' · Your wardrobe';
  const actions = document.createElement('div');
  actions.className = 'modal-actions';
  actions.append(
    makeButton('ADD TO LOOK ♡', 'button', () => {
      currentOutfit[item.category] = item;
      renderOutfit();
      overlay.remove();
    }),
    makeButton('SELL THIS ITEM', 'button secondary', () => {
      try {
        localStorage.setItem('cw_pending_listing', JSON.stringify({ kind: 'item', item }));
        window.location.href = 'preloved.html?sell=item';
      } catch {
        alert('Foto ini terlalu besar untuk dibuka di Store. Coba upload foto yang lebih kecil.');
      }
    })
  );
  const note = document.createElement('small');
  note.textContent = 'You can add it to an outfit or list this piece in the Store.';
  content.append(image, title, category, actions, note);
  dialog.append(bar, content);
  overlay.append(dialog);
  overlay.addEventListener('click', event => {
    if (event.target === overlay) closeModal();
  });
  document.addEventListener('keydown', closeOnEscape);
  document.body.append(overlay);
}

function renderWardrobe() {
  closetGrid.replaceChildren();
  document.querySelector('#itemCount').textContent = wardrobeItems.length + ' pieces';

  if (!wardrobeItems.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-note';
    empty.textContent = 'Your closet is waiting for its first piece ♡';
    closetGrid.append(empty);
    return;
  }

  wardrobeItems.forEach(item => {
    const card = document.createElement('button');
    card.className = 'closet-item';
    card.type = 'button';
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.name;
    const name = document.createElement('span');
    name.textContent = item.category + ' · ' + item.name;
    const hint = document.createElement('small');
    hint.className = 'item-action-hint';
    hint.textContent = 'CLICK FOR OPTIONS';
    card.append(img, name, hint);
    card.addEventListener('click', () => showItemActions(item));
    closetGrid.append(card);
  });
}

function renderOutfit() {
  document.querySelectorAll('.slot').forEach(slot => {
    const category = slot.dataset.slot;
    const item = currentOutfit[category];
    slot.replaceChildren();
    const title = document.createElement('b');
    title.textContent = category.toUpperCase();
    slot.append(title);

    if (item) {
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.name;
      const name = document.createElement('span');
      name.textContent = item.name;
      slot.append(img, name);
    } else {
      const empty = document.createElement('span');
      empty.textContent = 'Choose a ' + category.toLowerCase() + ' ♡';
      slot.append(empty);
    }
  });
}

function makeOutfitRecord(name, pieces) {
  return {
    id: Date.now(),
    name,
    pieces: pieces.map(item => ({
      id: item.id,
      name: item.name,
      category: item.category,
      image: item.image
    })),
    createdAt: new Date().toISOString()
  };
}

function sendOutfitToStore(outfit) {
  try {
    localStorage.setItem('cw_pending_listing', JSON.stringify({ kind: 'outfit', outfit }));
    window.location.href = 'preloved.html?sell=outfit';
  } catch {
    alert('Outfit ini terlalu besar untuk dibuka di Store. Coba gunakan foto yang lebih kecil.');
  }
}

function renderSaved() {
  savedOutfits.replaceChildren();
  if (!savedLooks.length) {
    savedOutfits.textContent = 'No saved looks yet. Create your first outfit!';
    return;
  }

  savedLooks.forEach(outfit => {
    const row = document.createElement('article');
    row.className = 'saved-look';
    const heading = document.createElement('b');
    heading.textContent = '♡ ' + outfit.name;
    const detail = document.createElement('p');
    detail.textContent = (outfit.pieces || []).map(piece => piece.category + ': ' + piece.name).join(' · ');
    const thumbs = document.createElement('div');
    thumbs.className = 'saved-thumbs';
    (outfit.pieces || []).forEach(piece => {
      if (!piece.image) return;
      const img = document.createElement('img');
      img.src = piece.image;
      img.alt = piece.name;
      img.title = piece.name;
      thumbs.append(img);
    });
    const actions = document.createElement('div');
    actions.className = 'saved-actions';
    actions.append(
      makeButton('OPEN & EDIT', 'button secondary', () => {
        currentOutfit = {};
        (outfit.pieces || []).forEach(piece => {
          currentOutfit[piece.category] = piece;
        });
        outfitNameInput.value = outfit.name;
        renderOutfit();
        document.querySelector('.board').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }),
      makeButton('SELL AS SET', 'button', () => sendOutfitToStore(outfit)),
      makeButton('DELETE', 'button tiny-danger', () => {
        if (!confirm('Delete this saved outfit?')) return;
        savedLooks = savedLooks.filter(saved => saved.id !== outfit.id);
        persistLooks();
        renderSaved();
      })
    );
    row.append(heading, detail, thumbs, actions);
    savedOutfits.append(row);
  });
}

uploadInput.addEventListener('change', () => {
  const file = uploadInput.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    alert('Please choose an image.');
    uploadInput.value = '';
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    alert('For this demo, choose an image under 2 MB.');
    uploadInput.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const item = {
      id: Date.now(),
      name: file.name,
      category: categoryInput.value,
      image: reader.result
    };
    wardrobeItems.push(item);
    if (persistWardrobe()) renderWardrobe();
    uploadInput.value = '';
  };
  reader.readAsDataURL(file);
});

document.querySelector('#clearOutfit').addEventListener('click', () => {
  currentOutfit = {};
  renderOutfit();
});

document.querySelector('#saveOutfit').addEventListener('click', () => {
  const name = outfitNameInput.value.trim();
  const pieces = Object.values(currentOutfit);
  if (!name) return alert('Give your outfit a name first!');
  if (!pieces.length) return alert('Choose at least one item first!');
  savedLooks.unshift(makeOutfitRecord(name, pieces));
  if (persistLooks()) {
    outfitNameInput.value = '';
    renderSaved();
    alert('Your look has been saved ♡ You can open it again anytime.');
  }
});

document.querySelector('#sellOutfit').addEventListener('click', () => {
  const pieces = Object.values(currentOutfit);
  if (!pieces.length) return alert('Choose at least one item before selling your look.');
  const name = outfitNameInput.value.trim() || 'My Chic Outfit';
  sendOutfitToStore(makeOutfitRecord(name, pieces));
});

renderWardrobe();
renderOutfit();
renderSaved();
