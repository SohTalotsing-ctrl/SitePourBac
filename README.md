# AZBOBINETTE – Site web du parc d'animaux

Projet « Analyse et conception » (React – PHP – MySQL).
L'entreprise AZBOBINETTE souhaite donner de la visibilité à son parc d'animaux.
Ce dépôt contient l'analyse, la conception et le prototype de l'application :
les visiteurs consultent les animaux du parc, les dirigeants saisissent et gèrent les données.

## Fonctionnalités

**Visiteurs (sans compte)**
- Liste de tous les animaux du parc (cartes avec photo, nom, description, famille)
- Fiche détaillée d'un animal (famille et sa description, continents de présence)

**Dirigeants (après connexion)**
- Connexion et déconnexion (sessions PHP, mots de passe hashés)
- Tableau de gestion des animaux
- Ajout et modification d'un animal (famille, continents, photo)
- Suppression avec fenêtre de confirmation

## Technologies

| Couche | Technologie |
|---|---|
| Front end | React (Vite), React Router, Bootstrap + thème Litera (Bootswatch) |
| Back end | API REST en PHP (PDO), réponses au format JSON |
| Base de données | MySQL / MariaDB |
| Outils | XAMPP, VS Code, Postman, draw.io |

## Architecture

```
Application React  <——— JSON ———>  API REST PHP (Apache)  <———>  MySQL
 (localhost:5173)                  (/azbobinette/api)
```

## Structure du projet

```
api/            API REST PHP (index.php, config.php, .htaccess)
front/          Application React (src/pages, src/components, src/api.js)
database/       Script SQL de création et d'alimentation de la base
docs/           Diagrammes (cas d'utilisation, MCD, maquettes) et captures
creer_dirigeant.php   Script en ligne de commande pour créer un compte dirigeant
```

## Installation

### Prérequis
- [XAMPP](https://www.apachefriends.org/) (Apache + MySQL)
- [Node.js](https://nodejs.org/) (version LTS)

### Étapes

1. **Récupérer le projet** dans le dossier `htdocs` de XAMPP, avec le nom `azbobinette` :
   ```
   cd C:\xampp\htdocs
   git clone <adresse-du-depot> azbobinette
   ```
   Le dossier doit s'appeler `azbobinette`, car l'adresse de l'API est
   `http://localhost/azbobinette/api`.

2. **Démarrer Apache et MySQL** depuis le panneau de contrôle XAMPP.

3. **Créer la base de données** : dans phpMyAdmin (`http://localhost/phpmyadmin`),
   onglet *SQL*, coller le contenu de `database/azbobinette.sql` puis exécuter
   (ou utiliser *Importer*).

4. **Créer un compte dirigeant** (choisir son propre mot de passe) :
   ```
   cd C:\xampp\htdocs\azbobinette
   C:\xampp\php\php.exe creer_dirigeant.php admin <mot_de_passe>
   ```

5. **Lancer le front end** :
   ```
   cd front
   npm install
   npm run dev
   ```

6. **Ouvrir** `http://localhost:5173`.

> Si la réécriture d'URL ne fonctionne pas (erreur 404 d'Apache sur `/api/animaux`),
> vérifier que `mod_rewrite` est activé et que `AllowOverride All` est défini
> pour `htdocs` dans `httpd.conf`.

### Configuration

- Connexion à la base : `api/config.php` (par défaut, réglages de XAMPP :
  utilisateur `root`, sans mot de passe). Ne jamais publier de vrais identifiants.
- Adresse de l'API côté React : constante `API_URL` dans `front/src/api.js`.
- Origines autorisées (CORS) : tableau `$origines` dans `api/index.php`.

## API REST

Adresse de base : `http://localhost/azbobinette/api`

| Méthode | Route | Description | Accès |
|---|---|---|---|
| GET | `/animaux` | Liste des animaux (avec famille et continents) | Public |
| GET | `/animaux/{id}` | Détail d'un animal | Public |
| GET | `/familles` | Liste des familles | Public |
| GET | `/continents` | Liste des continents | Public |
| POST | `/login` | Connexion d'un dirigeant | Public |
| POST | `/logout` | Déconnexion | Public |
| GET | `/me` | Dirigeant connecté | Dirigeant |
| POST | `/animaux` | Ajout d'un animal | Dirigeant |
| PUT | `/animaux/{id}` | Modification d'un animal | Dirigeant |
| DELETE | `/animaux/{id}` | Suppression d'un animal | Dirigeant |

Exemple de réponse pour `GET /animaux/1` :

```json
{
  "id": 1,
  "nom": "Chien",
  "description": "Un animal domestique",
  "photo": "chien.jpg",
  "famille": {
    "id": 1,
    "nom": "mammifères",
    "description": "Animaux vertébrés nourrissant leurs petits avec du lait"
  },
  "continents": ["Europe", "Asie", "Afrique", "Océanie", "Amérique"]
}
```

## Modèle de données

Tables : `famille`, `continent`, `animal`, `animal_continent` (liaison N,N), `dirigeant`.
Le MCD (MERISE) et le diagramme des cas d'utilisation (UML) sont dans `docs/diagrammes/`.

## Sécurité

- Requêtes SQL préparées (PDO) contre les injections SQL
- Mots de passe hashés (`password_hash` / `password_verify`)
- Sessions PHP avec cookie `HttpOnly`, identifiant de session régénéré à la connexion
- Routes de saisie refusées sans session valide (erreur 401)
- Validation des données côté serveur (erreur 422)
- CORS limité aux origines de l'application

## Captures d'écran

| Accueil | Détail |
|---|---|
| ![Accueil](docs/captures/accueil.png) | ![Détail](docs/captures/detail.png) |

| Connexion | Espace dirigeant |
|---|---|
| ![Connexion](docs/captures/connexion.png) | ![Gestion](docs/captures/gestion.png) |

## Évolutions possibles

- Recherche et filtres par famille ou continent
- Téléversement des photos depuis le formulaire
- Gestion des familles et des continents par les dirigeants
- Comptes pour les visiteurs, déploiement en ligne avec HTTPS

## Crédits photos

| Animal | Auteur | Source |
|---|---|---|
| Chien | … | … |
| Cochon | … | … |
| Serpent | … | … |
| Crocodile | … | … |
| Requin | … | … |

## Auteur

Duclair – projet réalisé dans le cadre de la formation (année 2026-2027).