(function () {
    var soporte = document.querySelector("#bestia-contenedor");
    if (!soporte) return;
    soporte.innerHTML = [
        "<section class=\"escena activa visible\">",
        "<h2>Bestiario no compatible</h2>",
        "<p>Este archivo requiere navegadores modernos con soporte para módulos ES. Consulte la copia encuadernada en la biblioteca física.</p>",
        "</section>"
    ].join("");
})();

