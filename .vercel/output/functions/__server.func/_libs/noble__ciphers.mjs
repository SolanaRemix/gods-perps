// node_modules/@noble/ciphers/utils.js
/*! noble-ciphers - MIT License (c) 2023 Paul Miller (paulmillr.com) */
/**
* Checks if something is Uint8Array. Be careful: nodejs Buffer will return true.
* @param a - Value to inspect.
* @returns `true` when the value is a Uint8Array view, including Node's `Buffer`.
* @example
* Guards a value before treating it as raw key material.
*
* ```ts
* isBytes(new Uint8Array());
* ```
*/
function isBytes(a) {
	return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
var atitle = (title) => title ? `"${title}" ` : "";
/**
* Asserts something is boolean.
* @param value - Value to validate.
* @returns The validated boolean.
* @throws On wrong argument types. {@link TypeError}
* @example
* Validates a boolean option before branching on it.
*
* ```ts
* abool(true);
* ```
*/
function abool(value, title = "") {
	if (typeof value !== "boolean") throw new TypeError(atitle(title) + "expected boolean, got type=" + typeof value);
	return value;
}
/**
* Asserts something is a non-negative safe integer.
* @param n - Value to validate.
* @returns The validated number.
* @throws On wrong argument types. {@link TypeError}
* @throws On wrong argument ranges or values. {@link RangeError}
* @example
* Validates a non-negative length or counter.
*
* ```ts
* anumber(1);
* ```
*/
function anumber(n, title = "") {
	if (typeof n !== "number") throw new TypeError(atitle(title) + "expected number, got " + typeof n);
	if (!Number.isSafeInteger(n) || n < 0) throw new RangeError(atitle(title) + "expected integer >= 0, got " + n);
	return n;
}
/**
* Asserts something is Uint8Array.
* @param value - Value to validate.
* @param length - Expected byte length.
* @param title - Optional label used in error messages.
* @returns The validated byte array.
* On Node, `Buffer` is accepted too because it is a Uint8Array view.
* @throws On wrong argument types. {@link TypeError}
* @throws On wrong argument lengths. {@link RangeError}
* @example
* Validates a fixed-length nonce or key buffer.
*
* ```ts
* abytes(new Uint8Array([1, 2]), 2);
* ```
*/
function abytes(value, length, title = "") {
	if (isBytes(value) && (length === void 0 || value.length === length)) return value;
	if (length !== void 0) anumber(length, "length");
	const bytes = isBytes(value);
	const ofLen = length !== void 0 ? ` of length ${length}` : "";
	const got = bytes ? `length=${value.length}` : `type=${typeof value}`;
	const message = atitle(title) + "expected Uint8Array" + ofLen + ", got " + got;
	if (!bytes) throw new TypeError(message);
	throw new RangeError(message);
}
/**
* Casts a typed-array view to Uint32Array.
* @param arr - Typed-array view to reinterpret.
* @returns Uint32Array view over the same bytes. Callers are expected to provide a
* 4-byte-aligned offset; trailing `1..3` bytes are silently dropped.
* @example
* Views a byte buffer as 32-bit words for block processing.
*
* ```ts
* u32(new Uint8Array(4));
* ```
*/
function u32(arr) {
	return new Uint32Array(arr.buffer, arr.byteOffset, Math.floor(arr.byteLength / 4));
}
/**
* Whether the current platform is little-endian.
* Most are; some IBM systems are not.
*/
var isLE = /* @__PURE__ */ (() => new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68)();
/**
* Reverses byte order of one 32-bit word.
* @param word - Unsigned 32-bit word to swap.
* @returns The same word with bytes reversed.
* @example
* Swaps a big-endian word into little-endian byte order.
*
* ```ts
* byteSwap(0x11223344);
* ```
*/
function byteSwap(word) {
	return word << 24 & 0xff000000 | word << 8 & 0xff0000 | word >>> 8 & 65280 | word >>> 24 & 255;
}
/**
* Byte-swaps every word of a Uint32Array in place.
* @param arr - Uint32Array whose words should be swapped.
* @returns The same array after in-place byte swapping.
* @example
* Swaps every 32-bit word in a word-view buffer.
*
* ```ts
* byteSwap32(new Uint32Array([0x11223344]));
* ```
*/
function byteSwap32(arr) {
	for (let i = 0; i < arr.length; i++) arr[i] = byteSwap(arr[i]);
	return arr;
}
/**
* Normalizes a Uint32Array view to the little-endian representation expected by cipher cores.
* @param u - Word view to normalize in place.
* @returns Little-endian normalized word view.
* @example
* Normalizes a word-view buffer before block processing.
*
* ```ts
* swap32IfBE(new Uint32Array([0x11223344]));
* ```
*/
var swap32IfBE = isLE ? (u) => u : byteSwap32;
var hasHexBuiltin = /* @__PURE__ */ (() => typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function")();
var hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
/**
* Convert byte array to hex string. Uses built-in function, when available.
* @param bytes - Bytes to encode.
* @returns Lowercase hexadecimal string.
* @throws On wrong argument types. {@link TypeError}
* @example
* Formats ciphertext bytes for logs or test vectors.
*
* ```ts
* bytesToHex(Uint8Array.from([0xca, 0xfe, 0x01, 0x23])); // 'cafe0123'
* ```
*/
function bytesToHex(bytes) {
	abytes(bytes);
	if (hasHexBuiltin) return bytes.toHex();
	const batch = [];
	let hex = "";
	for (const byte of bytes) {
		batch.push(hexes[byte]);
		if (batch.length === 4096) {
			hex += batch.join("");
			batch.length = 0;
		}
	}
	return hex + batch.join("");
}
function asciiToBase16(ch) {
	return ch >= 48 && ch <= 57 ? ch - 48 : ch >= 65 && ch <= 70 ? ch - 55 : ch >= 97 && ch <= 102 ? ch - 87 : void 0;
}
/**
* Convert hex string to byte array. Uses built-in function, when available.
* @param hex - hexadecimal string to decode
* @returns Decoded bytes.
* @throws On wrong argument types. {@link TypeError}
* @throws On wrong argument ranges or values. {@link RangeError}
* @example
* Decode lowercase hexadecimal into bytes.
* ```ts
* hexToBytes('cafe0123'); // Uint8Array.from([0xca, 0xfe, 0x01, 0x23])
* ```
*/
function hexToBytes(hex) {
	if (typeof hex !== "string") throw new TypeError("hex string expected, got " + typeof hex);
	if (hasHexBuiltin) try {
		return Uint8Array.fromHex(hex);
	} catch (error) {
		if (error instanceof SyntaxError) throw new RangeError(error.message);
		throw error;
	}
	const hl = hex.length;
	const al = hl / 2;
	if (hl % 2) throw new RangeError("hex string expected, got unpadded hex of length " + hl);
	const array = new Uint8Array(al);
	for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
		const n1 = asciiToBase16(hex.charCodeAt(hi));
		const n2 = asciiToBase16(hex.charCodeAt(hi + 1));
		if (n1 === void 0 || n2 === void 0) {
			const char = hex[hi] + hex[hi + 1];
			throw new RangeError("hex string expected, got non-hex character \"" + char + "\" at index " + hi);
		}
		array[ai] = n1 * 16 + n2;
	}
	return array;
}
/**
* Converts string to bytes using UTF8 encoding.
* @param str - String to encode.
* @returns UTF-8 bytes in a detached fresh Uint8Array copy.
* @throws On wrong argument types. {@link TypeError}
* @example
* Encodes application text before encryption or MACing.
*
* ```ts
* utf8ToBytes('abc'); // new Uint8Array([97, 98, 99])
* ```
*/
function utf8ToBytes(str) {
	if (typeof str !== "string") throw new TypeError("string expected");
	return new Uint8Array(new TextEncoder().encode(str));
}
/**
* Checks if two U8A use same underlying buffer and overlaps.
* This is invalid and can corrupt data.
* @param a - First byte view.
* @param b - Second byte view.
* @returns `true` when the views overlap in memory.
* @example
* Detects whether two slices alias the same backing buffer.
*
* ```ts
* overlapBytes(new Uint8Array(4), new Uint8Array(4));
* ```
*/
function overlapBytes(a, b) {
	if (!a.byteLength || !b.byteLength) return false;
	return a.buffer === b.buffer && a.byteOffset < b.byteOffset + b.byteLength && b.byteOffset < a.byteOffset + a.byteLength;
}
/**
* Copies several Uint8Arrays into one.
* @param arrays - Byte arrays to concatenate.
* @returns Combined byte array.
* @throws On wrong argument types inside the byte-array list. {@link TypeError}
* @example
* Builds a `nonce || ciphertext` style buffer.
*
* ```ts
* concatBytes(new Uint8Array([1]), new Uint8Array([2]));
* ```
*/
function concatBytes(...arrays) {
	let sum = 0;
	for (let i = 0; i < arrays.length; i++) {
		const a = arrays[i];
		abytes(a);
		sum += a.length;
	}
	const res = new Uint8Array(sum);
	for (let i = 0, pad = 0; i < arrays.length; i++) {
		const a = arrays[i];
		res.set(a, pad);
		pad += a.length;
	}
	return res;
}
/**
* Compares two byte arrays in kinda constant time once lengths already match.
* @param a - First byte array.
* @param b - Second byte array.
* @returns `true` when the arrays contain the same bytes. Different lengths still return early.
* @example
* Compares an expected authentication tag with the received one.
*
* ```ts
* equalBytes(new Uint8Array([1]), new Uint8Array([1]));
* ```
*/
function equalBytes(a, b) {
	a = abytes(a);
	b = abytes(b);
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
	return diff === 0;
}
/**
* Rejects byte arguments that a cipher constructor would otherwise leave unauthenticated.
* @param args - Constructor arguments to inspect.
* @param withAAD - Whether the constructor accepts a single AAD argument.
* @param start - Index of the first unused argument.
* @throws If any unused argument is a byte array. {@link TypeError}
* @example
* Check for unexpected AAD after the nonce of a stream cipher.
* ```ts
* import { _checkExtraAAD } from '@noble/ciphers/utils.js';
* const nonce = new Uint8Array(12);
* _checkExtraAAD([nonce], false, 1);
* ```
*/
function _checkExtraAAD(args, withAAD, start = 0) {
	for (let i = start; i < args.length; i++) if (isBytes(args[i])) throw new TypeError(withAAD ? "AAD expected as a single argument" : "AAD not supported");
}
function _consumeEncryption(consumed) {
	if (!consumed) return true;
	const error = /* @__PURE__ */ new Error("cannot encrypt() twice with same key + nonce");
	Object.defineProperty(error, "code", { value: "ERR_CIPHER_ENCRYPT_TWICE" });
	throw error;
}
/**
* Wraps a cipher: validates args, ensures encrypt() can only be called once.
* Used internally by the exported cipher constructors.
* Output-buffer support is inferred from the wrapped `encrypt` / `decrypt`
* arity (`fn.length === 2`), so wrapped output-capable methods must use a normal
* second parameter, not a default/rest parameter. AAD support is explicit in
* `params.withAAD`; optional AAD starts after the nonce slot when one is present.
* @__NO_SIDE_EFFECTS__
* @param params - Static cipher metadata. See {@link CipherParams}.
* @param constructor - Cipher constructor.
* @returns Wrapped constructor with validation.
*/
var wrapCipher = (params, constructor) => {
	function wrappedCipher(key, ...args) {
		abytes(key, void 0, "key");
		if (params.nonceLength !== void 0) {
			const nonce = args[0];
			abytes(nonce, params.varSizeNonce ? void 0 : params.nonceLength, "nonce");
			args[0] = copyBytes(nonce);
		}
		const tagl = params.tagLength;
		const aadStart = params.nonceLength !== void 0 ? 1 : 0;
		if (!params.withAAD) _checkExtraAAD(args, false, aadStart);
		if (params.withAAD && args[aadStart] !== void 0) abytes(args[aadStart], void 0, "AAD");
		const cipher = constructor(key, ...args);
		const checkOutput = (fnLength, output) => {
			if (output !== void 0) {
				if (fnLength !== 2) throw new TypeError("cipher output not supported");
				abytes(output, void 0, "output");
			}
		};
		let consumed = false;
		return {
			encrypt(data, output) {
				consumed = _consumeEncryption(consumed);
				abytes(data, void 0, "data");
				checkOutput(cipher.encrypt.length, output);
				return cipher.encrypt(data, output);
			},
			decrypt(data, output) {
				abytes(data, void 0, "data");
				if (tagl && data.length < tagl) throw new Error("\"ciphertext\" expected length >= tagLength=" + tagl);
				checkOutput(cipher.decrypt.length, output);
				return cipher.decrypt(data, output);
			}
		};
	}
	Object.assign(wrappedCipher, params);
	return wrappedCipher;
};
/**
* By default, returns u8a of length.
* When out is available, it checks it for validity and uses it.
* @param expectedLength - Required output length.
* @param out - Optional destination buffer.
* @param onlyAligned - Whether `out` must be 4-byte aligned.
* @returns Output buffer ready for writing.
* @throws On wrong argument types. {@link TypeError}
* @throws If the provided output buffer has the wrong size. {@link RangeError}
* @throws If the provided output buffer has the wrong alignment. {@link Error}
* @example
* Reuses a caller-provided output buffer when lengths match.
*
* ```ts
* getOutput(16, new Uint8Array(16));
* ```
*/
function getOutput(expectedLength, out, onlyAligned = true) {
	anumber(expectedLength, "expectedLength");
	abool(onlyAligned, "onlyAligned");
	if (out === void 0) return new Uint8Array(expectedLength);
	abytes(out, expectedLength, "output");
	if (onlyAligned && !isAligned32(out)) throw new Error("invalid output, must be aligned");
	return out;
}
/**
* Checks whether a byte array is aligned to a 4-byte offset.
* @param bytes - Byte array to inspect.
* @returns `true` when the view is 4-byte aligned.
* @example
* Checks whether a buffer can be safely viewed as Uint32Array.
*
* ```ts
* isAligned32(new Uint8Array(4));
* ```
*/
function isAligned32(bytes) {
	return bytes.byteOffset % 4 === 0;
}
/**
* Copies bytes into a new Uint8Array.
* @param bytes - Bytes to copy.
* @returns Copied byte array.
* @throws On wrong argument types. {@link TypeError}
* @example
* Copies input into an aligned Uint8Array before block processing.
*
* ```ts
* copyBytes(new Uint8Array([1, 2]));
* ```
*/
function copyBytes(bytes) {
	abytes(bytes);
	const res = new Uint8Array(bytes.length);
	res.set(bytes);
	return res;
}
/**
* Cryptographically secure PRNG backed by `crypto.getRandomValues`.
* @param bytesLength - number of random bytes to generate
* @returns Random bytes.
* The platform `getRandomValues()` implementation still defines any
* single-call length cap, and this helper rejects oversize requests
* with a stable library `RangeError` instead of host-specific errors.
* @throws On wrong argument types. {@link TypeError}
* @throws On wrong argument ranges or values. {@link RangeError}
* @throws If the current runtime does not provide `crypto.getRandomValues`. {@link Error}
* @example
* Generate a fresh random key or nonce.
* ```ts
* const key = randomBytes(16);
* ```
*/
function randomBytes(bytesLength = 32) {
	anumber(bytesLength, "bytesLength");
	const cr = typeof globalThis === "object" ? globalThis.crypto : null;
	if (typeof cr?.getRandomValues !== "function") throw new Error("crypto.getRandomValues must be defined");
	if (bytesLength > 65536) throw new RangeError(`"bytesLength" expected <= 65536, got ${bytesLength}`);
	return cr.getRandomValues(new Uint8Array(bytesLength));
}
/**
* Uses CSPRNG for nonce, nonce injected in ciphertext.
* For `encrypt`, a `nonceBytes`-length buffer is fetched from CSPRNG and
* prepended to encrypted ciphertext. For `decrypt`, first `nonceBytes` of ciphertext
* are treated as nonce. The wrapper always allocates a fresh `nonce || ciphertext`
* buffer on encrypt and intentionally does not support caller-provided destination buffers.
* Too-short decrypt inputs are split into short/empty nonce views and then delegated
* to the wrapped cipher instead of being rejected here first.
*
* NOTE: Under the same key, using random nonces (e.g. `managedNonce`) with AES-GCM and ChaCha
* should be limited to `2**23` (8M) messages to get a collision chance of
* `2**-50`. Stretching to `2**32` (4B) messages would raise that chance to
* `2**-33`, still negligible but creeping up.
* @param fn - Cipher constructor that expects a nonce.
* @param randomBytes_ - Random-byte source used for nonce generation.
* @returns Cipher constructor that prepends the nonce to ciphertext.
* @throws On wrong argument types. {@link TypeError}
* @throws On invalid nonce lengths observed at wrapper construction or use. {@link RangeError}
* @example
* Prepends a fresh random nonce to every ciphertext.
*
* ```ts
* import { gcm } from '@noble/ciphers/aes.js';
* import { managedNonce, randomBytes } from '@noble/ciphers/utils.js';
* const wrapped = managedNonce(gcm);
* const key = randomBytes(16);
* const ciphertext = wrapped(key).encrypt(new Uint8Array([1, 2, 3]));
* wrapped(key).decrypt(ciphertext);
* ```
*/
function managedNonce(fn, randomBytes_ = randomBytes) {
	if (typeof fn !== "function") throw new TypeError("\"fn\" expected cipher constructor, got type=" + typeof fn);
	if (typeof randomBytes_ !== "function") throw new TypeError("\"randomBytes_\" expected function, got type=" + typeof randomBytes_);
	const { nonceLength } = fn;
	anumber(nonceLength, "fn.nonceLength");
	const addNonce = (nonce, ciphertext, plaintext) => {
		const out = concatBytes(nonce, ciphertext);
		if (!overlapBytes(plaintext, ciphertext)) ciphertext.fill(0);
		return out;
	};
	const res = ((key, ...args) => ({
		encrypt(plaintext, output = void 0) {
			abytes(plaintext, void 0, "data");
			if (output !== void 0) throw new TypeError("cipher output not supported");
			const nonce = randomBytes_(nonceLength);
			const encrypted = fn(key, nonce, ...args).encrypt(plaintext);
			if (encrypted instanceof Promise) return encrypted.then((ct) => addNonce(nonce, ct, plaintext));
			return addNonce(nonce, encrypted, plaintext);
		},
		decrypt(ciphertext, output = void 0) {
			abytes(ciphertext, void 0, "data");
			if (output !== void 0) throw new TypeError("cipher output not supported");
			const nonce = ciphertext.subarray(0, nonceLength);
			const decrypted = ciphertext.subarray(nonceLength);
			return fn(key, nonce, ...args).decrypt(decrypted);
		}
	}));
	if ("blockSize" in fn) res.blockSize = fn.blockSize;
	if ("tagLength" in fn) res.tagLength = fn.tagLength;
	if ("withAAD" in fn) res.withAAD = fn.withAAD;
	return res;
}
// node_modules/@noble/ciphers/_arx.js
/**
* Basic utils for ARX (add-rotate-xor) salsa and chacha ciphers.

RFC8439 requires multi-step cipher stream, where
authKey starts with counter: 0, actual msg with counter: 1.

For this, we need a way to re-use nonce / counter:

const counter = new Uint8Array(4);
chacha(..., counter, ...); // counter is now 1
chacha(..., counter, ...); // counter is now 2

This is complicated:

- 32-bit counters are enough, no need for 64-bit: max ArrayBuffer size in JS is 4GB
- Original papers don't allow mutating counters
- Counter overflow is undefined [^1]
- Idea A: allow providing (nonce | counter) instead of just nonce, re-use it
- Caveat: Cannot be re-used through all cases:
- * chacha has (counter | nonce)
- * xchacha has (nonce16 | counter | nonce16)
- Idea B: separate nonce / counter and provide separate API for counter re-use
- Caveat: there are different counter sizes depending on an algorithm.
- salsa & chacha also differ in structures of key & sigma:
salsa20:      s[0] | k(4) | s[1] | nonce(2) | cnt(2) | s[2] | k(4) | s[3]
chacha:       s(4) | k(8) | cnt(1) | nonce(3)
chacha20orig: s(4) | k(8) | cnt(2) | nonce(2)
- Idea C: helper method such as `setSalsaState(key, nonce, sigma, data)`
- Caveat: we can't re-use counter array

xchacha uses the subkey and remaining 8 byte nonce with ChaCha20 as normal
(prefixed by 4 NUL bytes, since RFC8439 specifies a 12-byte nonce).
Counter overflow is undefined; see {@link https://mailarchive.ietf.org/arch/msg/cfrg/gsOnTJzcbgG6OqD8Sc0GO5aR_tU/ | the CFRG thread}.
Current noble policy is strict non-wrap for the shared 32-bit counter path:
exported ARX ciphers reject initial `0xffffffff` and stop before any implicit
wrap back to zero.
See {@link https://datatracker.ietf.org/doc/html/draft-irtf-cfrg-xchacha#appendix-A.2 | the XChaCha appendix} for the extended-nonce construction.

* @module
*/
/**
* Rotates a 32-bit word left.
* @param a - Input word.
* @param b - Rotation count in bits.
* @returns Rotated 32-bit word.
* @example
* Moves the top byte of `0x12345678` into the low byte position.
* ```ts
* rotl(0x12345678, 8);
* ```
*/
function rotl(a, b) {
	return a << b | a >>> 32 - b;
}
/**
* Allocates or validates output before an ARX AEAD writes to it.
* @param length - Required workspace length, including any scratch prefix.
* @param output - Optional caller-owned destination.
* @param key - Key used by the stream cipher.
* @param nonce - Nonce used by the stream cipher.
* @param AAD - Associated data when authentication reads it after the first write.
* @returns The workspace for this operation.
* @throws If the destination overlaps an input still in use. {@link RangeError}
* @example
* Allocate space for a 16-byte ciphertext and a 16-byte tag.
* ```ts
* import { _getPoly1305Output } from '@noble/ciphers/_arx.js';
* const out = _getPoly1305Output(32, undefined, new Uint8Array(32), new Uint8Array(12));
* ```
*/
function _getPoly1305Output(length, output, key, nonce, AAD) {
	const out = getOutput(length, output, false);
	if (output && (overlapBytes(out, key) || overlapBytes(out, nonce))) throw new RangeError("output overlapping key or nonce is not supported");
	if (output && AAD && overlapBytes(out, AAD)) throw new RangeError("output overlapping AAD is not supported");
	return out;
}
// node_modules/@noble/ciphers/_poly1305.js
var TWO_22 = 4194304;
var INV_22 = 1 / 4194304;
var INV_32 = 1 / 4294967296;
function polyCarryFold(st, off) {
	let c = 0;
	for (let i = 0; i < 5; i++) {
		const v = st[off + i] + c;
		c = Math.floor(v * INV_22);
		st[off + i] = v - c * TWO_22;
	}
	let h5 = st[off + 5] + c;
	c = Math.floor(h5 / 1048576);
	st[off + 5] = h5 - c * 1048576;
	let h0 = st[off] + c * 5;
	c = Math.floor(h0 * INV_22);
	st[off] = h0 - c * TWO_22;
	for (let i = 1; i < 5; i++) {
		const v = st[off + i] + c;
		c = v >>> 22;
		st[off + i] = v & 4194303;
	}
	h5 = st[off + 5] + c;
	c = h5 >>> 20;
	st[off + 5] = h5 & 0xfffff;
	h0 = st[off] + c * 5;
	c = h0 >>> 22;
	st[off] = h0 & 4194303;
	st[off + 1] += c;
}
/**
* Computes `r^2 mod (2^130 - 5)` into `st[12..17]` from `r` in `st[6..11]`.
* @param st - 18-element Float64Array holding `[h0..h5, r0..r5, r2_0..r2_5]`.
*/
function _polyInitR2(st) {
	const r0 = st[6];
	const r1 = st[7];
	const r2 = st[8];
	const r3 = st[9];
	const r4 = st[10];
	const r5 = st[11];
	const s1 = 20 * r1;
	const s2 = 20 * r2;
	const s3 = 20 * r3;
	const s4 = 20 * r4;
	const s5 = 20 * r5;
	st[12] = r0 * r0 + r1 * s5 + r2 * s4 + r3 * s3 + r4 * s2 + r5 * s1;
	st[13] = r0 * r1 + r1 * r0 + r2 * s5 + r3 * s4 + r4 * s3 + r5 * s2;
	st[14] = r0 * r2 + r1 * r1 + r2 * r0 + r3 * s5 + r4 * s4 + r5 * s3;
	st[15] = r0 * r3 + r1 * r2 + r2 * r1 + r3 * r0 + r4 * s5 + r5 * s4;
	st[16] = r0 * r4 + r1 * r3 + r2 * r2 + r3 * r1 + r4 * r0 + r5 * s5;
	st[17] = r0 * r5 + r1 * r4 + r2 * r3 + r3 * r2 + r4 * r1 + r5 * r0;
	polyCarryFold(st, 12);
}
/**
* Processes an even number of full 16-byte blocks in pairs using `(r, r^2)` modulo `2^132 - 20`.
* @param st - 18-element Poly1305 state with `r^2` initialized in `st[12..17]`.
* @param m32 - Little-endian 32-bit word view of full input blocks.
* @param n32 - Number of 32-bit words to process (must be a multiple of 8).
*/
function _polyBlocks2Way(st, m32, n32) {
	let h0 = st[0];
	let h1 = st[1];
	let h2 = st[2];
	let h3 = st[3];
	let h4 = st[4];
	let h5 = st[5];
	const r0 = st[6];
	const r1 = st[7];
	const r2 = st[8];
	const r3 = st[9];
	const r4 = st[10];
	const r5 = st[11];
	const q0 = st[12];
	const q1 = st[13];
	const q2 = st[14];
	const q3 = st[15];
	const q4 = st[16];
	const q5 = st[17];
	const s1 = 20 * r1;
	const s2 = 20 * r2;
	const s3 = 20 * r3;
	const s4 = 20 * r4;
	const s5 = 20 * r5;
	const p1 = 20 * q1;
	const p2 = 20 * q2;
	const p3 = 20 * q3;
	const p4 = 20 * q4;
	const p5 = 20 * q5;
	for (let i = 0; i < n32; i += 8) {
		const a0 = m32[i];
		const a1 = m32[i + 1];
		const a2 = m32[i + 2];
		const a3 = m32[i + 3];
		const b0 = m32[i + 4];
		const b1 = m32[i + 5];
		const b2 = m32[i + 6];
		const b3 = m32[i + 7];
		h0 += a0 & 4194303;
		h1 += (a0 >>> 22 | a1 << 10) & 4194303;
		h2 += (a1 >>> 12 | a2 << 20) & 4194303;
		h3 += a2 >>> 2 & 4194303;
		h4 += (a2 >>> 24 | a3 << 8) & 4194303;
		h5 += a3 >>> 14 | 262144;
		const m0 = b0 & 4194303;
		const m1 = (b0 >>> 22 | b1 << 10) & 4194303;
		const m2 = (b1 >>> 12 | b2 << 20) & 4194303;
		const m3 = b2 >>> 2 & 4194303;
		const m4 = (b2 >>> 24 | b3 << 8) & 4194303;
		const m5 = b3 >>> 14 | 262144;
		const d0 = h0 * q0 + h1 * p5 + h2 * p4 + h3 * p3 + h4 * p2 + h5 * p1 + m0 * r0 + m1 * s5 + m2 * s4 + m3 * s3 + m4 * s2 + m5 * s1;
		const d1 = h0 * q1 + h1 * q0 + h2 * p5 + h3 * p4 + h4 * p3 + h5 * p2 + m0 * r1 + m1 * r0 + m2 * s5 + m3 * s4 + m4 * s3 + m5 * s2;
		const d2 = h0 * q2 + h1 * q1 + h2 * q0 + h3 * p5 + h4 * p4 + h5 * p3 + m0 * r2 + m1 * r1 + m2 * r0 + m3 * s5 + m4 * s4 + m5 * s3;
		const d3 = h0 * q3 + h1 * q2 + h2 * q1 + h3 * q0 + h4 * p5 + h5 * p4 + m0 * r3 + m1 * r2 + m2 * r1 + m3 * r0 + m4 * s5 + m5 * s4;
		const d4 = h0 * q4 + h1 * q3 + h2 * q2 + h3 * q1 + h4 * q0 + h5 * p5 + m0 * r4 + m1 * r3 + m2 * r2 + m3 * r1 + m4 * r0 + m5 * s5;
		const d5 = h0 * q5 + h1 * q4 + h2 * q3 + h3 * q2 + h4 * q1 + h5 * q0 + m0 * r5 + m1 * r4 + m2 * r3 + m3 * r2 + m4 * r1 + m5 * r0;
		const c0 = d0 * INV_22 | 0;
		const c1 = d1 * INV_22 | 0;
		const c2 = d2 * INV_22 | 0;
		const c3 = d3 * INV_22 | 0;
		const c4 = d4 * INV_22 | 0;
		const c5 = d5 * INV_22 | 0;
		const t0 = (d0 & 4194303) + c5 * 20;
		const t1 = (d1 & 4194303) + c0;
		const t2 = (d2 & 4194303) + c1;
		const t3 = (d3 & 4194303) + c2;
		const t4 = (d4 & 4194303) + c3;
		const t5 = (d5 & 4194303) + c4;
		h0 = (t0 & 4194303) + (t5 >>> 22) * 20;
		h1 = (t1 & 4194303) + (t0 >>> 22);
		h2 = (t2 & 4194303) + (t1 >>> 22);
		h3 = (t3 & 4194303) + (t2 >>> 22);
		h4 = (t4 & 4194303) + (t3 >>> 22);
		h5 = (t5 & 4194303) + (t4 >>> 22);
	}
	st[0] = h0;
	st[1] = h1;
	st[2] = h2;
	st[3] = h3;
	st[4] = h4;
	st[5] = h5;
}
/**
* Absorbs a single 16-byte block given as four little-endian 32-bit words.
* @param st - Poly1305 state holding `[h0..h5, r0..r5, ...]`.
* @param w0 - Word 0 (bytes 0..3).
* @param w1 - Word 1 (bytes 4..7).
* @param w2 - Word 2 (bytes 8..11).
* @param w3 - Word 3 (bytes 12..15).
* @param hibit - High bit (`0x40000` for full 16-byte blocks, `0` for padded final short block).
*/
function _polyStep1(st, w0, w1, w2, w3, hibit = 262144) {
	const r0 = st[6];
	const r1 = st[7];
	const r2 = st[8];
	const r3 = st[9];
	const r4 = st[10];
	const r5 = st[11];
	const s1 = 20 * r1;
	const s2 = 20 * r2;
	const s3 = 20 * r3;
	const s4 = 20 * r4;
	const s5 = 20 * r5;
	const h0 = st[0] + (w0 & 4194303);
	const h1 = st[1] + ((w0 >>> 22 | w1 << 10) & 4194303);
	const h2 = st[2] + ((w1 >>> 12 | w2 << 20) & 4194303);
	const h3 = st[3] + (w2 >>> 2 & 4194303);
	const h4 = st[4] + ((w2 >>> 24 | w3 << 8) & 4194303);
	const h5 = st[5] + (w3 >>> 14 | hibit);
	const d0 = h0 * r0 + h1 * s5 + h2 * s4 + h3 * s3 + h4 * s2 + h5 * s1;
	const d1 = h0 * r1 + h1 * r0 + h2 * s5 + h3 * s4 + h4 * s3 + h5 * s2;
	const d2 = h0 * r2 + h1 * r1 + h2 * r0 + h3 * s5 + h4 * s4 + h5 * s3;
	const d3 = h0 * r3 + h1 * r2 + h2 * r1 + h3 * r0 + h4 * s5 + h5 * s4;
	const d4 = h0 * r4 + h1 * r3 + h2 * r2 + h3 * r1 + h4 * r0 + h5 * s5;
	const d5 = h0 * r5 + h1 * r4 + h2 * r3 + h3 * r2 + h4 * r1 + h5 * r0;
	const c0 = d0 * INV_22 | 0;
	const c1 = d1 * INV_22 | 0;
	const c2 = d2 * INV_22 | 0;
	const c3 = d3 * INV_22 | 0;
	const c4 = d4 * INV_22 | 0;
	const c5 = d5 * INV_22 | 0;
	const t0 = (d0 & 4194303) + c5 * 20;
	const t1 = (d1 & 4194303) + c0;
	const t2 = (d2 & 4194303) + c1;
	const t3 = (d3 & 4194303) + c2;
	const t4 = (d4 & 4194303) + c3;
	const t5 = (d5 & 4194303) + c4;
	st[0] = (t0 & 4194303) + (t5 >>> 22) * 20;
	st[1] = (t1 & 4194303) + (t0 >>> 22);
	st[2] = (t2 & 4194303) + (t1 >>> 22);
	st[3] = (t3 & 4194303) + (t2 >>> 22);
	st[4] = (t4 & 4194303) + (t3 >>> 22);
	st[5] = (t5 & 4194303) + (t4 >>> 22);
}
/**
* Clamps `r` per RFC 8439 §2.5.1, resets accumulator `h = 0`, and optionally precomputes `r^2`.
* @param st - 18-element Poly1305 state buffer.
* @param k0 - Key word 0 (bytes 0..3).
* @param k1 - Key word 1 (bytes 4..7).
* @param k2 - Key word 2 (bytes 8..11).
* @param k3 - Key word 3 (bytes 12..15).
* @param wantR2 - Whether to precompute `r^2` immediately for 2-way block loops.
*/
function _polyInitKey(st, k0, k1, k2, k3, wantR2) {
	k0 &= 0xfffffff;
	k1 &= 0xffffffc;
	k2 &= 0xffffffc;
	k3 &= 0xffffffc;
	st.fill(0, 0, 6);
	st[6] = k0 & 4194303;
	st[7] = (k0 >>> 22 | k1 << 10) & 4194303;
	st[8] = (k1 >>> 12 | k2 << 20) & 4194303;
	st[9] = k2 >>> 2 & 4194303;
	st[10] = (k2 >>> 24 | k3 << 8) & 4194303;
	st[11] = k3 >>> 14;
	if (wantR2) _polyInitR2(st);
}
/**
* Reduces `h` canonically modulo `2^130 - 5`, adds `pad`, and writes the 16-byte tag
* at `out[off..]`.
* @param st - Poly1305 state holding `[h0..h5, ...]`.
* @param pad - Four unsigned 32-bit `s` words (bytes 16..31 of the one-time key).
* @param out - Destination buffer for the 16-byte tag.
* @param off - Byte offset in `out`.
*/
function _polyFinalize(st, pad, out, off) {
	polyCarryFold(st, 0);
	let h0 = st[0];
	let h1 = st[1];
	let h2 = st[2];
	let h3 = st[3];
	let h4 = st[4];
	let h5 = st[5];
	let g0 = h0 + 5;
	let c = g0 >>> 22;
	g0 &= 4194303;
	let g1 = h1 + c;
	c = g1 >>> 22;
	g1 &= 4194303;
	let g2 = h2 + c;
	c = g2 >>> 22;
	g2 &= 4194303;
	let g3 = h3 + c;
	c = g3 >>> 22;
	g3 &= 4194303;
	let g4 = h4 + c;
	c = g4 >>> 22;
	g4 &= 4194303;
	let g5 = h5 + c;
	c = g5 >>> 20;
	g5 &= 0xfffff;
	const mask = -c;
	const nmask = ~mask;
	h0 = h0 & nmask | g0 & mask;
	h1 = h1 & nmask | g1 & mask;
	h2 = h2 & nmask | g2 & mask;
	h3 = h3 & nmask | g3 & mask;
	h4 = h4 & nmask | g4 & mask;
	h5 = h5 & nmask | g5 & mask;
	let f = 0;
	for (let i = 0; i < 4; i++) {
		f = (i === 0 ? (h0 | h1 << 22) >>> 0 : i === 1 ? (h1 >>> 10 | h2 << 12) >>> 0 : i === 2 ? (h2 >>> 20 | h3 << 2 | h4 << 24) >>> 0 : (h4 >>> 8 | h5 << 14) >>> 0) + pad[i] + Math.floor(f * INV_32);
		const w = f | 0;
		out[off + i * 4] = w;
		out[off + i * 4 + 1] = w >>> 8;
		out[off + i * 4 + 2] = w >>> 16;
		out[off + i * 4 + 3] = w >>> 24;
	}
}
// node_modules/@noble/ciphers/chacha.js
/**
* ChaCha stream cipher, released
* in 2008. Developed after Salsa20, ChaCha aims to increase diffusion per round.
* It was standardized in
* {@link https://www.rfc-editor.org/rfc/rfc8439 | RFC 8439} and
* is now used in TLS 1.3.
*
* {@link https://datatracker.ietf.org/doc/html/draft-irtf-cfrg-xchacha | XChaCha20}
* extended-nonce variant is also provided. Similar to XSalsa, it's safe to use with
* randomly-generated nonces.
*
* Check out
* {@link http://cr.yp.to/chacha/chacha-20080128.pdf | PDF},
* {@link https://en.wikipedia.org/wiki/Salsa20 | wiki}, and
* {@link https://cr.yp.to/chacha.html | website}.
*
* @module
*/
/**
* ChaCha core function. Uses an unrolled loop (chachaCore, hchacha) - 4x
* faster than a simple loop, but larger & harder to read. A simple-loop
* reference version lives in `test/misc/micro-ciphers.ts`;
* `test/arx.test.ts` keeps the two aligned.
* The specific implementation is selected in `createCipher` below.
*/
/** RFC 8439 §2.3 block core for `state = constants | key | counter | nonce`. */
function chachaCore(s, k, n, out, cnt, rounds = 20) {
	let y00 = s[0], y01 = s[1], y02 = s[2], y03 = s[3], y04 = k[0], y05 = k[1], y06 = k[2], y07 = k[3], y08 = k[4], y09 = k[5], y10 = k[6], y11 = k[7], y12 = cnt, y13 = n[0], y14 = n[1], y15 = n[2];
	let x00 = y00, x01 = y01, x02 = y02, x03 = y03, x04 = y04, x05 = y05, x06 = y06, x07 = y07, x08 = y08, x09 = y09, x10 = y10, x11 = y11, x12 = y12, x13 = y13, x14 = y14, x15 = y15;
	for (let r = 0; r < rounds; r += 2) {
		x00 = x00 + x04 | 0;
		x12 = rotl(x12 ^ x00, 16);
		x08 = x08 + x12 | 0;
		x04 = rotl(x04 ^ x08, 12);
		x00 = x00 + x04 | 0;
		x12 = rotl(x12 ^ x00, 8);
		x08 = x08 + x12 | 0;
		x04 = rotl(x04 ^ x08, 7);
		x01 = x01 + x05 | 0;
		x13 = rotl(x13 ^ x01, 16);
		x09 = x09 + x13 | 0;
		x05 = rotl(x05 ^ x09, 12);
		x01 = x01 + x05 | 0;
		x13 = rotl(x13 ^ x01, 8);
		x09 = x09 + x13 | 0;
		x05 = rotl(x05 ^ x09, 7);
		x02 = x02 + x06 | 0;
		x14 = rotl(x14 ^ x02, 16);
		x10 = x10 + x14 | 0;
		x06 = rotl(x06 ^ x10, 12);
		x02 = x02 + x06 | 0;
		x14 = rotl(x14 ^ x02, 8);
		x10 = x10 + x14 | 0;
		x06 = rotl(x06 ^ x10, 7);
		x03 = x03 + x07 | 0;
		x15 = rotl(x15 ^ x03, 16);
		x11 = x11 + x15 | 0;
		x07 = rotl(x07 ^ x11, 12);
		x03 = x03 + x07 | 0;
		x15 = rotl(x15 ^ x03, 8);
		x11 = x11 + x15 | 0;
		x07 = rotl(x07 ^ x11, 7);
		x00 = x00 + x05 | 0;
		x15 = rotl(x15 ^ x00, 16);
		x10 = x10 + x15 | 0;
		x05 = rotl(x05 ^ x10, 12);
		x00 = x00 + x05 | 0;
		x15 = rotl(x15 ^ x00, 8);
		x10 = x10 + x15 | 0;
		x05 = rotl(x05 ^ x10, 7);
		x01 = x01 + x06 | 0;
		x12 = rotl(x12 ^ x01, 16);
		x11 = x11 + x12 | 0;
		x06 = rotl(x06 ^ x11, 12);
		x01 = x01 + x06 | 0;
		x12 = rotl(x12 ^ x01, 8);
		x11 = x11 + x12 | 0;
		x06 = rotl(x06 ^ x11, 7);
		x02 = x02 + x07 | 0;
		x13 = rotl(x13 ^ x02, 16);
		x08 = x08 + x13 | 0;
		x07 = rotl(x07 ^ x08, 12);
		x02 = x02 + x07 | 0;
		x13 = rotl(x13 ^ x02, 8);
		x08 = x08 + x13 | 0;
		x07 = rotl(x07 ^ x08, 7);
		x03 = x03 + x04 | 0;
		x14 = rotl(x14 ^ x03, 16);
		x09 = x09 + x14 | 0;
		x04 = rotl(x04 ^ x09, 12);
		x03 = x03 + x04 | 0;
		x14 = rotl(x14 ^ x03, 8);
		x09 = x09 + x14 | 0;
		x04 = rotl(x04 ^ x09, 7);
	}
	let oi = 0;
	out[oi++] = y00 + x00 | 0;
	out[oi++] = y01 + x01 | 0;
	out[oi++] = y02 + x02 | 0;
	out[oi++] = y03 + x03 | 0;
	out[oi++] = y04 + x04 | 0;
	out[oi++] = y05 + x05 | 0;
	out[oi++] = y06 + x06 | 0;
	out[oi++] = y07 + x07 | 0;
	out[oi++] = y08 + x08 | 0;
	out[oi++] = y09 + x09 | 0;
	out[oi++] = y10 + x10 | 0;
	out[oi++] = y11 + x11 | 0;
	out[oi++] = y12 + x12 | 0;
	out[oi++] = y13 + x13 | 0;
	out[oi++] = y14 + x14 | 0;
	out[oi++] = y15 + x15 | 0;
}
var SIGMA32 = /* @__PURE__ */ Uint32Array.of(0x61707865, 857760878, 0x79622d32, 0x6b206574);
var AEAD_K = /* @__PURE__ */ new Uint32Array(8);
var AEAD_N = /* @__PURE__ */ new Uint32Array(3);
var AEAD_I = /* @__PURE__ */ new Uint32Array(4);
var AEAD_I1 = /* @__PURE__ */ (() => AEAD_I.subarray(1))();
var BLK_U8 = /* @__PURE__ */ new Uint8Array(64);
var BLK_U32 = /* @__PURE__ */ (() => new Uint32Array(BLK_U8.buffer))();
var CHUNK_U8 = /* @__PURE__ */ new Uint8Array(4096);
var CHUNK_I32 = /* @__PURE__ */ (() => new Int32Array(CHUNK_U8.buffer))();
var POLY_ST = /* @__PURE__ */ new Float64Array(18);
var POLY_PAD = /* @__PURE__ */ new Uint32Array(4);
var TAG_BUF = /* @__PURE__ */ new Uint8Array(16);
function i32le(b, i) {
	return b[i] | b[i + 1] << 8 | b[i + 2] << 16 | b[i + 3] << 24;
}
var MAX_AEAD_LENGTH = 0x3fffffff80;
function checkAeadLength(len) {
	if (len > MAX_AEAD_LENGTH) throw new Error("arx: counter overflow");
}
function loadAeadKeyNonce(key, nonce, isX) {
	if (key.length !== 32) abytes(key, 32, "arx key");
	for (let i = 0; i < 8; i++) AEAD_K[i] = i32le(key, i * 4);
	if (isX) {
		if (nonce.length !== 24) throw new Error("arx: extended nonce must be 24 bytes");
		for (let i = 0; i < 4; i++) AEAD_I[i] = i32le(nonce, i * 4);
		chachaCore(SIGMA32, AEAD_K, AEAD_I1, BLK_U32, AEAD_I[0]);
		AEAD_K[0] = BLK_U32[0] - SIGMA32[0] | 0;
		AEAD_K[1] = BLK_U32[1] - SIGMA32[1] | 0;
		AEAD_K[2] = BLK_U32[2] - SIGMA32[2] | 0;
		AEAD_K[3] = BLK_U32[3] - SIGMA32[3] | 0;
		AEAD_K[4] = BLK_U32[12] - AEAD_I[0] | 0;
		AEAD_K[5] = BLK_U32[13] - AEAD_I[1] | 0;
		AEAD_K[6] = BLK_U32[14] - AEAD_I[2] | 0;
		AEAD_K[7] = BLK_U32[15] - AEAD_I[3] | 0;
		AEAD_N[0] = 0;
		AEAD_N[1] = i32le(nonce, 16);
		AEAD_N[2] = i32le(nonce, 20);
	} else {
		if (nonce.length !== 12) throw new Error("arx: nonce must be 12 or 16 bytes");
		AEAD_N[0] = i32le(nonce, 0);
		AEAD_N[1] = i32le(nonce, 4);
		AEAD_N[2] = i32le(nonce, 8);
	}
}
function xorAeadPayload(src, dst) {
	const len = src.length;
	const fullBytes = len - len % 64;
	let cnt = 1;
	if (fullBytes > 0) {
		if (isLE && ((src.byteOffset | dst.byteOffset) & 3) === 0) {
			const d32 = u32(src);
			const o32 = u32(dst);
			const fullWords = fullBytes / 4;
			for (let p = 0; p < fullWords; p += 16, cnt++) {
				chachaCore(SIGMA32, AEAD_K, AEAD_N, BLK_U32, cnt);
				for (let j = 0; j < 16; j++) o32[p + j] = d32[p + j] ^ BLK_U32[j];
			}
		} else for (let pos = 0; pos < fullBytes; pos += 64, cnt++) {
			chachaCore(SIGMA32, AEAD_K, AEAD_N, BLK_U32, cnt);
			if (!isLE) swap32IfBE(BLK_U32);
			for (let j = 0; j < 64; j++) dst[pos + j] = src[pos + j] ^ BLK_U8[j];
		}
	}
	const rem = len - fullBytes;
	if (rem > 0) {
		chachaCore(SIGMA32, AEAD_K, AEAD_N, BLK_U32, cnt);
		if (!isLE) swap32IfBE(BLK_U32);
		for (let j = 0; j < rem; j++) dst[fullBytes + j] = src[fullBytes + j] ^ BLK_U8[j];
	}
}
function absorbPadded(buf) {
	const len = buf.length;
	let pos = 0;
	if (len >= 128 && isLE) {
		const full32 = len - len % 32;
		if ((buf.byteOffset & 3) === 0) {
			_polyBlocks2Way(POLY_ST, new Int32Array(buf.buffer, buf.byteOffset, full32 / 4), full32 / 4);
			pos = full32;
		} else {
			for (; pos < full32;) {
				const take = Math.min(4096, full32 - pos);
				CHUNK_U8.set(buf.subarray(pos, pos + take));
				_polyBlocks2Way(POLY_ST, CHUNK_I32, take >>> 2);
				pos += take;
			}
			CHUNK_I32.fill(0);
		}
	}
	const full16 = len - len % 16;
	for (; pos < full16; pos += 16) _polyStep1(POLY_ST, i32le(buf, pos), i32le(buf, pos + 4), i32le(buf, pos + 8), i32le(buf, pos + 12));
	const rem = len - full16;
	if (rem > 0) {
		BLK_U32.fill(0, 0, 4);
		for (let j = 0; j < rem; j++) BLK_U8[j] = buf[full16 + j];
		_polyStep1(POLY_ST, i32le(BLK_U8, 0), i32le(BLK_U8, 4), i32le(BLK_U8, 8), i32le(BLK_U8, 12));
	}
}
function computeTag(ct, aad, tagOut, off, authKey) {
	const aadLen = aad ? aad.length : 0;
	const wantR2 = isLE && (ct.length >= 128 || aadLen >= 128);
	if (authKey) {
		for (let i = 0; i < 4; i++) POLY_PAD[i] = i32le(authKey, 16 + i * 4) >>> 0;
		_polyInitKey(POLY_ST, i32le(authKey, 0), i32le(authKey, 4), i32le(authKey, 8), i32le(authKey, 12), wantR2);
	} else {
		chachaCore(SIGMA32, AEAD_K, AEAD_N, BLK_U32, 0);
		POLY_PAD[0] = BLK_U32[4];
		POLY_PAD[1] = BLK_U32[5];
		POLY_PAD[2] = BLK_U32[6];
		POLY_PAD[3] = BLK_U32[7];
		_polyInitKey(POLY_ST, BLK_U32[0] | 0, BLK_U32[1] | 0, BLK_U32[2] | 0, BLK_U32[3] | 0, wantR2);
	}
	if (aadLen > 0) absorbPadded(aad);
	if (ct.length > 0) absorbPadded(ct);
	_polyStep1(POLY_ST, aadLen | 0, Math.floor(aadLen / 4294967296) | 0, ct.length | 0, Math.floor(ct.length / 4294967296) | 0);
	_polyFinalize(POLY_ST, POLY_PAD, tagOut, off);
}
function wipeAead(clearTag) {
	AEAD_K.fill(0);
	AEAD_N.fill(0);
	AEAD_I.fill(0);
	BLK_U32.fill(0);
	POLY_ST.fill(0);
	POLY_PAD.fill(0);
	if (clearTag) TAG_BUF.fill(0);
}
function pinAAD(AAD) {
	return AAD === void 0 ? void 0 : abytes(AAD, void 0, "AAD").subarray(0, AAD.length);
}
function makeAead(isX) {
	return (key, nonce, AAD, ...extra) => {
		_checkExtraAAD(extra, true);
		return {
			encrypt(plaintext, output) {
				const aad = pinAAD(AAD);
				const plength = plaintext.length;
				checkAeadLength(plength);
				const out = _getPoly1305Output(plength + 16, output, key, nonce, aad);
				const oPlain = out.subarray(0, plength);
				try {
					loadAeadKeyNonce(key, nonce, isX);
					let src = plaintext;
					if (output && overlapBytes(plaintext, oPlain) && plaintext.byteOffset < oPlain.byteOffset) {
						oPlain.set(plaintext);
						src = oPlain;
					}
					xorAeadPayload(src, oPlain);
					computeTag(oPlain, aad, out, plength);
					return out;
				} finally {
					wipeAead(false);
				}
			},
			decrypt(ciphertext, output) {
				const aad = pinAAD(AAD);
				const plength = ciphertext.length - 16;
				checkAeadLength(plength);
				const out = _getPoly1305Output(plength, output, key, nonce);
				const data = ciphertext.subarray(0, plength);
				const passedTag = ciphertext.subarray(plength);
				try {
					loadAeadKeyNonce(key, nonce, isX);
					computeTag(data, aad, TAG_BUF, 0);
					if (!equalBytes(passedTag, TAG_BUF)) throw new Error("invalid tag");
					let src = data;
					if (output && overlapBytes(data, out) && data.byteOffset < out.byteOffset) {
						out.set(data);
						src = out;
					}
					xorAeadPayload(src, out);
					return out;
				} finally {
					wipeAead(true);
				}
			}
		};
	};
}
/**
* XChaCha20-Poly1305 extended-nonce chacha.
*
* Can be safely used with random nonces (CSPRNG).
* See {@link https://datatracker.ietf.org/doc/html/draft-irtf-cfrg-xchacha | the IRTF draft}.
* @param key - 32-byte key.
* @param nonce - 24-byte nonce.
* @param AAD - Additional authenticated data.
* @returns AEAD cipher instance.
* @example
* Encrypts and authenticates plaintext with a fresh key and random 24-byte nonce.
*
* ```ts
* import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
* import { randomBytes } from '@noble/ciphers/utils.js';
* const key = randomBytes(32);
* const nonce = randomBytes(24);
* const aad = new TextEncoder().encode('session metadata');
* const cipher = xchacha20poly1305(key, nonce, aad);
* cipher.encrypt(new Uint8Array([1, 2, 3]));
* ```
*/
var xchacha20poly1305 = /* @__PURE__ */ wrapCipher({
	blockSize: 64,
	nonceLength: 24,
	tagLength: 16,
	withAAD: true
}, /* @__PURE__ */ makeAead(true));
export { utf8ToBytes as a, managedNonce as i, bytesToHex as n, hexToBytes as r, xchacha20poly1305 as t };
