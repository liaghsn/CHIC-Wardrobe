-- =========================================================
-- CHIC WARDROBE DATABASE
-- MySQL 8.0+ / XAMPP MariaDB (InnoDB, utf8mb4)
-- Import this file in phpMyAdmin > Import.
--
-- IMPORTANT:
-- 1) Never store plain-text passwords. Use PHP password_hash()
--    and password_verify(); save the result in users.password_hash.
-- 2) Store image files on the server; save only their relative
--    file paths in image_path / cover_image_path.
-- 3) For payments, use a trusted payment gateway hosted checkout
--    (e.g. Midtrans/Xendit). NEVER store card number, CVV, PIN,
--    OTP, or internet-banking credentials in this database.
-- =========================================================

CREATE DATABASE IF NOT EXISTS chic_wardrobe
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE chic_wardrobe;

-- ---------------------------------------------------------
-- 1. USERS: one account can buy, sell, or do both.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  username VARCHAR(50) NOT NULL,
  email VARCHAR(191) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  account_type ENUM('buyer','seller','both') NOT NULL DEFAULT 'both',
  phone VARCHAR(25) DEFAULT NULL,
  status ENUM('active','suspended') NOT NULL DEFAULT 'active',
  email_verified_at DATETIME DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- 2. USER ADDRESSES: delivery addresses for buyers.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_addresses (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  label VARCHAR(40) DEFAULT 'Home',
  recipient_name VARCHAR(120) NOT NULL,
  phone VARCHAR(25) NOT NULL,
  address_line TEXT NOT NULL,
  district VARCHAR(100) DEFAULT NULL,
  city VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL,
  postal_code VARCHAR(12) NOT NULL,
  country VARCHAR(80) NOT NULL DEFAULT 'Indonesia',
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_addresses_user (user_id),
  CONSTRAINT fk_addresses_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- 3. WARDROBE ITEMS: clothes uploaded to a user's closet.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS wardrobe_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  item_name VARCHAR(150) NOT NULL,
  category ENUM(
    'top','bottom','outerwear','dress','shoes',
    'bag','accessory','other'
  ) NOT NULL DEFAULT 'other',
  description TEXT DEFAULT NULL,
  image_path VARCHAR(500) NOT NULL,
  image_mime VARCHAR(100) DEFAULT NULL,
  item_status ENUM('active','archived') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_wardrobe_user (user_id),
  KEY idx_wardrobe_category (category),
  CONSTRAINT fk_wardrobe_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- 4. OUTFITS: saved Mix & Match looks.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS outfits (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  outfit_name VARCHAR(150) NOT NULL,
  description TEXT DEFAULT NULL,
  cover_image_path VARCHAR(500) DEFAULT NULL,
  visibility ENUM('private','public') NOT NULL DEFAULT 'private',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_outfits_user (user_id),
  CONSTRAINT fk_outfits_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Each row is one piece used in a saved outfit.
CREATE TABLE IF NOT EXISTS outfit_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  outfit_id BIGINT UNSIGNED NOT NULL,
  wardrobe_item_id BIGINT UNSIGNED NOT NULL,
  outfit_slot ENUM(
    'top','bottom','outerwear','dress','shoes',
    'bag','accessory','other'
  ) NOT NULL DEFAULT 'other',
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_outfit_item_slot (outfit_id, outfit_slot, sort_order),
  KEY idx_outfit_items_wardrobe (wardrobe_item_id),
  CONSTRAINT fk_outfit_items_outfit
    FOREIGN KEY (outfit_id) REFERENCES outfits(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_outfit_items_wardrobe
    FOREIGN KEY (wardrobe_item_id) REFERENCES wardrobe_items(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- 5. LISTINGS: items or saved outfits offered in Preloved Store.
-- listing_type supports new and preloved products.
-- wardrobe_item_id / outfit_id connect listings to the closet.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS listings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  seller_id BIGINT UNSIGNED NOT NULL,
  wardrobe_item_id BIGINT UNSIGNED DEFAULT NULL,
  outfit_id BIGINT UNSIGNED DEFAULT NULL,
  listing_kind ENUM('item','outfit') NOT NULL DEFAULT 'item',
  listing_type ENUM('new','preloved') NOT NULL DEFAULT 'preloved',
  title VARCHAR(180) NOT NULL,
  description TEXT DEFAULT NULL,
  category ENUM(
    'tops','bottoms','outerwear','dresses','bags',
    'shoes','accessories','outfits','other'
  ) NOT NULL DEFAULT 'other',
  item_condition ENUM(
    'new_with_tags','new_without_tags','like_new',
    'very_good','good','fair'
  ) NOT NULL DEFAULT 'very_good',
  price DECIMAL(12,2) NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 1,
  listing_status ENUM(
    'draft','active','reserved','sold','hidden','removed'
  ) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_listings_seller (seller_id),
  KEY idx_listings_status_category (listing_status, category),
  KEY idx_listings_price (price),
  KEY idx_listings_wardrobe (wardrobe_item_id),
  KEY idx_listings_outfit (outfit_id),
  CONSTRAINT fk_listings_seller
    FOREIGN KEY (seller_id) REFERENCES users(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_listings_wardrobe
    FOREIGN KEY (wardrobe_item_id) REFERENCES wardrobe_items(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_listings_outfit
    FOREIGN KEY (outfit_id) REFERENCES outfits(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Optional extra photos for each store listing.
CREATE TABLE IF NOT EXISTS listing_images (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  listing_id BIGINT UNSIGNED NOT NULL,
  image_path VARCHAR(500) NOT NULL,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_listing_images_listing (listing_id),
  CONSTRAINT fk_listing_images_listing
    FOREIGN KEY (listing_id) REFERENCES listings(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- 6. CART: a buyer's shopping cart.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS carts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_carts_user (user_id),
  CONSTRAINT fk_carts_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cart_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  cart_id BIGINT UNSIGNED NOT NULL,
  listing_id BIGINT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cart_listing (cart_id, listing_id),
  KEY idx_cart_items_listing (listing_id),
  CONSTRAINT fk_cart_items_cart
    FOREIGN KEY (cart_id) REFERENCES carts(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_cart_items_listing
    FOREIGN KEY (listing_id) REFERENCES listings(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- 7. FAVORITES: saved store listings.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS listing_favorites (
  user_id BIGINT UNSIGNED NOT NULL,
  listing_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, listing_id),
  KEY idx_favorites_listing (listing_id),
  CONSTRAINT fk_favorites_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_favorites_listing
    FOREIGN KEY (listing_id) REFERENCES listings(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- 8. ORDERS: checkout and shipping-address snapshot.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_code VARCHAR(40) NOT NULL,
  buyer_id BIGINT UNSIGNED NOT NULL,
  recipient_name VARCHAR(120) NOT NULL,
  recipient_phone VARCHAR(25) NOT NULL,
  shipping_address TEXT NOT NULL,
  shipping_city VARCHAR(100) NOT NULL,
  shipping_province VARCHAR(100) NOT NULL,
  shipping_postal_code VARCHAR(12) NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  shipping_fee DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  order_status ENUM(
    'pending_payment','paid','processing','shipped',
    'completed','cancelled','refunded'
  ) NOT NULL DEFAULT 'pending_payment',
  buyer_note TEXT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_orders_code (order_code),
  KEY idx_orders_buyer (buyer_id),
  KEY idx_orders_status (order_status),
  CONSTRAINT fk_orders_buyer
    FOREIGN KEY (buyer_id) REFERENCES users(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Snapshot product details and seller at purchase time.
CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  listing_id BIGINT UNSIGNED DEFAULT NULL,
  seller_id BIGINT UNSIGNED NOT NULL,
  item_title_snapshot VARCHAR(180) NOT NULL,
  item_category_snapshot VARCHAR(60) DEFAULT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  unit_price DECIMAL(12,2) NOT NULL,
  line_total DECIMAL(12,2) NOT NULL,
  fulfillment_status ENUM(
    'pending','accepted','rejected','packed','shipped',
    'completed','cancelled'
  ) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_order_items_order (order_id),
  KEY idx_order_items_listing (listing_id),
  KEY idx_order_items_seller (seller_id),
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_order_items_listing
    FOREIGN KEY (listing_id) REFERENCES listings(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_order_items_seller
    FOREIGN KEY (seller_id) REFERENCES users(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- 9. PAYMENTS: store gateway references/status, never card data.
-- One order can have multiple payment attempts.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  provider VARCHAR(50) NOT NULL DEFAULT 'manual',
  payment_method VARCHAR(60) DEFAULT NULL,
  gateway_reference VARCHAR(150) DEFAULT NULL,
  gateway_transaction_id VARCHAR(150) DEFAULT NULL,
  checkout_url TEXT DEFAULT NULL,
  amount DECIMAL(12,2) NOT NULL,
  payment_status ENUM(
    'pending','paid','failed','expired','refunded'
  ) NOT NULL DEFAULT 'pending',
  paid_at DATETIME DEFAULT NULL,
  expires_at DATETIME DEFAULT NULL,
  provider_summary TEXT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_payment_gateway_reference (gateway_reference),
  UNIQUE KEY uq_payment_gateway_transaction (gateway_transaction_id),
  KEY idx_payments_order (order_id),
  KEY idx_payments_status (payment_status),
  CONSTRAINT fk_payments_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Keep a minimal audit trail for verified payment-gateway callbacks.
-- Store only a safe summary; do not save card details, CVV, PIN or OTP.
CREATE TABLE IF NOT EXISTS payment_events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  payment_id BIGINT UNSIGNED NOT NULL,
  provider_event_id VARCHAR(160) DEFAULT NULL,
  event_type VARCHAR(100) NOT NULL,
  signature_valid TINYINT(1) NOT NULL DEFAULT 0,
  event_summary TEXT DEFAULT NULL,
  processed_at DATETIME DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_payment_event_provider (provider_event_id),
  KEY idx_payment_events_payment (payment_id),
  CONSTRAINT fk_payment_events_payment
    FOREIGN KEY (payment_id) REFERENCES payments(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- 10. ORDER STATUS HISTORY: simple order activity log.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_status_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  changed_by BIGINT UNSIGNED DEFAULT NULL,
  old_status VARCHAR(40) DEFAULT NULL,
  new_status VARCHAR(40) NOT NULL,
  note VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_order_history_order (order_id),
  CONSTRAINT fk_order_history_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_order_history_user
    FOREIGN KEY (changed_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================
-- TABLES CREATED. Connect the HTML pages to these tables
-- through PHP (PDO/prepared statements) before using real data.
-- =========================================================
