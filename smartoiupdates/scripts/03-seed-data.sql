-- Insert demo users (these will be created when users sign up)
-- We'll create demo seller data

-- Insert demo seller
INSERT INTO public.sellers (id, user_id, shop_name, description) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', NULL, 'TechHub Store', 'Your one-stop shop for the latest technology and gadgets'),
  ('550e8400-e29b-41d4-a716-446655440002', NULL, 'Fashion Forward', 'Trendy clothing and accessories for the modern lifestyle'),
  ('550e8400-e29b-41d4-a716-446655440003', NULL, 'Home & Garden', 'Everything you need to make your house a home')
ON CONFLICT (id) DO NOTHING;

-- Insert demo products
INSERT INTO public.products (id, seller_id, name, description, price, category, image_url, stock_quantity) VALUES
  ('prod-1', '550e8400-e29b-41d4-a716-446655440001', 'Wireless Bluetooth Headphones', 'Premium quality wireless headphones with noise cancellation', 79.99, 'Electronics', '/placeholder.svg?height=300&width=300', 50),
  ('prod-2', '550e8400-e29b-41d4-a716-446655440001', 'Smart Fitness Watch', 'Track your health and fitness with this advanced smartwatch', 199.99, 'Electronics', '/placeholder.svg?height=300&width=300', 30),
  ('prod-3', '550e8400-e29b-41d4-a716-446655440002', 'Designer Sunglasses', 'Stylish sunglasses with UV protection', 89.99, 'Fashion', '/placeholder.svg?height=300&width=300', 25),
  ('prod-4', '550e8400-e29b-41d4-a716-446655440002', 'Leather Handbag', 'Genuine leather handbag with multiple compartments', 149.99, 'Fashion', '/placeholder.svg?height=300&width=300', 15),
  ('prod-5', '550e8400-e29b-41d4-a716-446655440003', 'Coffee Maker', 'Programmable coffee maker with thermal carafe', 129.99, 'Home', '/placeholder.svg?height=300&width=300', 20),
  ('prod-6', '550e8400-e29b-41d4-a716-446655440003', 'Garden Tool Set', 'Complete set of essential gardening tools', 59.99, 'Home', '/placeholder.svg?height=300&width=300', 40)
ON CONFLICT (id) DO NOTHING;
