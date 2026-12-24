// node_modules/@noble/hashes/utils.js
/**
* Checks if something is Uint8Array. Be careful: nodejs Buffer will return true.
* @param a - value to test
* @returns `true` when the value is a Uint8Array-compatible view.
* @example
* Check whether a value is a Uint8Array-compatible view.
* ```ts
* isBytes(new Uint8Array([1, 2, 3]));
* ```
*/
function isBytes(a) {
	return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
var atitle = (title) => title ? `"${title}" ` : "";
/**
* Asserts something is a non-negative integer.
* @param n - number to validate
* @param title - label included in thrown errors
* @returns The validated number.
* @throws On wrong argument types. {@link TypeError}
* @throws On wrong argument ranges or values. {@link RangeError}
* @example
* Validate a non-negative integer option.
* ```ts
* anumber(32, 'length');
* ```
*/
function anumber(n, title = "") {
	if (typeof n !== "number") throw new TypeError(atitle(title) + "expected number, got " + typeof n);
	if (!Number.isSafeInteger(n) || n < 0) throw new RangeError(atitle(title) + "expected integer >= 0, got " + n);
	return n;
}
/**
* Validates an output length for APIs that allocate their own output.
* @param length - Requested number of bytes.
* @param title - Argument name used in errors.
* @returns The validated length.
* @throws If the length is not a number. {@link TypeError}
* @throws If the length is invalid or reaches 512 MiB. {@link RangeError}
* @example
* ```ts
* import { _checkOutputLength } from '@noble/hashes/utils.js';
* const out = new Uint8Array(_checkOutputLength(32));
* ```
* @internal
*/
function _checkOutputLength(length, title = "outputLen") {
	anumber(length, title);
	if (length >= 2 ** 29) throw new RangeError(atitle(title) + "expected fewer than 2^29 bytes");
	return length;
}
/**
* Asserts something is a boolean.
* @param value - value to validate
* @param title - label included in thrown errors
* @returns The validated boolean.
* @throws On wrong argument types. {@link TypeError}
* @example
* Validate a boolean option.
* ```ts
* abool(true, 'enableXOF');
* ```
*/
function abool(value, title = "") {
	if (typeof value !== "boolean") throw new TypeError(atitle(title) + "expected boolean, got type=" + typeof value);
	return value;
}
/**
* Asserts something is Uint8Array.
* @param value - value to validate
* @param length - optional exact length constraint
* @param title - label included in thrown errors
* @returns The validated byte array.
* @throws On wrong argument types. {@link TypeError}
* @throws On wrong argument ranges or values. {@link RangeError}
* @example
* Validate that a value is a byte array.
* ```ts
* abytes(new Uint8Array([1, 2, 3]));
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
* Asserts something is a wrapped hash constructor.
* @param h - hash constructor to validate
* @throws On wrong argument types or invalid hash wrapper shape. {@link TypeError}
* @throws On invalid hash metadata ranges or values. {@link RangeError}
* @throws If the hash metadata allows empty outputs or block sizes. {@link Error}
* @example
* Validate a callable hash wrapper.
* ```ts
* import { ahash } from '@noble/hashes/utils.js';
* import { sha256 } from '@noble/hashes/sha2.js';
* ahash(sha256);
* ```
*/
function ahash(h) {
	if (typeof h !== "function" || typeof h.create !== "function") throw new TypeError("expected hash wrapped by utils.createHasher");
	if (Object.prototype.hasOwnProperty.call(h, "tupleMode") && h.tupleMode) throw new TypeError("expected a byte-stream hash");
	anumber(h.outputLen);
	anumber(h.blockLen);
	if (h.outputLen < 1 || h.blockLen < 1) throw new Error("hash blockLen / outputLen must be >= 1");
}
/**
* Asserts a hash instance has not been destroyed or finished.
* @param instance - hash instance to validate
* @param checkFinished - whether to reject finalized instances
* @throws If `checkFinished` is not a boolean. {@link TypeError}
* @throws If the hash instance has already been destroyed or finalized. {@link Error}
* @example
* Validate that a hash instance is still usable.
* ```ts
* import { aexists } from '@noble/hashes/utils.js';
* import { sha256 } from '@noble/hashes/sha2.js';
* const hash = sha256.create();
* aexists(hash);
* ```
*/
function aexists(instance, checkFinished = true) {
	if (checkFinished !== true && checkFinished !== false) throw new TypeError("\"checkFinished\" expected boolean, got type=" + typeof checkFinished);
	if (instance.destroyed) throw new Error("hash was destroyed");
	if (checkFinished && instance.finished) throw new Error("digest() was already called");
}
/**
* Asserts output is a sufficiently-sized byte array.
* @param out - destination buffer
* @param instance - hash instance providing output length
* Oversized buffers are allowed; downstream code only promises to fill the first `outputLen` bytes.
* @throws On wrong argument types. {@link TypeError}
* @throws On wrong argument ranges or values. {@link RangeError}
* @example
* Validate a caller-provided digest buffer.
* ```ts
* import { aoutput } from '@noble/hashes/utils.js';
* import { sha256 } from '@noble/hashes/sha2.js';
* const hash = sha256.create();
* aoutput(new Uint8Array(hash.outputLen), hash);
* ```
*/
function aoutput(out, instance) {
	abytes(out, void 0, "output");
	const min = instance.outputLen;
	if (!(out.length >= min)) throw new RangeError("\"output\" expected length >= " + min);
}
/**
* Zeroizes typed arrays in place. Warning: JS provides no guarantees.
* @param arrays - arrays to overwrite with zeros
* @example
* Zeroize sensitive buffers in place.
* ```ts
* clean(new Uint8Array([1, 2, 3]));
* ```
*/
function clean(...arrays) {
	for (let i = 0; i < arrays.length; i++) arrays[i].fill(0);
}
/**
* Creates a DataView for byte-level manipulation.
* @param arr - source typed array
* @returns DataView over the same buffer region.
* @example
* Create a DataView over an existing buffer.
* ```ts
* createView(new Uint8Array(4));
* ```
*/
function createView(arr) {
	return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
/**
* Absorbs a message and digests it, destroying the owned instance if either step throws.
* @param hash - Owned hash instance.
* @param message - Message to absorb.
* @returns Digest bytes.
* @example
* ```ts
* import { sha256 } from '@noble/hashes/sha2.js';
* import { _hashOnce } from '@noble/hashes/utils.js';
* const digest = _hashOnce(sha256.create(), Uint8Array.of(1));
* ```
* @internal
*/
function _hashOnce(hash, message) {
	try {
		_checkOutputLength(hash.outputLen);
		return hash.update(message).digest();
	} catch (error) {
		hash.destroy();
		throw error;
	}
}
/**
* Allocates and fills an owned digest buffer, wiping it and the hash on failure.
* @param hash - Hash instance to finalize.
* @returns Digest bytes.
* @throws If the digest size has the wrong type. {@link TypeError}
* @throws If the digest size is out of range. {@link RangeError}
* @example
* ```ts
* import { shake128 } from '@noble/hashes/sha3.js';
* import { _digestOutput } from '@noble/hashes/utils.js';
* const digest = _digestOutput(shake128.create().update(Uint8Array.of(1)));
* ```
* @internal
*/
function _digestOutput(hash) {
	let out;
	try {
		out = new Uint8Array(_checkOutputLength(hash.outputLen));
		hash.digestInto(out);
		return out;
	} catch (error) {
		if (out) clean(out);
		hash.destroy();
		throw error;
	}
}
/**
* Wraps a stateful hash with a bounded direct path for ordinary byte arrays.
* Algorithm-specific padding, scratch leasing, reentry, and cleanup remain inside `direct`.
* @param stateful - Existing createHasher-compatible fallback.
* @param maxLen - Largest input length accepted by the direct path, inclusive.
* @param direct - Closed short-input implementation.
* @param onlyDefaultOpts - Whether any supplied options object must use the stateful path.
* @returns Frozen callable hash with the stateful wrapper's public metadata.
* @example
* Wrap a one-block implementation whose padding accepts at most 55 input bytes.
* ```ts
* const hash = _wrapShortHash(stateful, 55, direct);
* ```
*/
function _wrapShortHash(stateful, maxLen, direct, onlyDefaultOpts = false) {
	const U8_PROTOTYPE = Uint8Array.prototype;
	const GET_PROTOTYPE = Object.getPrototypeOf;
	const IS_VIEW = ArrayBuffer.isView;
	const HAS_OWN = Object.prototype.hasOwnProperty;
	const GET_TAG = Object.getOwnPropertyDescriptor(GET_PROTOTYPE(U8_PROTOTYPE), Symbol.toStringTag).get;
	const oneShot = (msg, opts) => onlyDefaultOpts && opts !== void 0 || !IS_VIEW(msg) || GET_PROTOTYPE(msg) !== U8_PROTOTYPE || GET_TAG.call(msg) !== "Uint8Array" || HAS_OWN.call(msg, "length") || HAS_OWN.call(msg, "buffer") || HAS_OWN.call(msg, "byteOffset") || HAS_OWN.call(msg, "byteLength") || msg.length > maxLen ? stateful(msg, opts) : direct(msg, msg.length);
	return Object.freeze(Object.assign(oneShot, stateful));
}
function _initHasher(hashC, hashCons, info) {
	const tmp = hashCons(void 0);
	hashC.outputLen = tmp.outputLen;
	hashC.blockLen = tmp.blockLen;
	hashC.canXOF = tmp.canXOF;
	hashC.create = (opts) => hashCons(opts);
	if (info) Object.assign(hashC, info);
	return Object.freeze(hashC);
}
/**
* Internal factory for library-owned fixed-output hashes with static metadata and `outputLen`.
* Avoids pulling `checkOpts` and `_checkOutputLength` into tree-shaken bundles.
* @param hashCons - hash constructor or factory
* @param info - library-owned metadata such as DER OID
* @returns Frozen callable hash wrapper with `.create()`.
* @example
* ```ts
* import { _createHasher } from '@noble/hashes/utils.js';
* import { sha256 } from '@noble/hashes/sha2.js';
* const wrapped = _createHasher(sha256.create);
* wrapped(new Uint8Array([1]));
* ```
* @internal
*/
function _createHasher(hashCons, info) {
	const hashC = (msg, opts) => {
		const h = hashCons(opts);
		try {
			return h.update(msg).digest();
		} catch (error) {
			h.destroy();
			throw error;
		}
	};
	return _initHasher(hashC, hashCons, info);
}
/**
* Creates OID metadata for NIST hashes with prefix `06 09 60 86 48 01 65 03 04 02`.
* @param suffix - final OID byte for the selected hash.
*   The helper accepts any byte even though only the documented NIST hash
*   suffixes are meaningful downstream.
* @returns Object containing the DER-encoded OID.
* @example
* Build OID metadata for a NIST hash.
* ```ts
* oidNist(0x01);
* ```
*/
var oidNist = (suffix) => ({ oid: Uint8Array.from([
	6,
	9,
	96,
	134,
	72,
	1,
	101,
	3,
	4,
	2,
	suffix
]) });
// node_modules/@noble/hashes/hmac.js
/**
* HMAC: RFC2104 message authentication code.
* @module
*/
/**
* Internal class for HMAC.
* Accepts any byte key, although RFC 2104 §3 recommends keys at least
* `HashLen` bytes long.
*/
var _HMAC = class {
	oHash;
	iHash;
	blockLen;
	outputLen;
	canXOF = false;
	finished = false;
	destroyed = false;
	constructor(hash, key) {
		ahash(hash);
		abytes(key, void 0, "key");
		this.iHash = hash.create();
		if (typeof this.iHash.update !== "function") throw new Error("expected Hash instance");
		this.blockLen = this.iHash.blockLen;
		this.outputLen = this.iHash.outputLen;
		const blockLen = this.blockLen;
		const pad = new Uint8Array(blockLen);
		let hashedKey;
		let oHash;
		try {
			if (key.length > blockLen) {
				const keyHash = hash.create();
				try {
					hashedKey = new Uint8Array(_checkOutputLength(keyHash.outputLen));
					keyHash.update(key).digestInto(hashedKey);
				} finally {
					keyHash.destroy();
				}
			}
			pad.set(hashedKey ?? key);
			for (let i = 0; i < pad.length; i++) pad[i] ^= 54;
			this.iHash.update(pad);
			this.oHash = oHash = hash.create();
			for (let i = 0; i < pad.length; i++) pad[i] ^= 106;
			oHash.update(pad);
		} catch (error) {
			this.iHash.destroy();
			oHash?.destroy();
			throw error;
		} finally {
			clean(pad);
			if (hashedKey) clean(hashedKey);
		}
	}
	update(buf) {
		aexists(this);
		this.iHash.update(buf);
		return this;
	}
	digestInto(out) {
		aexists(this);
		aoutput(out, this);
		this.finished = true;
		const buf = out.subarray(0, this.outputLen);
		this.iHash.digestInto(buf);
		this.oHash.update(buf);
		this.oHash.digestInto(buf);
		this.destroy();
	}
	digest() {
		aexists(this);
		return _digestOutput(this);
	}
	_cloneInto(to) {
		const existing = to;
		to ||= Object.create(Object.getPrototypeOf(this), {});
		const { oHash, iHash, finished, destroyed, blockLen, outputLen, canXOF } = this;
		to = to;
		to.finished = finished;
		to.destroyed = destroyed;
		to.blockLen = blockLen;
		to.outputLen = outputLen;
		to.canXOF = canXOF;
		to.oHash = oHash._cloneInto(existing?.oHash);
		to.iHash = iHash._cloneInto(existing?.iHash);
		return to;
	}
	clone() {
		return this._cloneInto();
	}
	destroy() {
		this.destroyed = true;
		this.oHash.destroy();
		this.iHash.destroy();
	}
};
var hmac = /* @__PURE__ */ (() => {
	const hmac_ = ((hash, key, message) => _hashOnce(new _HMAC(hash, key), message));
	hmac_.create = (hash, key) => new _HMAC(hash, key);
	return hmac_;
})();
// node_modules/@noble/hashes/hkdf.js
/**
* HKDF (RFC 5869): extract + expand in one step.
* See {@link https://soatok.blog/2021/11/17/understanding-hkdf/}.
* @module
*/
var HKDF_COUNTER = /* @__PURE__ */ Uint8Array.of(0);
var EMPTY_BUFFER = /* @__PURE__ */ Uint8Array.of();
/**
* HKDF-expand from the spec. The most important part. `HKDF-Expand(PRK, info, L) -> OKM`
* @param hash - hash function that would be used (e.g. sha256)
* @param prk - a pseudorandom key of at least HashLen octets
*   (usually, the output from the extract step)
* @param info - optional context and application specific information (can be a zero-length string)
* @param length - length of output keying material in bytes.
*   RFC 5869 §2.3 allows `0..255*HashLen`, so `0` returns an empty OKM.
* @param _recycled - Internal destroyed extract hashes owned by the combined `hkdf()` call.
* @returns Output keying material with the requested length.
* @throws If the requested output length exceeds the HKDF limit
*   for the selected hash. {@link Error}
* @example
* Run the HKDF expand step.
* ```ts
* import { expand } from '@noble/hashes/hkdf.js';
* import { sha256 } from '@noble/hashes/sha2.js';
* expand(sha256, new Uint8Array(32), new Uint8Array([1, 2, 3]), 16);
* ```
*/
function expand(hash, prk, info, length = 32, _recycled) {
	ahash(hash);
	anumber(length, "length");
	abytes(prk, void 0, "prk");
	const olen = hash.outputLen;
	if (prk.length < olen) throw new Error("\"prk\" must be at least HashLen octets");
	if (length > 255 * olen) throw new Error("Length must be <= 255*HashLen");
	const blocks = Math.ceil(length / olen);
	if (info === void 0) info = EMPTY_BUFFER;
	else abytes(info, void 0, "info");
	if (!blocks) {
		if (_recycled) clean(prk);
		return /* @__PURE__ */ new Uint8Array();
	}
	const okm = _recycled && blocks === 1 ? prk : new Uint8Array(blocks * olen);
	const { iHash, oHash } = hmac.create(hash, prk);
	const T = _recycled ? prk : new Uint8Array(olen);
	const worker = blocks > 1 ? _recycled?.iHash || hash.create() : void 0;
	for (let counter = 0; counter < blocks - 1; counter++) {
		HKDF_COUNTER[0] = counter + 1;
		const iWork = iHash._cloneInto(worker);
		if (counter) iWork.update(T);
		iWork.update(info).update(HKDF_COUNTER).digestInto(T);
		oHash._cloneInto(worker).update(T).digestInto(T);
		okm.set(T, olen * counter);
	}
	HKDF_COUNTER[0] = blocks;
	if (blocks > 1) iHash.update(T);
	iHash.update(info).update(HKDF_COUNTER).digestInto(T);
	oHash.update(T).digestInto(T);
	okm.set(T, olen * (blocks - 1));
	iHash.destroy();
	oHash.destroy();
	worker?.destroy();
	if (T !== okm) clean(T);
	clean(HKDF_COUNTER);
	if (length === okm.length) return okm;
	const res = okm.slice(0, length);
	clean(okm);
	return res;
}
/**
* HKDF (RFC 5869): derive keys from an initial input.
* Combines hkdf_extract + hkdf_expand in one step
* @param hash - hash function that would be used (e.g. sha256)
* @param ikm - input keying material, the initial key
* @param salt - optional salt value (a non-secret random value)
* @param info - optional context and application specific information bytes
* @param length - length of output keying material in bytes.
*   RFC 5869 §2.3 allows `0..255*HashLen`, so `0` returns an empty OKM.
* @returns Output keying material derived from the input key.
* @throws If the requested output length exceeds the HKDF limit
*   for the selected hash. {@link Error}
* @example
* HKDF (RFC 5869): derive keys from an initial input.
* ```ts
* import { hkdf } from '@noble/hashes/hkdf.js';
* import { sha256 } from '@noble/hashes/sha2.js';
* import { randomBytes, utf8ToBytes } from '@noble/hashes/utils.js';
* const inputKey = randomBytes(32);
* const salt = randomBytes(32);
* const info = utf8ToBytes('application-key');
* const okm = hkdf(sha256, inputKey, salt, info, 32);
* ```
*/
var hkdf = (hash, ikm, salt, info, length) => {
	ahash(hash);
	anumber(length, "length");
	if (salt === void 0) salt = new Uint8Array(hash.outputLen);
	const HMAC = hmac.create(hash, salt).update(ikm);
	return expand(hash, HMAC.digest(), info, length, HMAC);
};
// node_modules/@noble/hashes/_u64.js
var fromNumH = (n) => n / 2 ** 32 | 0;
var fromNumL = (n) => n >>> 0;
function setU64FromNum(view, byteOffset, n, isLE) {
	const h = fromNumH(n);
	const l = fromNumL(n);
	view.setUint32(byteOffset, isLE ? l : h, isLE);
	view.setUint32(byteOffset + 4, isLE ? h : l, isLE);
}
// node_modules/@noble/hashes/_md.js
/**
* Internal Merkle-Damgard hash utils.
* @module
*/
/**
* Merkle-Damgard hash construction base class.
* Could be used to create MD5, RIPEMD, SHA1, SHA2.
* Accepts only byte-aligned `Uint8Array` input, even when the underlying spec describes bit
* strings with partial-byte tails.
* @param blockLen - internal block size in bytes
* @param outputLen - digest size in bytes
* @param padOffset - trailing length field size in bytes
* @param isLE - whether length and state words are encoded in little-endian
* @example
* Use a concrete subclass to get the shared Merkle-Damgard update/digest flow.
* ```ts
* import { _SHA1 } from '@noble/hashes/legacy.js';
* const hash = new _SHA1();
* hash.update(new Uint8Array([97, 98, 99]));
* hash.digest();
* ```
*/
var HashMD = class {
	blockLen;
	outputLen;
	canXOF = false;
	padOffset;
	isLE;
	buffer;
	view;
	finished = false;
	length = 0;
	pos = 0;
	destroyed = false;
	constructor(blockLen, outputLen, padOffset, isLE) {
		anumber(blockLen, "blockLen");
		anumber(outputLen, "outputLen");
		anumber(padOffset, "padOffset");
		abool(isLE, "isLE");
		this.blockLen = blockLen;
		this.outputLen = outputLen;
		this.padOffset = padOffset;
		this.isLE = isLE;
		this.buffer = new Uint8Array(blockLen);
		this.view = createView(this.buffer);
	}
	update(data) {
		aexists(this);
		abytes(data);
		const { view, buffer, blockLen } = this;
		const len = data.length;
		let processed = false;
		for (let pos = 0; pos < len;) {
			const take = Math.min(blockLen - this.pos, len - pos);
			if (take === blockLen) {
				if (len - pos < 2 * blockLen && data.byteLength - pos >= blockLen) {
					buffer.set(len === blockLen ? data : data.subarray(pos, pos + blockLen));
					this.process(view, 0);
					buffer.fill(0);
					pos += blockLen;
					processed = true;
					continue;
				}
				const dataView = createView(data);
				for (; blockLen <= len - pos; pos += blockLen) this.process(dataView, pos);
				processed = true;
				continue;
			}
			buffer.set(pos === 0 && take === len ? data : data.subarray(pos, pos + take), this.pos);
			this.pos += take;
			pos += take;
			if (this.pos === blockLen) {
				this.process(view, 0);
				this.pos = 0;
				processed = true;
			}
		}
		this.length += data.length;
		if (processed) this.roundClean();
		return this;
	}
	digestInto(out) {
		aexists(this);
		aoutput(out, this);
		this.finished = true;
		const { buffer, view, blockLen, isLE } = this;
		let { pos } = this;
		buffer[pos++] = 128;
		buffer.fill(0, pos);
		if (this.padOffset > blockLen - pos) {
			this.process(view, 0);
			buffer.fill(0);
		}
		setU64FromNum(view, blockLen - 8, this.length * 8, isLE);
		this.process(view, 0);
		this.roundClean();
		const len = this.outputLen;
		const outLen = len / 4;
		const state = this.get();
		if (len % 4 || outLen > state.length) throw new Error("invalid outputLen");
		for (let i = 0, p = 0; i < outLen; i++, p += 4) {
			const w = state[i];
			if (isLE) {
				out[p] = w;
				out[p + 1] = w >>> 8;
				out[p + 2] = w >>> 16;
				out[p + 3] = w >>> 24;
			} else {
				out[p] = w >>> 24;
				out[p + 1] = w >>> 16;
				out[p + 2] = w >>> 8;
				out[p + 3] = w;
			}
		}
	}
	digest() {
		const { buffer, outputLen } = this;
		this.digestInto(buffer);
		const res = buffer.slice(0, outputLen);
		this.destroy();
		return res;
	}
	_cloneIntoMeta(to) {
		const { buffer, length, finished, destroyed, pos } = this;
		to.destroyed = destroyed;
		to.finished = finished;
		to.length = length;
		to.pos = pos;
		if (pos) to.buffer.set(buffer);
		return to;
	}
	clone() {
		return this._cloneInto();
	}
};
/**
* Initial SHA-2 state: fractional parts of square roots of first 16 primes 2..53.
* Check out `test/misc/sha2-gen-iv.js` for recomputation guide.
*/
/**
* Derives the first 32 fractional bits of `fn(p)` for the first `out.length` primes `p`, verified
* against a 32-bit rolling checksum (`31 * h + w`) so a broken root implementation fails fast.
* @param out - destination typed array to fill
* @param fn - root function (`Math.sqrt` or `Math.cbrt`)
* @param check - expected 32-bit signed polynomial checksum over the derived words
* @returns The filled `out` array.
* @throws If the derived words fail the integrity checksum. {@link Error}
* @example
* ```ts
* import { _primeRoots } from '@noble/hashes/_md.js';
* const iv = _primeRoots(new Uint32Array(8), Math.sqrt, -1516613119);
* ```
* @internal
*/
function _primeRoots(out, fn, check) {
	let h = 0;
	for (let p = 2, i = 0; i < out.length; p++) {
		let d = 2;
		while (p % d) d++;
		if (d === p) {
			const w = fn(p) % 1 * 2 ** 32 | 0;
			out[i++] = w;
			h = (h << 5) - h + w | 0;
		}
	}
	if (h !== check) throw new Error("invalid SHA2 constants");
	return out;
}
/** Initial SHA256 state from RFC 6234 §6.1: the first 32 bits of the fractional parts of the
* square roots of the first eight prime numbers. Exported as a shared table; callers must treat
* it as read-only because constructors copy words from it by index. */
var SHA256_IV = /* @__PURE__ */ _primeRoots(/* @__PURE__ */ new Uint32Array(8), Math.sqrt, -0x5a65adff);
// node_modules/@noble/hashes/sha2.js
/**
* SHA2 hash function. A.k.a. sha256, sha384, sha512, sha512_224, sha512_256.
* SHA256 is the fastest hash implementable in JS, even faster than Blake3.
* Check out {@link https://www.rfc-editor.org/rfc/rfc4634 | RFC 4634} and
* {@link https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.180-4.pdf | FIPS 180-4}.
* @module
*/
/**
* SHA-224 / SHA-256 round constants from RFC 6234 §5.1: the first 32 bits
* of the cube roots of the first 64 primes (2..311).
* Derived at import time with a 32-bit integrity checksum (~6,483-ULP margin to nearest boundary).
*/
var SHA256_K = /* @__PURE__ */ _primeRoots(/* @__PURE__ */ new Int32Array(64), Math.cbrt, -366505483);
/**
* Reusable 16-word rolling SHA-224 / SHA-256 message schedule (off-heap Int32Array avoids
* V8 on-heap pointer arithmetic and JSC bit-31 deopts). Shared with the short one-shot path.
*/
var SHA256_W = /* @__PURE__ */ new Int32Array(/* @__PURE__ */ new ArrayBuffer(64));
var sha256OneShotBusy = false;
function setBig32(out, pos, word) {
	out[pos] = word >>> 24;
	out[pos + 1] = word >>> 16;
	out[pos + 2] = word >>> 8;
	out[pos + 3] = word;
}
/** Reusable SHA-224 / SHA-256 chaining state for short one-shot calls. */
var SHA256_S = /* @__PURE__ */ new Int32Array(8);
function sha256Compress(S, W) {
	let A = S[0], B = S[1], C = S[2], D = S[3], E = S[4], F = S[5], G = S[6], H = S[7];
	let T1 = 0, T2 = 0;
	for (let i = 0; i < 64; i += 2) {
		const j = i & 15;
		let w0 = W[j];
		if (i >= 16) {
			const W15 = W[j + 1 & 15], W2 = W[j + 14 & 15];
			w0 = (w0 + ((W15 >>> 7 | W15 << 25) ^ (W15 >>> 18 | W15 << 14) ^ W15 >>> 3) | 0) + (W[j + 9 & 15] + ((W2 >>> 17 | W2 << 15) ^ (W2 >>> 19 | W2 << 13) ^ W2 >>> 10) | 0) | 0;
			W[j] = w0;
		}
		T1 = ((H + SHA256_K[i] | 0) + w0 | 0) + (G ^ E & (F ^ G)) | 0;
		T1 = T1 + ((E >>> 6 | E << 26) ^ (E >>> 11 | E << 21) ^ (E >>> 25 | E << 7)) | 0;
		T2 = ((A >>> 2 | A << 30) ^ (A >>> 13 | A << 19) ^ (A >>> 22 | A << 10)) + (A & B ^ C & (A ^ B)) | 0;
		H = G;
		G = F;
		F = E;
		E = D + T1 | 0;
		D = C;
		C = B;
		B = A;
		A = T1 + T2 | 0;
		const j1 = i + 1 & 15;
		let w1 = W[j1];
		if (i >= 16) {
			const W15 = W[j1 + 1 & 15], W2 = W[j1 + 14 & 15];
			w1 = (w1 + ((W15 >>> 7 | W15 << 25) ^ (W15 >>> 18 | W15 << 14) ^ W15 >>> 3) | 0) + (W[j1 + 9 & 15] + ((W2 >>> 17 | W2 << 15) ^ (W2 >>> 19 | W2 << 13) ^ W2 >>> 10) | 0) | 0;
			W[j1] = w1;
		}
		T1 = ((H + SHA256_K[i + 1] | 0) + w1 | 0) + (G ^ E & (F ^ G)) | 0;
		T1 = T1 + ((E >>> 6 | E << 26) ^ (E >>> 11 | E << 21) ^ (E >>> 25 | E << 7)) | 0;
		T2 = ((A >>> 2 | A << 30) ^ (A >>> 13 | A << 19) ^ (A >>> 22 | A << 10)) + (A & B ^ C & (A ^ B)) | 0;
		H = G;
		G = F;
		F = E;
		E = D + T1 | 0;
		D = C;
		C = B;
		B = A;
		A = T1 + T2 | 0;
	}
	S[0] = A + S[0] | 0;
	S[1] = B + S[1] | 0;
	S[2] = C + S[2] | 0;
	S[3] = D + S[3] | 0;
	S[4] = E + S[4] | 0;
	S[5] = F + S[5] | 0;
	S[6] = G + S[6] | 0;
	S[7] = H + S[7] | 0;
}
function sha256OneShotCore(input, len, IV, outputLen, W, S) {
	S.set(IV);
	for (let start = 0;; start += 64) {
		const blockLen = Math.min(64, Math.max(0, len - start));
		let pos = 0;
		for (; pos + 4 <= blockLen; pos += 4) {
			const offset = start + pos;
			W[pos >>> 2] = input[offset] << 24 | input[offset + 1] << 16 | input[offset + 2] << 8 | input[offset + 3];
		}
		for (let i = pos >>> 2; i < 16; i++) W[i] = 0;
		let word = 0;
		let shift = 24;
		for (; pos < blockLen; pos++, shift -= 8) word |= input[start + pos] << shift;
		if (len >= start && blockLen < 64) W[pos >>> 2] = word | 128 << shift;
		const last = len - start < 56;
		if (last) W[15] = len * 8;
		sha256Compress(S, W);
		if (last) break;
	}
	const out = new Uint8Array(outputLen);
	for (let pos = 0; pos < outputLen; pos += 4) setBig32(out, pos, S[pos >>> 2]);
	return out;
}
function sha256HashOneShot(input, len, IV, outputLen) {
	const shared = !sha256OneShotBusy;
	const W = shared ? SHA256_W : /* @__PURE__ */ new Int32Array(16);
	const S = shared ? SHA256_S : /* @__PURE__ */ new Int32Array(8);
	if (shared) sha256OneShotBusy = true;
	try {
		return sha256OneShotCore(input, len, IV, outputLen, W, S);
	} finally {
		for (let i = 0; i < 16; i++) W[i] = 0;
		for (let i = 0; i < 8; i++) S[i] = 0;
		if (shared) sha256OneShotBusy = false;
	}
}
function sha256Wrap(stateful, IV) {
	const outputLen = stateful.outputLen;
	return _wrapShortHash(stateful, 119, (input, len) => sha256HashOneShot(input, len, IV, outputLen));
}
/** Internal SHA-224 / SHA-256 compression engine from RFC 6234 §6.2. */
var SHA2_32B = class extends HashMD {
	S;
	constructor(outputLen, IV) {
		super(64, outputLen, 8, false);
		const S = /* @__PURE__ */ new Int32Array(8);
		S.set(IV);
		this.S = S;
	}
	get() {
		return this.S;
	}
	_cloneInto(to) {
		(to ||= new this.constructor()).S.set(this.S);
		return this._cloneIntoMeta(to);
	}
	process(view, offset) {
		for (let i = 0; i < 16; i++, offset += 4) SHA256_W[i] = view.getInt32(offset, false);
		sha256Compress(this.S, SHA256_W);
	}
	roundClean() {
		for (let i = 0; i < 16; i++) SHA256_W[i] = 0;
	}
	destroy() {
		this.destroyed = true;
		this.buffer.fill(0);
		for (let i = 0; i < 8; i++) this.S[i] = 0;
	}
};
/** Internal SHA-256 hash class grounded in RFC 6234 §6.2. */
var _SHA256 = class extends SHA2_32B {
	constructor() {
		super(32, SHA256_IV);
	}
};
/**
* SHA2-256 hash function from RFC 4634. In JS it's the fastest: even faster than Blake3. Some info:
*
* - Trying 2^128 hashes would get 50% chance of collision, using birthday attack.
* - BTC network is doing 2^70 hashes/sec (2^95 hashes/year) as per 2025.
* - Each sha256 hash is executing 2^18 bit operations.
* - Good 2024 ASICs can do 200Th/sec with 3500 watts of power, corresponding to 2^36 hashes/joule.
* @param msg - message bytes to hash
* @param opts - Reserved hash options.
* @returns Digest bytes.
* @example
* Hash a message with SHA2-256.
* ```ts
* sha256(new Uint8Array([97, 98, 99]));
* ```
*/
var sha256 = /* @__PURE__ */ sha256Wrap(/* @__PURE__ */ _createHasher(() => new _SHA256(), /* @__PURE__ */ oidNist(1)), SHA256_IV);
export { hkdf as n, sha256 as t };
