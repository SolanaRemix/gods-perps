import { Ct as ZodString, It as _coercedBoolean, Lt as _coercedString, St as ZodBoolean } from "./@better-auth/core+[...].mjs";
// node_modules/zod/v4/classic/coerce.js
function string(params) {
	return _coercedString(ZodString, params);
}
function boolean(params) {
	return _coercedBoolean(ZodBoolean, params);
}
export { string as n, boolean as t };
