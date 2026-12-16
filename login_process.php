<?php

session_start();

require_once "storage.php";
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: login.html");
    exit;
}

$username = strtolower(trim($_POST["username"] ?? ""));
$password = $_POST["password"] ?? "";

if ($username == "" || $password == "") {
    header("Location: login.html?error=empty");
    exit;
}

$users = bacaAkun();

$berhasil = false;

foreach ($users as $user) {
    if (
        $user["username"] == $username ||
        $user["email"] == $username
    ) {
        if (password_verify($password, $user["password"])) {

            session_regenerate_id(true);

            $_SESSION["username"] = $user["username"];
            $_SESSION["fullname"] = $user["fullname"];

            $berhasil = true;
        }

        break;
    }
}

if ($berhasil == true) {

    header("Location: dashboard.php");
    exit;

} else {

    header("Location: login.html?error=wrong");
    exit;

}

?>
