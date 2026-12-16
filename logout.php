
<?php

session_start();

// Menghapus data login
session_unset();

// Mengakhiri session
session_destroy();

// Kembali ke halaman awal
header("Location: index.html");
exit;

?>
