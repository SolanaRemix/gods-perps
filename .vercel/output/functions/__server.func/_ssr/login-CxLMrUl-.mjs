import { f as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as signIn } from "./client-LM-FwMph.mjs";
import { t as GROK_PROVIDERS } from "./server-BOBhfRxH.mjs";
import { t as Mark } from "./mark-VqsFe7N5.mjs";
// node_modules/.nitro/vite/services/ssr/assets/login-CxLMrUl-.js
var import_jsx_runtime = require_jsx_runtime();
function Login() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-5 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase tracking-wide text-mute",
					children: "GODS Jupiter Perps"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold",
					children: "Account book"
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-mute",
				children: "Sign-in saves the paper book to your account. It does not create a trading key, and it cannot arm mainnet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-3",
				children: GROK_PROVIDERS.map((provider) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => signIn(provider.providerId, { callbackURL: "/" }),
					className: "min-h-11 rounded-card border border-line bg-panel px-4 text-sm font-medium text-ink",
					children: ["Continue with ", provider.label]
				}, provider.providerId))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "text-sm text-signal",
				children: "Back to the desk"
			})
		]
	});
}
export { Login as component };
