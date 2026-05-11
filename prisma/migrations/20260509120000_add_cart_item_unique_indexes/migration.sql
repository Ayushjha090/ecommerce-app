-- CreateIndex
CREATE UNIQUE INDEX `cart_items_cart_id_product_id_key` ON `cart_items`(`cart_id`, `product_id`);

-- CreateIndex
CREATE INDEX `cart_items_cart_id_idx` ON `cart_items`(`cart_id`);

-- CreateIndex
CREATE INDEX `cart_items_product_id_idx` ON `cart_items`(`product_id`);
