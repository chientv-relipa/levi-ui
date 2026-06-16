// Browser-side encryption for the action payload — a byte-for-byte mirror of the canonical
// protocol crypto in sui-contract/sdk/crypto (action-payload / commitment / encrypt). Inlined
// so the UI is self-contained and uses the same @noble + @mysten deps. The wire format is a
// fixed protocol contract the relayer decrypts against:
//   payload      = ephemeralPublicKey(32) || nonce(12) || ciphertext
//   commitment   = blake3(plaintext)
//   ActionPayload = BCS struct { prompt: string, tx: vector<u8> }

import { bcs } from "@mysten/sui/bcs";
import { x25519 } from "@noble/curves/ed25519";
import { chacha20poly1305 } from "@noble/ciphers/chacha";
import { blake3 } from "@noble/hashes/blake3";

export { fromBase64, toBase64 } from "@mysten/sui/utils";

const X25519_KEY_LENGTH = 32;
const NONCE_LENGTH = 12;

const ActionPayloadSchema = bcs.struct("ActionPayload", {
  prompt: bcs.string(),
  tx: bcs.vector(bcs.u8()),
});

export function encodeActionPayload(input: { prompt: string; tx: Uint8Array }): Uint8Array {
  return ActionPayloadSchema.serialize({
    prompt: input.prompt,
    tx: Array.from(input.tx),
  }).toBytes();
}

export function commitmentHash(plaintext: Uint8Array): Uint8Array {
  return blake3(plaintext);
}

/** x25519 ECDH + ChaCha20-Poly1305 → the envelope bytes the relayer can decrypt. */
export function encryptForRelayer(plaintext: Uint8Array, relayerPublicKey: Uint8Array): Uint8Array {
  if (relayerPublicKey.length !== X25519_KEY_LENGTH) {
    throw new Error(`relayer public key must be ${X25519_KEY_LENGTH} bytes, got ${relayerPublicKey.length}`);
  }
  const ephemeralSecretKey = x25519.utils.randomSecretKey();
  const ephemeralPublicKey = x25519.getPublicKey(ephemeralSecretKey);
  const sharedSecret = x25519.getSharedSecret(ephemeralSecretKey, relayerPublicKey);

  const nonce = crypto.getRandomValues(new Uint8Array(NONCE_LENGTH));
  const ciphertext = chacha20poly1305(sharedSecret, nonce).encrypt(plaintext);

  const payload = new Uint8Array(ephemeralPublicKey.length + nonce.length + ciphertext.length);
  payload.set(ephemeralPublicKey, 0);
  payload.set(nonce, ephemeralPublicKey.length);
  payload.set(ciphertext, ephemeralPublicKey.length + nonce.length);
  return payload;
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/^0x/, "");
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}
