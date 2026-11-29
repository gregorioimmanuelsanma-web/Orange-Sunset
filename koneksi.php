<?php
$host = "localhost";
$user = "root";
$pass = "";
$db   = "db_orange_sunset";

$conn = mysqli_connect($host, $user, $pass, $db);

if (!$conn) {
    die("Koneksi database gagal: " . mysqli_connect_error());
}
?>