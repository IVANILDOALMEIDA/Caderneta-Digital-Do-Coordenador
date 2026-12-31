// "2009-03-15" -> Date (meia-noite UTC)
export function dateOnlyToDate(valor: string): Date {
	return new Date(`${valor}T00:00:00.000Z`);
}

// Aceita só AAAA-MM-DD, uma data real (rejeita 2026-02-31) e não futura
export function isRealPastDate(valor: string): boolean {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
	const data = dateOnlyToDate(valor);
	return (
		!Number.isNaN(data.getTime()) &&
		data.toISOString().startsWith(valor) &&
		data <= new Date()
	);
}
