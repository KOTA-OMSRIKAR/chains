-- Comprehensive Seed Data for Trendify E-commerce
-- This populates the MySQL database with realistic test data

USE trendify_ecommerce;

-- Insert Categories
INSERT INTO categories (name, slug, description, parent_id, image_url, is_active) VALUES
('Electronics', 'electronics', 'Electronic devices and gadgets', NULL, '/images/categories/electronics.jpg', TRUE),
('Smartphones', 'smartphones', 'Mobile phones and accessories', 1, '/images/categories/smartphones.jpg', TRUE),
('Laptops', 'laptops', 'Laptops and computer accessories', 1, '/images/categories/laptops.jpg', TRUE),
('Audio', 'audio', 'Headphones, speakers, and audio equipment', 1, '/images/categories/audio.jpg', TRUE),
('Home & Garden', 'home-garden', 'Home improvement and garden supplies', NULL, '/images/categories/home-garden.jpg', TRUE),
('Furniture', 'furniture', 'Home and office furniture', 5, '/images/categories/furniture.jpg', TRUE),
('Kitchen', 'kitchen', 'Kitchen appliances and utensils', 5, '/images/categories/kitchen.jpg', TRUE),
('Fashion', 'fashion', 'Clothing and accessories', NULL, '/images/categories/fashion.jpg', TRUE),
('Men\'s Clothing', 'mens-clothing', 'Men\'s fashion and accessories', 8, '/images/categories/mens-clothing.jpg', TRUE),
('Women\'s Clothing', 'womens-clothing', 'Women\'s fashion and accessories', 8, '/images/categories/womens-clothing.jpg', TRUE),
('Sports & Fitness', 'sports-fitness', 'Sports equipment and fitness gear', NULL, '/images/categories/sports.jpg', TRUE),
('Books', 'books', 'Books and educational materials', NULL, '/images/categories/books.jpg', TRUE);

-- Insert Users (Customers and Sellers)
INSERT INTO users (id, email, name, phone, user_type, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'john.doe@example.com', 'John Doe', '+1234567890', 'customer', NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'jane.smith@example.com', 'Jane Smith', '+1234567891', 'customer', NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'mike.wilson@example.com', 'Mike Wilson', '+1234567892', 'customer', NOW()),
('550e8400-e29b-41d4-a716-446655440004', 'sarah.johnson@example.com', 'Sarah Johnson', '+1234567893', 'customer', NOW()),
('550e8400-e29b-41d4-a716-446655440005', 'seller@demo.com', 'Demo Seller', '+1234567894', 'seller', NOW()),
('550e8400-e29b-41d4-a716-446655440006', 'techstore@example.com', 'Tech Store Owner', '+1234567895', 'seller', NOW()),
('550e8400-e29b-41d4-a716-446655440007', 'fashionhub@example.com', 'Fashion Hub Owner', '+1234567896', 'seller', NOW()),
('550e8400-e29b-41d4-a716-446655440008', 'homegoods@example.com', 'Home Goods Seller', '+1234567897', 'seller', NOW()),
('550e8400-e29b-41d4-a716-446655440009', 'admin@trendify.com', 'Admin User', '+1234567898', 'admin', NOW());

-- Insert Sellers
INSERT INTO sellers (id, user_id, shop_name, shop_description, shop_logo, business_email, business_phone, business_address, tax_id, commission_rate, is_verified, is_active) VALUES
('seller-001', '550e8400-e29b-41d4-a716-446655440005', 'Demo Electronics Store', 'Your trusted electronics retailer with quality products', '/images/shops/demo-electronics.jpg', 'business@demo.com', '+1234567894', '123 Main St, Tech City, TC 12345', 'TAX123456', 8.50, TRUE, TRUE),
('seller-002', '550e8400-e29b-41d4-a716-446655440006', 'TechWorld Pro', 'Professional grade technology solutions', '/images/shops/techworld.jpg', 'contact@techworld.com', '+1234567895', '456 Tech Ave, Silicon Valley, CA 94000', 'TAX789012', 10.00, TRUE, TRUE),
('seller-003', '550e8400-e29b-41d4-a716-446655440007', 'Fashion Forward', 'Latest trends in fashion and lifestyle', '/images/shops/fashion-forward.jpg', 'hello@fashionforward.com', '+1234567896', '789 Fashion Blvd, New York, NY 10001', 'TAX345678', 12.00, TRUE, TRUE),
('seller-004', '550e8400-e29b-41d4-a716-446655440008', 'Home Comfort Store', 'Everything for your home and comfort', '/images/shops/home-comfort.jpg', 'info@homecomfort.com', '+1234567897', '321 Home St, Comfort City, CC 54321', 'TAX901234', 9.00, TRUE, TRUE);

-- Insert Products (Comprehensive set for comparison and testing)
INSERT INTO products (id, seller_id, category_id, name, slug, description, short_description, price, compare_price, cost_price, sku, barcode, stock_quantity, min_stock_level, weight, dimensions, images, specifications, tags, meta_title, meta_description, is_featured, is_active) VALUES
-- Electronics - Smartphones
('prod-001', 'seller-001', 2, 'iPhone 15 Pro Max', 'iphone-15-pro-max', 'The most advanced iPhone with titanium design, A17 Pro chip, and professional camera system', 'Latest iPhone with titanium design and A17 Pro chip', 1199.00, 1299.00, 950.00, 'IPH15PM-256-TIT', '123456789012', 50, 5, 0.22, '6.29 x 3.02 x 0.32 inches', '["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/iphone-15-pro-hands-RdqqypdODhRA2PcUmLDxORpMOl1OmO.png", "/images/products/iphone-15-pro-2.jpg", "/images/products/iphone-15-pro-3.jpg"]', '{"display": "6.7-inch Super Retina XDR", "chip": "A17 Pro", "storage": "256GB", "camera": "48MP Main + 12MP Ultra Wide + 12MP Telephoto", "battery": "Up to 29 hours video playback", "os": "iOS 17"}', '["smartphone", "apple", "iphone", "premium", "5g"]', 'iPhone 15 Pro Max - Premium Smartphone', 'Get the latest iPhone 15 Pro Max with advanced features and titanium design', TRUE, TRUE),

('prod-002', 'seller-002', 2, 'Samsung Galaxy S24 Ultra', 'samsung-galaxy-s24-ultra', 'Premium Android smartphone with S Pen, advanced AI features, and exceptional camera system', 'Premium Samsung flagship with S Pen and AI features', 1299.00, 1399.00, 1050.00, 'SAM-S24U-512-BLK', '123456789013', 35, 5, 0.23, '6.40 x 3.11 x 0.34 inches', '["/images/products/samsung-s24-ultra-1.jpg", "/images/products/samsung-s24-ultra-2.jpg", "/images/products/samsung-s24-ultra-3.jpg"]', '{"display": "6.8-inch Dynamic AMOLED 2X", "chip": "Snapdragon 8 Gen 3", "storage": "512GB", "camera": "200MP Main + 50MP Periscope + 12MP Ultra Wide + 10MP Telephoto", "battery": "5000mAh", "os": "Android 14"}', '["smartphone", "samsung", "galaxy", "s-pen", "android"]', 'Samsung Galaxy S24 Ultra - Android Flagship', 'Experience the power of Samsung Galaxy S24 Ultra with S Pen and AI capabilities', TRUE, TRUE),

('prod-003', 'seller-001', 2, 'Google Pixel 8 Pro', 'google-pixel-8-pro', 'Google\'s flagship smartphone with advanced AI photography and pure Android experience', 'Google flagship with AI photography and pure Android', 999.00, 1099.00, 750.00, 'GOO-PIX8P-256-WHT', '123456789014', 25, 5, 0.21, '6.40 x 3.01 x 0.35 inches', '["/images/products/pixel-8-pro-1.jpg", "/images/products/pixel-8-pro-2.jpg", "/images/products/pixel-8-pro-3.jpg"]', '{"display": "6.7-inch LTPO OLED", "chip": "Google Tensor G3", "storage": "256GB", "camera": "50MP Main + 48MP Ultra Wide + 48MP Telephoto", "battery": "5050mAh", "os": "Android 14"}', '["smartphone", "google", "pixel", "ai", "photography"]', 'Google Pixel 8 Pro - AI Photography Master', 'Capture stunning photos with Google Pixel 8 Pro\'s advanced AI photography', TRUE, TRUE),

-- Electronics - Laptops
('prod-004', 'seller-002', 3, 'MacBook Pro 16-inch M3 Max', 'macbook-pro-16-m3-max', 'Professional laptop with M3 Max chip, stunning Liquid Retina XDR display, and all-day battery life', 'Professional MacBook with M3 Max chip and XDR display', 3999.00, 4299.00, 3200.00, 'MBP16-M3MAX-1TB-SG', '123456789015', 15, 3, 2.15, '14.01 x 9.77 x 0.66 inches', '["/images/products/macbook-pro-16-1.jpg", "/images/products/macbook-pro-16-2.jpg", "/images/products/macbook-pro-16-3.jpg"]', '{"display": "16.2-inch Liquid Retina XDR", "chip": "Apple M3 Max", "memory": "36GB", "storage": "1TB SSD", "battery": "Up to 22 hours", "ports": "3x Thunderbolt 4, HDMI, SDXC, MagSafe 3"}', '["laptop", "apple", "macbook", "professional", "m3"]', 'MacBook Pro 16-inch M3 Max - Professional Laptop', 'Ultimate performance laptop for professionals with M3 Max chip', TRUE, TRUE),

('prod-005', 'seller-002', 3, 'Dell XPS 15 OLED', 'dell-xps-15-oled', 'Premium Windows laptop with stunning 4K OLED display and powerful performance for creators', 'Premium Windows laptop with 4K OLED display', 2499.00, 2699.00, 1950.00, 'DELL-XPS15-OLED-1TB', '123456789016', 20, 3, 2.05, '13.57 x 9.06 x 0.71 inches', '["/images/products/dell-xps-15-1.jpg", "/images/products/dell-xps-15-2.jpg", "/images/products/dell-xps-15-3.jpg"]', '{"display": "15.6-inch 4K OLED Touch", "processor": "Intel Core i9-13900H", "memory": "32GB DDR5", "storage": "1TB PCIe SSD", "graphics": "NVIDIA RTX 4070", "battery": "Up to 13 hours"}', '["laptop", "dell", "xps", "oled", "creator"]', 'Dell XPS 15 OLED - Creator Laptop', 'Professional laptop with stunning OLED display for content creators', TRUE, TRUE),

-- Electronics - Audio
('prod-006', 'seller-001', 4, 'Sony WH-1000XM5 Headphones', 'sony-wh-1000xm5', 'Industry-leading noise canceling wireless headphones with exceptional sound quality', 'Premium noise-canceling wireless headphones', 399.00, 449.00, 280.00, 'SONY-WH1000XM5-BLK', '123456789017', 75, 10, 0.25, '10.73 x 8.96 x 1.18 inches', '["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/sony-wh-1000xm5-6zxvfGvN0dykTd5R1ozWFvmCR5cYoT.png", "/images/products/sony-wh1000xm5-2.jpg", "/images/products/sony-wh1000xm5-3.jpg"]', '{"driver": "30mm", "frequency": "4Hz-40kHz", "battery": "30 hours", "charging": "USB-C Quick Charge", "features": "Active Noise Canceling, Touch Controls, Voice Assistant"}', '["headphones", "sony", "wireless", "noise-canceling", "premium"]', 'Sony WH-1000XM5 - Premium Noise Canceling Headphones', 'Experience superior sound quality with Sony\'s flagship headphones', TRUE, TRUE),

('prod-007', 'seller-001', 4, 'Apple AirPods Pro 2nd Gen', 'airpods-pro-2nd-gen', 'Advanced wireless earbuds with adaptive transparency and personalized spatial audio', 'Advanced wireless earbuds with adaptive transparency', 249.00, 279.00, 180.00, 'APP-PRO2-USB-C', '123456789018', 100, 15, 0.05, '1.22 x 0.86 x 0.94 inches', '["/images/products/airpods-pro-2-1.jpg", "/images/products/airpods-pro-2-2.jpg", "/images/products/airpods-pro-2-3.jpg"]', '{"driver": "Custom high-excursion Apple driver", "chip": "Apple H2", "battery": "6 hours + 24 hours with case", "charging": "USB-C, Wireless, MagSafe", "features": "Active Noise Cancellation, Adaptive Transparency, Spatial Audio"}', '["earbuds", "apple", "airpods", "wireless", "noise-canceling"]', 'Apple AirPods Pro 2nd Gen - Advanced Wireless Earbuds', 'Premium wireless earbuds with advanced audio features', TRUE, TRUE),

-- Home & Garden - Furniture
('prod-008', 'seller-004', 6, 'Ergonomic Office Chair Pro', 'ergonomic-office-chair-pro', 'Professional ergonomic office chair with lumbar support, adjustable armrests, and premium materials', 'Professional ergonomic chair with lumbar support', 599.00, 699.00, 420.00, 'ERG-CHAIR-PRO-BLK', '123456789019', 30, 5, 25.5, '26 x 26 x 45-49 inches', '["/images/products/office-chair-1.jpg", "/images/products/office-chair-2.jpg", "/images/products/office-chair-3.jpg"]', '{"material": "Premium mesh and leather", "weight_capacity": "330 lbs", "adjustments": "Height, tilt, armrests, lumbar", "warranty": "5 years", "features": "Breathable mesh, memory foam, 360° swivel"}', '["furniture", "office", "chair", "ergonomic", "professional"]', 'Ergonomic Office Chair Pro - Professional Seating', 'Premium ergonomic office chair for professional comfort and productivity', FALSE, TRUE),

('prod-009', 'seller-004', 6, 'Standing Desk Converter', 'standing-desk-converter', 'Adjustable standing desk converter that transforms any desk into a sit-stand workstation', 'Adjustable standing desk converter for healthy work', 299.00, 349.00, 210.00, 'STAND-DESK-ADJ-36', '123456789020', 45, 8, 35.2, '36 x 22 x 6-20 inches', '["/images/products/standing-desk-1.jpg", "/images/products/standing-desk-2.jpg", "/images/products/standing-desk-3.jpg"]', '{"surface": "36-inch wide platform", "height_range": "6-20 inches", "weight_capacity": "35 lbs", "adjustment": "Gas spring assisted", "features": "Keyboard tray, monitor shelf, cable management"}', '["furniture", "desk", "standing", "ergonomic", "health"]', 'Standing Desk Converter - Healthy Workspace Solution', 'Transform your workspace with this adjustable standing desk converter', FALSE, TRUE),

-- Kitchen Appliances
('prod-010', 'seller-004', 7, 'Smart Air Fryer 8Qt', 'smart-air-fryer-8qt', 'Large capacity smart air fryer with app control, multiple cooking presets, and energy efficiency', 'Smart air fryer with app control and large capacity', 199.00, 249.00, 140.00, 'AIR-FRYER-8QT-BLK', '123456789021', 60, 10, 12.8, '14.5 x 11.5 x 13 inches', '["/images/products/air-fryer-1.jpg", "/images/products/air-fryer-2.jpg", "/images/products/air-fryer-3.jpg"]', '{"capacity": "8 quarts", "power": "1700W", "presets": "12 cooking programs", "connectivity": "WiFi app control", "features": "Digital touchscreen, dishwasher safe, auto shut-off"}', '["kitchen", "appliance", "air-fryer", "smart", "cooking"]', 'Smart Air Fryer 8Qt - Healthy Cooking Made Easy', 'Cook healthier meals with this smart air fryer featuring app control', FALSE, TRUE),

-- Fashion - Men's Clothing
('prod-011', 'seller-003', 9, 'Premium Cotton T-Shirt Pack', 'premium-cotton-tshirt-pack', 'Pack of 3 premium cotton t-shirts in classic colors, soft fabric, and comfortable fit', 'Pack of 3 premium cotton t-shirts in classic colors', 59.00, 79.00, 35.00, 'TSHIRT-PACK-3-M-L', '123456789022', 120, 20, 0.8, '12 x 8 x 2 inches', '["/images/products/tshirt-pack-1.jpg", "/images/products/tshirt-pack-2.jpg", "/images/products/tshirt-pack-3.jpg"]', '{"material": "100% Premium Cotton", "colors": "Black, White, Navy", "sizes": "S-XXL available", "fit": "Regular fit", "care": "Machine washable, pre-shrunk"}', '["clothing", "men", "tshirt", "cotton", "basics"]', 'Premium Cotton T-Shirt Pack - Essential Basics', 'High-quality cotton t-shirts for everyday comfort and style', FALSE, TRUE),

-- Sports & Fitness
('prod-012', 'seller-004', 11, 'Adjustable Dumbbell Set', 'adjustable-dumbbell-set', 'Space-saving adjustable dumbbell set with quick weight selection, perfect for home workouts', 'Adjustable dumbbell set for home fitness workouts', 399.00, 499.00, 280.00, 'DUMB-ADJ-SET-50LB', '123456789023', 25, 5, 52.0, '17 x 8 x 9 inches', '["/images/products/dumbbell-set-1.jpg", "/images/products/dumbbell-set-2.jpg", "/images/products/dumbbell-set-3.jpg"]', '{"weight_range": "5-50 lbs per dumbbell", "adjustment": "Quick-select dial", "material": "Cast iron with rubber coating", "space_saving": "Replaces 15 sets of weights", "warranty": "2 years"}', '["fitness", "dumbbells", "home-gym", "adjustable", "strength"]', 'Adjustable Dumbbell Set - Complete Home Gym Solution', 'Space-saving adjustable dumbbells for effective home workouts', FALSE, TRUE);

-- Insert Product Reviews
INSERT INTO product_reviews (product_id, user_id, rating, title, comment, is_verified_purchase, is_approved, helpful_count, created_at) VALUES
('prod-001', '550e8400-e29b-41d4-a716-446655440001', 5, 'Amazing phone!', 'The iPhone 15 Pro Max exceeded my expectations. The camera quality is incredible and the titanium build feels premium.', TRUE, TRUE, 15, DATE_SUB(NOW(), INTERVAL 5 DAY)),
('prod-001', '550e8400-e29b-41d4-a716-446655440002', 4, 'Great but expensive', 'Love the features but the price is quite high. Camera is definitely the standout feature.', TRUE, TRUE, 8, DATE_SUB(NOW(), INTERVAL 3 DAY)),
('prod-002', '550e8400-e29b-41d4-a716-446655440003', 5, 'S Pen is game changer', 'The S24 Ultra with S Pen is perfect for productivity. Screen is gorgeous and performance is top-notch.', TRUE, TRUE, 12, DATE_SUB(NOW(), INTERVAL 7 DAY)),
('prod-003', '550e8400-e29b-41d4-a716-446655440004', 4, 'Best camera phone', 'Google\'s computational photography is unmatched. Night mode photos are incredible.', TRUE, TRUE, 9, DATE_SUB(NOW(), INTERVAL 2 DAY)),
('prod-006', '550e8400-e29b-41d4-a716-446655440001', 5, 'Best headphones ever', 'The noise cancellation is incredible. Perfect for flights and commuting.', TRUE, TRUE, 22, DATE_SUB(NOW(), INTERVAL 10 DAY)),
('prod-006', '550e8400-e29b-41d4-a716-446655440002', 5, 'Worth every penny', 'Sound quality is amazing and battery life is excellent. Highly recommend!', TRUE, TRUE, 18, DATE_SUB(NOW(), INTERVAL 6 DAY)),
('prod-008', '550e8400-e29b-41d4-a716-446655440003', 4, 'Comfortable for long work', 'Great ergonomic support. My back pain has reduced significantly since using this chair.', TRUE, TRUE, 14, DATE_SUB(NOW(), INTERVAL 8 DAY)),
('prod-010', '550e8400-e29b-41d4-a716-446655440004', 5, 'Cooking made easy', 'The app control is fantastic and food comes out perfectly crispy every time.', TRUE, TRUE, 11, DATE_SUB(NOW(), INTERVAL 4 DAY));

-- Insert Shopping Cart Items
INSERT INTO shopping_cart (user_id, product_id, quantity, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'prod-001', 1, NOW()),
('550e8400-e29b-41d4-a716-446655440001', 'prod-006', 1, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('550e8400-e29b-41d4-a716-446655440002', 'prod-002', 1, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('550e8400-e29b-41d4-a716-446655440002', 'prod-007', 2, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
('550e8400-e29b-41d4-a716-446655440003', 'prod-004', 1, DATE_SUB(NOW(), INTERVAL 3 HOUR)),
('550e8400-e29b-41d4-a716-446655440003', 'prod-008', 1, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('550e8400-e29b-41d4-a716-446655440004', 'prod-010', 1, DATE_SUB(NOW(), INTERVAL 45 MINUTE)),
('550e8400-e29b-41d4-a716-446655440004', 'prod-012', 1, NOW());

-- Insert Wishlist Items
INSERT INTO wishlist (user_id, product_id, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'prod-004', DATE_SUB(NOW(), INTERVAL 1 DAY)),
('550e8400-e29b-41d4-a716-446655440001', 'prod-005', DATE_SUB(NOW(), INTERVAL 2 DAY)),
('550e8400-e29b-41d4-a716-446655440002', 'prod-001', DATE_SUB(NOW(), INTERVAL 3 DAY)),
('550e8400-e29b-41d4-a716-446655440002', 'prod-008', DATE_SUB(NOW(), INTERVAL 1 DAY)),
('550e8400-e29b-41d4-a716-446655440003', 'prod-006', DATE_SUB(NOW(), INTERVAL 4 DAY)),
('550e8400-e29b-41d4-a716-446655440003', 'prod-010', DATE_SUB(NOW(), INTERVAL 2 DAY)),
('550e8400-e29b-41d4-a716-446655440004', 'prod-003', DATE_SUB(NOW(), INTERVAL 5 DAY)),
('550e8400-e29b-41d4-a716-446655440004', 'prod-011', DATE_SUB(NOW(), INTERVAL 1 DAY));

-- Insert Sample Orders
INSERT INTO orders (id, user_id, order_number, status, payment_status, payment_method, subtotal, tax_amount, shipping_amount, discount_amount, total_amount, currency, shipping_address, billing_address, notes, tracking_number, shipped_at, delivered_at, created_at) VALUES
('order-001', '550e8400-e29b-41d4-a716-446655440001', 'TRF-2024-001', 'delivered', 'paid', 'credit_card', 1598.00, 127.84, 0.00, 0.00, 1725.84, 'USD', '{"name": "John Doe", "address": "123 Main St", "city": "New York", "state": "NY", "zip": "10001", "country": "USA", "phone": "+1234567890"}', '{"name": "John Doe", "address": "123 Main St", "city": "New York", "state": "NY", "zip": "10001", "country": "USA", "phone": "+1234567890"}', 'Please handle with care', 'TRK123456789', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),
('order-002', '550e8400-e29b-41d4-a716-446655440002', 'TRF-2024-002', 'shipped', 'paid', 'paypal', 1548.00, 123.84, 15.00, 50.00, 1636.84, 'USD', '{"name": "Jane Smith", "address": "456 Oak Ave", "city": "Los Angeles", "state": "CA", "zip": "90001", "country": "USA", "phone": "+1234567891"}', '{"name": "Jane Smith", "address": "456 Oak Ave", "city": "Los Angeles", "state": "CA", "zip": "90001", "country": "USA", "phone": "+1234567891"}', 'Leave at front door', 'TRK987654321', DATE_SUB(NOW(), INTERVAL 2 DAY), NULL, DATE_SUB(NOW(), INTERVAL 4 DAY)),
('order-003', '550e8400-e29b-41d4-a716-446655440003', 'TRF-2024-003', 'processing', 'paid', 'credit_card', 6498.00, 519.84, 0.00, 100.00, 6917.84, 'USD', '{"name": "Mike Wilson", "address": "789 Pine St", "city": "Chicago", "state": "IL", "zip": "60601", "country": "USA", "phone": "+1234567892"}', '{"name": "Mike Wilson", "address": "789 Pine St", "city": "Chicago", "state": "IL", "zip": "60601", "country": "USA", "phone": "+1234567892"}', 'Business address', NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 2 DAY));

-- Insert Order Items
INSERT INTO order_items (order_id, product_id, seller_id, quantity, unit_price, total_price, product_snapshot, created_at) VALUES
('order-001', 'prod-001', 'seller-001', 1, 1199.00, 1199.00, '{"name": "iPhone 15 Pro Max", "sku": "IPH15PM-256-TIT", "image": "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/iphone-15-pro-hands-RdqqypdODhRA2PcUmLDxORpMOl1OmO.png"}', DATE_SUB(NOW(), INTERVAL 7 DAY)),
('order-001', 'prod-006', 'seller-001', 1, 399.00, 399.00, '{"name": "Sony WH-1000XM5 Headphones", "sku": "SONY-WH1000XM5-BLK", "image": "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/sony-wh-1000xm5-6zxvfGvN0dykTd5R1ozWFvmCR5cYoT.png"}', DATE_SUB(NOW(), INTERVAL 7 DAY)),
('order-002', 'prod-002', 'seller-002', 1, 1299.00, 1299.00, '{"name": "Samsung Galaxy S24 Ultra", "sku": "SAM-S24U-512-BLK", "image": "/images/products/samsung-s24-ultra-1.jpg"}', DATE_SUB(NOW(), INTERVAL 4 DAY)),
('order-002', 'prod-007', 'seller-001', 1, 249.00, 249.00, '{"name": "Apple AirPods Pro 2nd Gen", "sku": "APP-PRO2-USB-C", "image": "/images/products/airpods-pro-2-1.jpg"}', DATE_SUB(NOW(), INTERVAL 4 DAY)),
('order-003', 'prod-004', 'seller-002', 1, 3999.00, 3999.00, '{"name": "MacBook Pro 16-inch M3 Max", "sku": "MBP16-M3MAX-1TB-SG", "image": "/images/products/macbook-pro-16-1.jpg"}', DATE_SUB(NOW(), INTERVAL 2 DAY)),
('order-003', 'prod-005', 'seller-002', 1, 2499.00, 2499.00, '{"name": "Dell XPS 15 OLED", "sku": "DELL-XPS15-OLED-1TB", "image": "/images/products/dell-xps-15-1.jpg"}', DATE_SUB(NOW(), INTERVAL 2 DAY));

-- Insert User Activity for Recommendations
INSERT INTO user_activity (user_id, product_id, activity_type, session_id, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'prod-001', 'view', 'sess-001', DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('550e8400-e29b-41d4-a716-446655440001', 'prod-002', 'view', 'sess-001', DATE_SUB(NOW(), INTERVAL 50 MINUTE)),
('550e8400-e29b-41d4-a716-446655440001', 'prod-003', 'view', 'sess-001', DATE_SUB(NOW(), INTERVAL 45 MINUTE)),
('550e8400-e29b-41d4-a716-446655440001', 'prod-001', 'add_to_cart', 'sess-001', DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
('550e8400-e29b-41d4-a716-446655440001', 'prod-006', 'view', 'sess-001', DATE_SUB(NOW(), INTERVAL 25 MINUTE)),
('550e8400-e29b-41d4-a716-446655440001', 'prod-006', 'add_to_cart', 'sess-001', DATE_SUB(NOW(), INTERVAL 20 MINUTE)),
('550e8400-e29b-41d4-a716-446655440002', 'prod-002', 'view', 'sess-002', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('550e8400-e29b-41d4-a716-446655440002', 'prod-001', 'view', 'sess-002', DATE_SUB(NOW(), INTERVAL 1 HOUR 45 MINUTE)),
('550e8400-e29b-41d4-a716-446655440002', 'prod-007', 'view', 'sess-002', DATE_SUB(NOW(), INTERVAL 1 HOUR 30 MINUTE)),
('550e8400-e29b-41d4-a716-446655440002', 'prod-002', 'add_to_cart', 'sess-002', DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('550e8400-e29b-41d4-a716-446655440003', 'prod-004', 'view', 'sess-003', DATE_SUB(NOW(), INTERVAL 3 HOUR)),
('550e8400-e29b-41d4-a716-446655440003', 'prod-005', 'view', 'sess-003', DATE_SUB(NOW(), INTERVAL 2 HOUR 45 MINUTE)),
('550e8400-e29b-41d4-a716-446655440003', 'prod-008', 'view', 'sess-003', DATE_SUB(NOW(), INTERVAL 2 HOUR 30 MINUTE)),
('550e8400-e29b-41d4-a716-446655440003', 'prod-004', 'add_to_cart', 'sess-003', DATE_SUB(NOW(), INTERVAL 2 HOUR));

-- Insert Product Recommendations
INSERT INTO product_recommendations (user_id, product_id, recommended_product_id, recommendation_type, score, created_at) VALUES
-- Smartphones viewed together
(NULL, 'prod-001', 'prod-002', 'viewed_together', 0.8500, NOW()),
(NULL, 'prod-001', 'prod-003', 'viewed_together', 0.7200, NOW()),
(NULL, 'prod-002', 'prod-001', 'viewed_together', 0.8500, NOW()),
(NULL, 'prod-002', 'prod-003', 'viewed_together', 0.6800, NOW()),
(NULL, 'prod-003', 'prod-001', 'viewed_together', 0.7200, NOW()),
(NULL, 'prod-003', 'prod-002', 'viewed_together', 0.6800, NOW()),
-- Accessories bought together with phones
(NULL, 'prod-001', 'prod-007', 'bought_together', 0.9200, NOW()),
(NULL, 'prod-002', 'prod-006', 'bought_together', 0.7800, NOW()),
(NULL, 'prod-003', 'prod-006', 'bought_together', 0.8100, NOW()),
-- Laptops viewed together
(NULL, 'prod-004', 'prod-005', 'viewed_together', 0.7500, NOW()),
(NULL, 'prod-005', 'prod-004', 'viewed_together', 0.7500, NOW()),
-- Similar products
(NULL, 'prod-006', 'prod-007', 'similar', 0.6500, NOW()),
(NULL, 'prod-007', 'prod-006', 'similar', 0.6500, NOW()),
-- Trending products
(NULL, 'prod-001', 'prod-006', 'trending', 0.9500, NOW()),
(NULL, 'prod-002', 'prod-007', 'trending', 0.9200, NOW()),
(NULL, 'prod-004', 'prod-008', 'trending', 0.8800, NOW()),
-- Personalized recommendations
('550e8400-e29b-41d4-a716-446655440001', 'prod-001', 'prod-004', 'personalized', 0.8200, NOW()),
('550e8400-e29b-41d4-a716-446655440001', 'prod-006', 'prod-008', 'personalized', 0.7500, NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'prod-002', 'prod-005', 'personalized', 0.7800, NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'prod-004', 'prod-009', 'personalized', 0.8500, NOW());

-- Create indexes for better performance
CREATE INDEX idx_products_price_range ON products(price, is_active);
CREATE INDEX idx_products_category_price ON products(category_id, price, is_active);
CREATE INDEX idx_reviews_product_rating ON product_reviews(product_id, rating, is_approved);
CREATE INDEX idx_orders_user_status ON orders(user_id, status, created_at);
CREATE INDEX idx_user_activity_user_time ON user_activity(user_id, created_at);
CREATE INDEX idx_recommendations_type_score ON product_recommendations(recommendation_type, score);

-- Update product stock after orders (simulate real inventory management)
UPDATE products SET stock_quantity = stock_quantity - 1 WHERE id IN ('prod-001', 'prod-006', 'prod-002', 'prod-007', 'prod-004', 'prod-005');

-- Add some search-friendly data
UPDATE products SET 
  meta_title = CONCAT(name, ' - ', short_description),
  meta_description = CONCAT('Buy ', name, ' at the best price. ', short_description, '. Fast shipping and excellent customer service.')
WHERE meta_title IS NULL OR meta_title = '';
