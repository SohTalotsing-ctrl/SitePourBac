<?php
require_once __DIR__ . '/config.php';

// ---- Session PHP (cookie HttpOnly) ----
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

// ---- En-têtes CORS (React tourne sur un autre port) ----
$origines = ['http://localhost:5173', 'http://localhost:3000'];
$origine  = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origine, $origines, true)) {
    header('Access-Control-Allow-Origin: ' . $origine);
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ---- Lecture de la route : /api/{ressource}/{id} ----
$base     = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/');
$chemin   = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$chemin   = trim(substr($chemin, strlen($base)), '/');
$segments = ($chemin === '') ? [] : explode('/', $chemin);

$ressource = $segments[0] ?? '';
$id        = isset($segments[1]) ? (int) $segments[1] : null;
$methode   = $_SERVER['REQUEST_METHOD'];

// ---- Fonctions utilitaires ----
function lireJson(): array
{
    $donnees = json_decode(file_get_contents('php://input'), true);
    return is_array($donnees) ? $donnees : [];
}

function exigerDirigeant(): void
{
    if (empty($_SESSION['id_dirigeant'])) {
        envoyerJson(['erreur' => 'Authentification requise'], 401);
    }
}

function chargerAnimaux(PDO $pdo, ?int $id = null): array
{
    $sql = 'SELECT a.id_animal, a.nom, a.description, a.photo,
                   f.id_famille, f.nom_famille, f.description_famille
            FROM animal a
            JOIN famille f ON f.id_famille = a.id_famille';
    $params = [];
    if ($id !== null) {
        $sql .= ' WHERE a.id_animal = ?';
        $params[] = $id;
    }
    $sql .= ' ORDER BY a.id_animal';

    $st = $pdo->prepare($sql);
    $st->execute($params);

    $animaux = [];
    foreach ($st as $l) {
        $animaux[(int) $l['id_animal']] = [
            'id'          => (int) $l['id_animal'],
            'nom'         => $l['nom'],
            'description' => $l['description'],
            'photo'       => $l['photo'],
            'famille'     => [
                'id'          => (int) $l['id_famille'],
                'nom'         => $l['nom_famille'],
                'description' => $l['description_famille'],
            ],
            'continents'  => [],
        ];
    }

    if ($animaux) {
        $marqueurs = implode(',', array_fill(0, count($animaux), '?'));
        $st2 = $pdo->prepare(
            "SELECT ac.id_animal, c.nom_continent
             FROM animal_continent ac
             JOIN continent c ON c.id_continent = ac.id_continent
             WHERE ac.id_animal IN ($marqueurs)
             ORDER BY c.id_continent"
        );
        $st2->execute(array_keys($animaux));
        foreach ($st2 as $l) {
            $animaux[(int) $l['id_animal']]['continents'][] = $l['nom_continent'];
        }
    }
    return array_values($animaux);
}

// Valide les données d'un animal. Retourne [liste d'erreurs, données nettoyées]
function validerAnimal(PDO $pdo, array $d): array
{
    $erreurs     = [];
    $nom         = trim((string) ($d['nom'] ?? ''));
    $description = trim((string) ($d['description'] ?? ''));
    $photo       = trim((string) ($d['photo'] ?? ''));
    $idFamille   = (int) ($d['id_famille'] ?? 0);
    $continents  = $d['continents'] ?? [];

    if ($nom === '' || mb_strlen($nom) > 50) {
        $erreurs[] = 'Le nom est obligatoire (50 caractères maximum).';
    }
    if ($description === '' || mb_strlen($description) > 255) {
        $erreurs[] = 'La description est obligatoire (255 caractères maximum).';
    }
    if (mb_strlen($photo) > 255) {
        $erreurs[] = 'La photo ne doit pas dépasser 255 caractères.';
    }

    $st = $pdo->prepare('SELECT 1 FROM famille WHERE id_famille = ?');
    $st->execute([$idFamille]);
    if (!$st->fetchColumn()) {
        $erreurs[] = 'La famille choisie n\'existe pas.';
    }

    $ids = [];
    if (is_array($continents)) {
        $ids = array_values(array_unique(array_map('intval', $continents)));
    }
    if (!$ids) {
        $erreurs[] = 'Au moins un continent est obligatoire.';
    } else {
        $marqueurs = implode(',', array_fill(0, count($ids), '?'));
        $st = $pdo->prepare("SELECT COUNT(*) FROM continent WHERE id_continent IN ($marqueurs)");
        $st->execute($ids);
        if ((int) $st->fetchColumn() !== count($ids)) {
            $erreurs[] = 'Un des continents choisis n\'existe pas.';
        }
    }

    return [$erreurs, [
        'nom'         => $nom,
        'description' => $description,
        'photo'       => ($photo === '') ? null : $photo,
        'id_famille'  => $idFamille,
        'continents'  => $ids,
    ]];
}

function enregistrerContinents(PDO $pdo, int $idAnimal, array $ids): void
{
    $st = $pdo->prepare('INSERT INTO animal_continent (id_animal, id_continent) VALUES (?, ?)');
    foreach ($ids as $idContinent) {
        $st->execute([$idAnimal, $idContinent]);
    }
}

// ---- Routeur ----
try {
    $pdo = getPDO();

    switch ($ressource) {

        // ----- Authentification -----
        case 'login':
            if ($methode !== 'POST') {
                envoyerJson(['erreur' => 'Méthode non autorisée'], 405);
            }
            $d     = lireJson();
            $login = trim((string) ($d['login'] ?? ''));
            $mdp   = (string) ($d['mot_de_passe'] ?? '');

            $st = $pdo->prepare('SELECT id_dirigeant, login, mot_de_passe FROM dirigeant WHERE login = ?');
            $st->execute([$login]);
            $dirigeant = $st->fetch();

            if (!$dirigeant || !password_verify($mdp, $dirigeant['mot_de_passe'])) {
                envoyerJson(['erreur' => 'Identifiant ou mot de passe incorrect'], 401);
            }
            session_regenerate_id(true);
            $_SESSION['id_dirigeant'] = (int) $dirigeant['id_dirigeant'];
            $_SESSION['login']        = $dirigeant['login'];
            envoyerJson(['login' => $dirigeant['login']]);

        case 'logout':
            if ($methode !== 'POST') {
                envoyerJson(['erreur' => 'Méthode non autorisée'], 405);
            }
            $_SESSION = [];
            session_destroy();
            envoyerJson(['message' => 'Déconnecté']);

        case 'me':
            if ($methode !== 'GET') {
                envoyerJson(['erreur' => 'Méthode non autorisée'], 405);
            }
            exigerDirigeant();
            envoyerJson(['login' => $_SESSION['login']]);

        // ----- Animaux -----
        case 'animaux':
            if ($methode === 'GET') {
                if ($id !== null) {
                    $liste = chargerAnimaux($pdo, $id);
                    if (!$liste) {
                        envoyerJson(['erreur' => 'Animal introuvable'], 404);
                    }
                    envoyerJson($liste[0]);
                }
                envoyerJson(chargerAnimaux($pdo));
            }

            if ($methode === 'POST' && $id === null) {
                exigerDirigeant();
                [$erreurs, $a] = validerAnimal($pdo, lireJson());
                if ($erreurs) {
                    envoyerJson(['erreurs' => $erreurs], 422);
                }
                $pdo->beginTransaction();
                try {
                    $st = $pdo->prepare('INSERT INTO animal (nom, description, photo, id_famille)
                                         VALUES (?, ?, ?, ?)');
                    $st->execute([$a['nom'], $a['description'], $a['photo'], $a['id_famille']]);
                    $nouvelId = (int) $pdo->lastInsertId();
                    enregistrerContinents($pdo, $nouvelId, $a['continents']);
                    $pdo->commit();
                } catch (PDOException $e) {
                    $pdo->rollBack();
                    throw $e;
                }
                envoyerJson(chargerAnimaux($pdo, $nouvelId)[0], 201);
            }

            if ($methode === 'PUT' && $id !== null) {
                exigerDirigeant();
                if (!chargerAnimaux($pdo, $id)) {
                    envoyerJson(['erreur' => 'Animal introuvable'], 404);
                }
                [$erreurs, $a] = validerAnimal($pdo, lireJson());
                if ($erreurs) {
                    envoyerJson(['erreurs' => $erreurs], 422);
                }
                $pdo->beginTransaction();
                try {
                    $st = $pdo->prepare('UPDATE animal
                                         SET nom = ?, description = ?, photo = ?, id_famille = ?
                                         WHERE id_animal = ?');
                    $st->execute([$a['nom'], $a['description'], $a['photo'], $a['id_famille'], $id]);
                    $pdo->prepare('DELETE FROM animal_continent WHERE id_animal = ?')->execute([$id]);
                    enregistrerContinents($pdo, $id, $a['continents']);
                    $pdo->commit();
                } catch (PDOException $e) {
                    $pdo->rollBack();
                    throw $e;
                }
                envoyerJson(chargerAnimaux($pdo, $id)[0]);
            }

            if ($methode === 'DELETE' && $id !== null) {
                exigerDirigeant();
                if (!chargerAnimaux($pdo, $id)) {
                    envoyerJson(['erreur' => 'Animal introuvable'], 404);
                }
                $pdo->prepare('DELETE FROM animal WHERE id_animal = ?')->execute([$id]);
                envoyerJson(['message' => 'Animal supprimé']);
            }

            envoyerJson(['erreur' => 'Méthode non autorisée'], 405);

        // ----- Familles et continents -----
        case 'familles':
            if ($methode === 'GET') {
                $st = $pdo->query('SELECT id_famille AS id, nom_famille AS nom,
                                          description_famille AS description
                                   FROM famille ORDER BY id_famille');
                envoyerJson($st->fetchAll());
            }
            envoyerJson(['erreur' => 'Méthode non autorisée'], 405);

        case 'continents':
            if ($methode === 'GET') {
                $st = $pdo->query('SELECT id_continent AS id, nom_continent AS nom
                                   FROM continent ORDER BY id_continent');
                envoyerJson($st->fetchAll());
            }
            envoyerJson(['erreur' => 'Méthode non autorisée'], 405);

        default:
            envoyerJson(['erreur' => 'Route introuvable'], 404);
    }
} catch (PDOException $e) {
    envoyerJson(['erreur' => 'Erreur serveur'], 500);
}