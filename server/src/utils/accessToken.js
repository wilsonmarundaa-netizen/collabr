import { createHmac, timingSafeEqual } from "node:crypto";

function encodeSegment(value) {
    return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function sign(input, secret) {
    return createHmac("sha256", secret).update(input).digest("base64url");
}

export function createAccessToken(user, lifetimeSeconds = 3600) {
    const secret = process.env.ACCESS_TOKEN_SECRET;

    if (!secret) {
        throw new Error("ACCESS_TOKEN_SECRET is not configured");
    }

    const now = Math.floor(Date.now() / 1000);
    const header = encodeSegment({ alg: "HS256", typ: "JWT" });
    const payload = encodeSegment({
        user: { id: user.id, email: user.email },
        iat: now,
        exp: now + lifetimeSeconds
    });
    const content = `${header}.${payload}`;

    return `${content}.${sign(content, secret)}`;
}

export function verifyAccessToken(token, secret = process.env.ACCESS_TOKEN_SECRET) {
    if (!secret) {
        throw new Error("ACCESS_TOKEN_SECRET is not configured");
    }

    const parts = token.split(".");
    if (parts.length !== 3) {
        throw new Error("Invalid token");
    }

    const [headerPart, payloadPart, signaturePart] = parts;
    const expectedSignature = Buffer.from(sign(`${headerPart}.${payloadPart}`, secret));
    const receivedSignature = Buffer.from(signaturePart);

    if (
        receivedSignature.length !== expectedSignature.length ||
        !timingSafeEqual(receivedSignature, expectedSignature)
    ) {
        throw new Error("Invalid token signature");
    }

    const header = JSON.parse(Buffer.from(headerPart, "base64url").toString("utf8"));
    const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));

    if (header.alg !== "HS256" || !payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) {
        throw new Error("Expired or invalid token");
    }

    return payload;
}
