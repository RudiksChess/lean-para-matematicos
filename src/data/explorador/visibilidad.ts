// Material conservado en las fuentes, pero excluido de las rutas y del menú.
// Vaciar esta lista permite restaurar las dos pruebas de Foundation.
export const PRUEBAS_RESERVADAS = ['eval_tr', 'provable_tr_of_tautology'];
export const pruebaVisible = (proof: { id: string }) => !PRUEBAS_RESERVADAS.includes(proof.id);
