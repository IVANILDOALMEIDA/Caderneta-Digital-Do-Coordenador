import type { Perfil } from "@/shared/infra/database";

export interface JWTPayload {
	sub: string;
	iss: string;
	aud: string;
	iat?: number;
	nbf?: number;
	exp?: number;
	jti?: string;
	sid: string;
	pv?: number;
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