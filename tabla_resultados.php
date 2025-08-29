<?php
include('conexion.php');

$sql = "SELECT nombre, puntaje, tiempo FROM memorice_resultados";
$result = $conn->query($sql);

$datos = [];

if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        list($min, $sec) = explode(':', $row['tiempo']);
        $row['tiempo_segundos'] = intval($min) * 60 + intval($sec);
        $datos[] = $row;
    }

    usort($datos, function ($a, $b) {
        if ($a['puntaje'] === $b['puntaje']) {
            return $a['tiempo_segundos'] - $b['tiempo_segundos'];
        }
        return $b['puntaje'] - $a['puntaje'];
    });

    echo '<h2>🏆 Tabla de Puntajes</h2>';
    echo '<table border="1" cellpadding="8" cellspacing="0">';
    echo '<tr><th>Nombre</th><th>Puntaje</th><th>Tiempo</th></tr>';
    foreach ($datos as $fila) {
        echo '<tr>';
        echo '<td>' . htmlspecialchars($fila['nombre']) . '</td>';
        echo '<td>' . $fila['puntaje'] . '</td>';
        echo '<td>' . $fila['tiempo'] . '</td>';
        echo '</tr>';
    }
    echo '</table>';
} else {
    echo "No hay resultados aún.";
}

$conn->close();
?>