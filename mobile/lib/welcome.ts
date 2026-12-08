// La bienvenida (A1) se muestra una vez por apertura de la app, solo si no hay sesión.
// Este indicador vive en memoria: al cerrar y volver a abrir la app, se muestra de nuevo.
let welcomeHandled = false;

export function shouldShowWelcome(): boolean {
  return !welcomeHandled;
}

export function markWelcomeHandled(): void {
  welcomeHandled = true;
}
