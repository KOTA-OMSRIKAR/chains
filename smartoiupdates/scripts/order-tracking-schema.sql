-- Enhanced Order Tracking Schema
-- Add order status history table for detailed tracking

USE trendify_ecommerce;

-- Order status history table for detailed tracking
CREATE TABLE IF NOT EXISTS order_status_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(36) NOT NULL,
  status ENUM('pending', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'refunded') NOT NULL,
  message TEXT,
  notes TEXT,
  updated_by VARCHAR(36), -- user_id who made the change
  location VARCHAR(255), -- shipping location if applicable
  estimated_delivery TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_order_id (order_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
);

-- Update orders table to include more tracking fields
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS estimated_delivery TIMESTAMP NULL,
ADD COLUMN IF NOT EXISTS carrier VARCHAR(100),
ADD COLUMN IF NOT EXISTS tracking_url VARCHAR(500);

-- Update order status enum to include more granular statuses
ALTER TABLE orders 
MODIFY COLUMN status ENUM('pending', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'refunded') DEFAULT 'pending';
