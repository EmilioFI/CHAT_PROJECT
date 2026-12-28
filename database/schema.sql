CREATE DATABASE IF NOT EXISTS chatdb CHARACTER SET utf8mb4;
USE chatdb;


CREATE TABLE if not exists users (
    id INT unsigned AUTO_INCREMENT PRIMARY KEY,
    user VARCHAR(255) NOT null UNIQUE,
    password VARCHAR(255) NOT null
);

CREATE TABLE if not exists messages (
    id INT unsigned AUTO_INCREMENT PRIMARY KEY,
    iv VARCHAR(24) not NULL,
    tag VARCHAR(32) not NULL,
    content TEXT not NULL,
    created_at TIMESTAMP NOT NULL DEFAULT current_timestamp,
    user_id int unsigned,
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL
);