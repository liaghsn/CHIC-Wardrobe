<?php

session_start();

require_once "storage.php";
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: signup.html");
    exit;
}

$fullname = trim($_POST["fullname"] ?? "");
$email = strtolower(trim($_POST["email"] ?? ""));
$username = strtolower(trim($_POST["username"] ?? ""));
$password = $_POST["password"] ?? "";
$confirmPassword = $_POST["confirmPassword"] ?? "";

if (
    $fullname == "" ||
    $email == "" ||
    $username == "" ||
    $password == ""
) {
    die("Semua kolom wajib diisi. <a href='signup.html'>Kembali</a>");
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    die("Email tidak valid. <a href='signup.html'>Kembali</a>");
}
if (!preg_match('/^[a-z0-9_]{3,30}$/', $username)) {
    die("Username harus 3-30 karakter dan hanya boleh huruf, angka, atau underscore. <a href='signup.html'>Kembali</a>");
}
if (strlen($password) < 6) {
    die("Password minimal 6 karakter. <a href='signup.html'>Kembali</a>");
}

if ($password != $confirmPassword) {
    die("Password tidak sama. <a href='signup.html'>Kembali</a>");
}
if (!isset($_POST["agree"])) {
    die("Centang persetujuan terlebih dahulu. <a href='signup.html'>Kembali</a>");
}

$passwordAman = password_hash($password, PASSWORD_DEFAULT);

$akunBaru = [
    "fullname" => $fullname,
    "email" => $email,
    "username" => $username,
    "password" => $passwordAman
];

$berhasil = simpanAkun($akunBaru);

if ($berhasil == false) {
    die("Akun sudah terdaftar. <a href='signup.html'>Kembali</a>");
}

session_regenerate_id(true);

$_SESSION["username"] = $username;
$_SESSION["fullname"] = $fullname;

header("Location: dashboard.php");
exit;

?>
