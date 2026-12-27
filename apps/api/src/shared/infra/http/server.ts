import "tsconfig-paths/register";
import ScalarApiReference from "@scalar/fastify-api-reference";
import fastify from "fastify";
import fastifyCors from "@fastify/cors";
import fastifySwagger from "@fastify/swagger";
import {
	jsonSchemaTransform,
	serializerCompiler,
	validatorCompiler,
	type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { env } from "../config/env.config.js";
import { MainRoute } from "./routes.js";

const server = fastify({ logger: true }).withTypeProvider<ZodTypeProvider>();

server.setSerializerCompiler(serializerCompiler);
server.setValidatorCompiler(validatorCompiler);

server.register(fastifyCors, {
	origin: true,
	methods: [`GET`, `POST`, `DELETE`, `PUT`, `PATCH`],
	allowedHeaders: [`Content-Type`, `Authorization`],
});

server.register(fastifySwagger, {
	openapi: {
		info: {
			title: `Caderneta Digital Do Coordenador`,
			description: ``,
			version: `1.0.0`,
		},
		components: {
			securitySchemes: {
				bearerAuth: {
					type: `http`,
					scheme: `bearer`,
					bearerFormat: `JWT`,
				},
			},
		},
		security: [{ bearerAuth: [] }],
	},
	transform: jsonSchemaTransform,
});

server.register(ScalarApiReference, {
	routePrefix: "/docs",
	configuration: {
		theme: "default",
		showDeveloperTools: "never",
		mcp: {
			disabled: true,
		},
	},
});

server.register(MainRoute);

async function main() {
	try {
		await server.listen({ port: Number(env.PORT), host: `0.0.0.0` });
		console.log(`🔥 HTTP server running on http://localhost:${env.PORT}`);
		console.log(`📚 Docs available at http://localhost:${env.PORT}/docs`);
	} catch (error) {
		server.log.error(error, `Falha ao iniciar o servidor:`);
		process.exit(1);
	}
}

main();
