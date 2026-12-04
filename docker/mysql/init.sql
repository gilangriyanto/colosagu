-- Dijalankan sekali saat volume MySQL pertama kali dibuat.
-- Database terpisah untuk automated test (php artisan test), supaya data lokal tidak terhapus.
CREATE DATABASE IF NOT EXISTS colosagu_test;
GRANT ALL PRIVILEGES ON colosagu_test.* TO 'colosagu'@'%';
FLUSH PRIVILEGES;
