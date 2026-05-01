-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Define Order Status Enum
CREATE TYPE order_status AS ENUM ('pending', 'cooking', 'ready', 'served', 'paid');

-- Tables table
CREATE TABLE tables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_number INTEGER UNIQUE NOT NULL,
    qr_code TEXT,
    status TEXT DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'reserved'))
);

-- Menu Categories table
CREATE TABLE menu_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    icon TEXT, -- Lucide icon name
    sort_order INTEGER DEFAULT 0
);

-- Menu Items table
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES menu_categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url TEXT,
    is_available BOOLEAN DEFAULT true
);

-- Orders table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_id UUID REFERENCES tables(id) ON DELETE SET NULL,
    status order_status DEFAULT 'pending',
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order Items table
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID REFERENCES menu_items(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price DECIMAL(10, 2) NOT NULL, -- Price at the time of order
    special_instructions TEXT
);

-- Enable Realtime for orders
ALTER PUBLICATION supabase_realtime ADD TABLE orders;

-- DUMMY DATA SEEDING

-- 4 Tables
INSERT INTO tables (table_number) VALUES (1), (2), (3), (4);

-- 4 Categories
INSERT INTO menu_categories (name, icon, sort_order) VALUES 
('Hors d''oeuvres', 'Utensils', 1),
('Entrées', 'Soup', 2),
('Signatures', 'Star', 3),
('Desserts', 'IceCream', 4);

-- 12 Menu Items
DO $$
DECLARE
    cat_hors UUID;
    cat_entree UUID;
    cat_sig UUID;
    cat_dessert UUID;
BEGIN
    SELECT id INTO cat_hors FROM menu_categories WHERE name = 'Hors d''oeuvres';
    SELECT id INTO cat_entree FROM menu_categories WHERE name = 'Entrées';
    SELECT id INTO cat_sig FROM menu_categories WHERE name = 'Signatures';
    SELECT id INTO cat_dessert FROM menu_categories WHERE name = 'Desserts';

    -- Hors d'oeuvres
    INSERT INTO menu_items (category_id, name, description, price, image_url) VALUES
    (cat_hors, 'Truffle Arancini', 'Crispy risotto spheres with black truffle and fontina heart.', 24.00, 'https://images.unsplash.com/photo-1635158174107-590d44c6827a?auto=format&fit=crop&q=80&w=400'),
    (cat_hors, 'Oysters Rockefeller', 'Fresh Pacific oysters, spinach, Pernod, and herb breadcrumbs.', 32.00, 'https://images.unsplash.com/photo-1599481238505-b8b0537a3f77?auto=format&fit=crop&q=80&w=400'),
    (cat_hors, 'Beef Carpaccio', 'Wagyu beef, caper berries, truffle oil, and aged parmesan.', 28.00, 'https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?auto=format&fit=crop&q=80&w=400');

    -- Entrées
    INSERT INTO menu_items (category_id, name, description, price, image_url) VALUES
    (cat_entree, 'Wild Mushroom Consommé', 'Clear broth of forest mushrooms, thyme, and gold leaf.', 18.00, 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=400'),
    (cat_entree, 'Lobster Bisque', 'Cognac-infused velvet broth with butter-poached claw.', 26.00, 'https://images.unsplash.com/photo-1545093149-618ce3bcf49d?auto=format&fit=crop&q=80&w=400'),
    (cat_entree, 'Burrata & Heirloom', 'Creamy burrata, balsamic pearls, and sun-drenched tomatoes.', 22.00, 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&q=80&w=400');

    -- Signatures
    INSERT INTO menu_items (category_id, name, description, price, image_url) VALUES
    (cat_sig, 'Chilex Gold Fillet', '8oz Wagyu fillet, 24k gold leaf, truffle mash, and red wine reduction.', 120.00, 'https://images.unsplash.com/photo-1546241072-48010ad28c2c?auto=format&fit=crop&q=80&w=400'),
    (cat_sig, 'Seared Scallops', 'U10 scallops, pea purée, crispy pancetta, and lemon foam.', 65.00, 'https://images.unsplash.com/photo-1532639193859-bbfffa978dc2?auto=format&fit=crop&q=80&w=400'),
    (cat_sig, 'Roasted Duck Breast', 'Spiced honey glaze, parsnip purée, and cherry gastrique.', 78.00, 'https://images.unsplash.com/photo-1516100882582-76c978828919?auto=format&fit=crop&q=80&w=400');

    -- Desserts
    INSERT INTO menu_items (category_id, name, description, price, image_url) VALUES
    (cat_dessert, 'Saffron Panna Cotta', 'Infused with Persian saffron, honey tuile, and pistachios.', 18.00, 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&q=80&w=400'),
    (cat_dessert, 'Dark Chocolate Soufflé', '70% Valrhona chocolate, Grand Marnier, and vanilla bean cream.', 22.00, 'https://images.unsplash.com/photo-1579954115545-a95591f28bee?auto=format&fit=crop&q=80&w=400'),
    (cat_dessert, 'Deconstructed Tiramisu', 'Espresso-soaked sponge, mascarpone foam, and cocoa dust.', 20.00, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=400');
END $$;
