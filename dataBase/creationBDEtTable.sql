-- Base de données du projet AZBOBINETTE
DROP DATABASE IF EXISTS azbobinette;
CREATE DATABASE azbobinette CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE azbobinette;

-- Table FAMILLE
CREATE TABLE famille (
    id_famille INT AUTO_INCREMENT PRIMARY KEY,
    nom_famille VARCHAR(50) NOT NULL UNIQUE,
    description_famille VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- Table CONTINENT
CREATE TABLE continent (
    id_continent INT AUTO_INCREMENT PRIMARY KEY,
    nom_continent VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- Table ANIMAL
CREATE TABLE animal (
    id_animal INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(50) NOT NULL,
    description VARCHAR(255) NOT NULL,
    photo VARCHAR(255) NULL,
    id_famille INT NOT NULL,
    CONSTRAINT fk_animal_famille FOREIGN KEY (id_famille)
        REFERENCES famille(id_famille)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Table de liaison ANIMAL_CONTINENT
CREATE TABLE animal_continent (
    id_animal INT NOT NULL,
    id_continent INT NOT NULL,
    PRIMARY KEY (id_animal, id_continent),
    CONSTRAINT fk_ac_animal FOREIGN KEY (id_animal)
        REFERENCES animal(id_animal)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_ac_continent FOREIGN KEY (id_continent)
        REFERENCES continent(id_continent)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Table DIRIGEANT
CREATE TABLE dirigeant (
    id_dirigeant INT AUTO_INCREMENT PRIMARY KEY,
    login VARCHAR(50) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- Données : familles
INSERT INTO famille (id_famille, nom_famille, description_famille) VALUES
(1, 'mammifères', 'Animaux vertébrés nourrissant leurs petits avec du lait'),
(2, 'reptiles', 'Animaux vertébrés qui rampent'),
(3, 'poissons', 'Animaux vertébrés du monde aquatique');

-- Données : continents
INSERT INTO continent (id_continent, nom_continent) VALUES
(1, 'Europe'),
(2, 'Asie'),
(3, 'Afrique'),
(4, 'Océanie'),
(5, 'Amérique');

-- Données : animaux
INSERT INTO animal (id_animal, nom, description, photo, id_famille) VALUES
(1, 'Chien', 'Un animal domestique', 'chien.jpg', 1),
(2, 'Cochon', 'Un animal de la ferme', 'cochon.jpg', 1),
(3, 'Serpent', 'Un animal dangereux', 'serpent.jpg', 2),
(4, 'Crocodile', 'Un animal très dangereux', 'crocodile.jpg', 2),
(5, 'Requin', 'Un animal marin très dangereux', 'requin.jpg', 3);

-- Données : présence des animaux par continent
INSERT INTO animal_continent (id_animal, id_continent) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5),  -- Chien
(2, 1), (2, 3),                          -- Cochon
(3, 1), (3, 3), (3, 4),                  -- Serpent
(4, 1), (4, 4),                          -- Crocodile
(5, 2);                                  -- Requin