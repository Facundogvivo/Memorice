<?php
// guardar_resultado.php

include('conexion.php'); // asegúrate de que este archivo tenga la conexión correcta

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nombre = trim($_POST['nombre'] ?? '');
    $puntaje = intval($_POST['puntaje'] ?? 0);
    $tiempo = trim($_POST['tiempo'] ?? '');

    if ($nombre && $tiempo) {
        $stmt = $conn->prepare("INSERT INTO memorice_resultados (nombre, puntaje, tiempo) VALUES (?, ?, ?)");
        $stmt->bind_param("sis", $nombre, $puntaje, $tiempo);

        if ($stmt->execute()) {
            echo "Resultado guardado correctamente.";
        } else {
            echo "Error al guardar el resultado: " . $stmt->error;
        }

        $stmt->close();
    } else {
        echo "Datos incompletos.";
    }

    $conn->close();
} else {
    echo "Método no permitido.";
}
