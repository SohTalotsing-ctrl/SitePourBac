<?php
if (PHP_SAPI !== 'cli') {
    exit('Ce script s\'utilise en ligne de commande uniquement.');
}
require_once __DIR__ . '/api/config.php';

if ($argc < 3) {
    exit("Usage : php creer_dirigeant.php <login> <mot_de_passe>\n");
}

$pdo = getPDO();
$st  = $pdo->prepare('INSERT INTO dirigeant (login, mot_de_passe) VALUES (?, ?)');
$st->execute([$argv[1], password_hash($argv[2], PASSWORD_DEFAULT)]);
echo "Dirigeant '{$argv[1]}' créé.\n";