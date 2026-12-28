import { Perfil } from "@/shared/infra/database";

export interface JWTPayload {
	sub: string; // UUID do usuário (users.id)
	iss: string; // Emissor do token[cite: 1, 2]
	aud: string; // Audiência da API[cite: 1, 2]
	iat?: number; // Emitido em (timestamp)[cite: 1, 2]
	nbf?: number; // Não antes de (timestamp)[cite: 1, 2]
	exp?: number; // Expiração (timestamp)[cite: 1, 2]
	jti?: string; // Identificador único do token[cite: 1, 2]
	sid: string; // ID da sessão (family_id)[cite: 1, 2]
	pv?: number; // Versão de permissões (permission_version)[cite: 1, 2]
	perfil: Perfil;
	name: string;
	username: string;
}

declare module "@fastify/jwt" {
	interface FastifyJWT {
		payload: JWTPayload;
		user: JWTPayload;
	}
}
