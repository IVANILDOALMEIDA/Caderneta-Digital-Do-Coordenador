import { AppError } from "./base.error";

export class UnauthorizedError extends AppError {
	constructor(message = "Não autorizado") {
		super(message, 401);
	}
}

export class ForbiddenError extends AppError {
	constructor(message = "Acesso proibido") {
		super(message, 403);
	}
}

export class InvalidCredentialsError extends AppError {
	constructor(message = "Credenciais inválidas") {
		super(message, 401);
	}
}

export class TokenExpiredError extends AppError {
	constructor(message = "Token expirado") {
		super(message, 401);
	}
}

export class InvalidTokenError extends AppError {
	constructor(message = "Token inválido") {
		super(message, 401);
	}
}

// Auth-specific errors
export class EmailNotVerifiedError extends AppError {
	constructor(message = "Email não foi verificado") {
		super(message, 403);
	}
}

export class EmailAlreadyExistsError extends AppError {
	constructor(message = "O email fornecido já está registado") {
		super(message, 409);
	}
}

export class InvalidOrExpiredTokenError extends AppError {
	constructor(message = "Token inválido ou expirado") {
		super(message, 400);
	}
}

export class SessionNotFoundError extends AppError {
	constructor(message = "Sessão não encontrada") {
		super(message, 404);
	}
}

export class UnauthorizedSessionError extends AppError {
	constructor(message = "Não autorizado para esta sessão") {
		super(message, 403);
	}
}

export class PasswordTooWeakError extends AppError {
	constructor(
		message = "Password fraca. Mínimo 8 caracteres, com letra maiúscula e número",
	) {
		super(message, 422);
	}
}

export class AccountNotFoundError extends AppError {
	constructor(message = "Conta não encontrada") {
		super(message, 404);
	}
}
