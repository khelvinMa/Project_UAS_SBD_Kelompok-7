use martabak_yapora;
CREATE TABLE products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    nama_product VARCHAR(100) NOT NULL,
    harga DECIMAL(10,2) NOT NULL,
    gambar VARCHAR(255)
);