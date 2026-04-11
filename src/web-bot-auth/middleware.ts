import type { MiddlewareHandler } from "hono";

export interface WebBotAuthOptions {
  require: boolean;
}

export interface WebBotAuthCaller {
  signatureAgent: string;
  signature: string;
  signatureInput: string;
}

declare module "hono" {
  interface ContextVariableMap {
    webBotAuthCaller?: WebBotAuthCaller;
  }
}

export function webBotAuth(options: WebBotAuthOptions): MiddlewareHandler {
  return async (c, next) => {
    const signature = c.req.header("Signature");
    const signatureInput = c.req.header("Signature-Input");
    const signatureAgent = c.req.header("Signature-Agent");

    if (!signature || !signatureInput || !signatureAgent) {
      if (options.require) {
        return c.json(
          { error: "Web Bot Auth signature headers required (RFC 9421 + draft-meunier-web-bot-auth-architecture)" },
          401
        );
      }
      return next();
    }

    // Plan 2 v1: shape recognition only. Full crypto verification (fetch JWKS
    // from signatureAgent + /.well-known/web-bot-auth, parse Signature-Input
    // per RFC 9421, verify the cryptographic signature) is the follow-up patch.
    // The middleware sets the caller identity so downstream handlers can rely
    // on the contract today and the verification implementation lands later
    // without breaking the API.
    c.set("webBotAuthCaller", { signatureAgent, signature, signatureInput });
    await next();
  };
}
