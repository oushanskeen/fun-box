type AssertFunction = (condition: boolean, message: string, actual: any, expected: any) => void;

// wo: no explicit pre-/mid-/post- conditions
// next?: add invariant
type Contract = {
    require: AssertFunction;
    assert: AssertFunction;
    ensure: AssertFunction;
};

// wo: no explicit business expectation vs actual, location, etc.
// next?: n/d
type ContractError = Error & {
    scope: string;
    type: string;
    actual: any;
    expected: any;
    trace: TraceNode[];
};

// wo: no explicit execution expectation vs actual, location, etc.
// next?: n/d
export type Failure = {
    ok: false;
    reason: string;
    message: string;
    location: string;
    actual: any;
    expected: any;
    cause: any;
    trace: TraceNode[];
};

// ---------------------------------------------------------------------------
// Project-root-relative file paths
// Trims absolute stack-trace paths down to "<root>/<rest>" so traces are
// readable and portable across machines.
//   /home/.../call-trace/src/components/ppData.ts -> call-trace/src/components/ppData.ts
// ---------------------------------------------------------------------------

/*
   Absolute project root, derived from this module's location (.../src/quality/contract.ts).

   wo : path have to be retrieved from stack or passed in a spam.
   next?: n/d
*/
const PROJECT_ROOT = (() => {
    const url = import.meta.url;
    const path = url.startsWith("file://") ? url.slice("file://".length) : url;
    const segments = path.split("/");
    // [..., "repos", "call-trace", "src", "quality", "contract.ts"]
    // root segment "call-trace" is 3 from the end.
    return segments.slice(0, segments.length - 3).join("/") || "/";
})();

const PROJECT_ROOT_NAME = PROJECT_ROOT.split("/").pop() ?? "project";

/*
   Convert an absolute file path to a root-relative one, keeping the root dir.
   Paths outside the project root are returned unchanged.
  
   wo : have to manually explore the initial call point (?).
   next?: n/d
*/
export const toRootRelativePath = (absPath: string): string => {
    const normalized = absPath.replace(/^file:\/\//, "").replace(/\\/g, "/");
    const prefix = PROJECT_ROOT + "/";
    if (normalized.startsWith(prefix)) {
        return PROJECT_ROOT_NAME + normalized.slice(PROJECT_ROOT.length);
    }
    return normalized;
};

/*  
   wo: have to guess about the call stack tree.
   next?: n/d
*/
export const formatTrace = (
    trace: TraceNode[],
    options: {
        maxDepth?: number;
        showValues?: boolean;
        showInputOutput?: boolean;
    } = {}
): string => {

    const {
        maxDepth = Infinity,
        showValues = true,
        showInputOutput = true
    } = options;

    const lines: string[] = [];

    const visit = (
        nodes: TraceNode[],
        prefix = "",
        depth = 0
    ) => {

        nodes.forEach((node, index) => {

            const isLast = index === nodes.length - 1;

            const connector = isLast ? "└── " : "├── ";

            const name = node.fn ?? "anonymous";

            const label = node.type === "value"
                ? showValues
                    ? `${name} [VALUE]`
                    : `${name}`
                : name;

            // Add input/output info for function nodes when enabled
            let ioLabel = "";
            if (showInputOutput && (node.type === "function" || node.type === "value")) {
                if (node.input !== undefined) {
                    ioLabel += "\n  input: " + node.input;
                }
                if (node.output !== undefined) {
                    ioLabel += node.input !== undefined ? "\n  output: " : "  output: ";
                    ioLabel += node.output;
                }
            }

            // Show actual value for value nodes when showValues is enabled
            let valueLabel = "";
            if (node.type === "value" && showValues && node.value !== undefined) {
                if (node.value === undefined) valueLabel = "undefined";
                else if (node.value === null) valueLabel = "null";
                else if (typeof node.value === "string") valueLabel = JSON.stringify(node.value);
                else if (typeof node.value !== "object") valueLabel = String(node.value);
                else {
                    try {
                        valueLabel = JSON.stringify(node.value, (key, val) => {
                            if (key === "parent") return "[Parent Reference]";
                            return val;
                        }, 2);
                    } catch {
                        valueLabel = Object.prototype.toString.call(node.value);
                    }
                }
            }

            lines.push(prefix + connector + label + ioLabel + valueLabel);

            if (depth >= maxDepth) return;

            if (node.children?.length) {
                visit(
                    node.children,
                    prefix + (isLast ? "    " : "│   "),
                    depth + 1
                );
            }
        });
    };

    visit(trace);

    return lines.join("\n");
};

/*  
   wo: have to re-invent JSON process on every use case.
   next?: n/d
*/
const formatValue = (value: unknown): string => {
    if (value === undefined) return "undefined";
    if (value === null) return "null";

    if (typeof value === "string") {
        return JSON.stringify(value);
    }

    if (typeof value !== "object") {
        return String(value);
    }

    try {
        return JSON.stringify(value, (key, val) => {
            if (key === "parent") return "[Parent Reference]";
            return val;
        }, 2) ?? String(value);
    } catch {
        return Object.prototype.toString.call(value);
    }
};

/*  
   wo: execution/computation failure is not meaningful/helpful.
   next?: n/d
*/
export const failure = (
    reason: string,
    message: string,
    location: string,
    actual: unknown,
    expected: unknown,
    cause: unknown,
    trace?: TraceNode[]
): Failure => ({
    ok: false,
    reason,
    message,
    location,
    actual: formatValue(actual),
    expected: formatValue(expected),
    cause,
    // When no trace is supplied, capture the failing call site so every failure
    // carries a variable trace, mirroring the trace already available on Success.
    // `skip: 0` reports the direct caller of `failure` (the component function).
    trace: trace ?? (() => {
        const captured = captureCaller({ skip: 0 });
        return [
            {
                type: "function",
                fn: captured.fn ?? "unknown",
                file: captured.file,
                line: captured.line,
                column: captured.column,
                children: [],
                input: formatValue(actual),
                output: formatValue(expected),
                date: new Date().toISOString(),
                time: new Date().getTime(),
                stack: captured.stack
            },
        ];
    })(),
});
let locationStore = []

/*  
   wo: trace element definition is not clear.
   next?: n/d
*/
export type TraceNode = {
    type: "function" | "value";
    fn?: string;
    /** Source file (auto-captured when location is omitted) */
    file?: string;
    /** 1-based source line (auto-captured when location is omitted) */
    line?: number;
    /** 1-based source column (auto-captured when location is omitted) */
    column?: number;
    value?: unknown;
    input?: string;
    output?: string;
    date?: string;
    time?: number;
    children: TraceNode[];
    stack: string[];
};

/*  
   wo: succeeded computation definition is not clear.
   next?: n/d
*/
export type Success<T> = {
    ok: true;
    value: T;
    location: string;
    trace: TraceNode[];
    // formatedTrace: string;
};

/*  
   wo: succeeded computation can't be feeded to the computational pipeline.
   next?: n/d
*/
export const success = <T>(
    value: T,
    location?: string,
    historyTrace: TraceNode[] = [],
    ...dependencies: Array<Result<any> | unknown>
): Success<T> => {
    // Auto-capture the caller's source location when none is supplied, so the
    // tracer is used by default instead of requiring a manual location string.
    // `skip: 1` skips the `success` frame itself to report its direct caller.
    const captured = location ? undefined : captureCaller({ skip: 0 });
    const resolvedLocation = location ?? (captured?.fn ?? "unknown");

    const depValues = dependencies.map((d) =>
        d != null && typeof d === "object" && "ok" in d && "value" in d
            ? (d as { value: unknown }).value
            : d
    );
    const trace: TraceNode[] = [...historyTrace, {
        type: "function",
        fn: resolvedLocation,
        file: captured?.file,
        line: captured?.line,
        column: captured?.column,
        children: [],
        input: formatValue(depValues),
        output: formatValue(value),
        date: new Date().toISOString(),
        time: new Date().getTime(),
        stack: captured.stack
    }];

    return {
        ok: true,
        value,
        location: resolvedLocation,
        trace
        // ,
        // formatedTrace: formatTrace(trace)
    }
    // console.log("out: ", out)
    // return out
};

/*  
   wo: pure value, to enter the computation context, have to be wrapped manually.
   next?: n/d
*/
export const value = <T>(
    value: T,
    location?: string
): Success<T> => {
    // Auto-capture the caller's source location when none is supplied.
    // `skip: 1` skips the `value` frame itself to report its direct caller.
    const captured = location ? undefined : captureCaller({ skip: 0 });
    const resolvedLocation = location ?? (captured?.fn ?? "unknown");
    const trace: TraceNode[] = [{
        type: "value",
        fn: resolvedLocation,
        file: captured?.file,
        line: captured?.line,
        column: captured?.column,
        children: [],
        stack: captured.stack
    }];
    return {
        ok: true,
        value,
        location: resolvedLocation,
        trace,
        // formatedTrace: formatTrace(trace)
    };
};

/*  
   wo: Result definition is not clear.
   next?: n/d
*/
export type Result<T> = Success<T> | Failure;

/*  
   wo: computation intention is implicit.
   next?: n/d
*/
export const contract = (scope = "unknown"): Contract => {
    const check = (type: string): AssertFunction => (condition: boolean, message: string, actual: any, expected: any) => {
        if (!condition) {
            // Capture the failing call site so the failure carries a variable
            // trace, mirroring the trace already available on Success.
            const captured = captureCaller({ skip: 0 });
            const error: ContractError = new Error() as ContractError;
            error.message =
                `[${scope}] ${type} FAILED: ${message}\n` +
                `Expected: ${formatValue(expected)}\n` +
                `Actual:   ${formatValue(actual)}`;
            error.scope = scope;
            error.type = type;
            error.actual = actual;
            error.expected = expected;
            error.trace = [
                {
                    type: "function",
                    fn: captured.fn ?? "unknown",
                    file: captured.file,
                    line: captured.line,
                    column: captured.column,
                    stack: captured.stack,
                    children: [],
                    input: formatValue(actual),
                    output: formatValue(expected),
                    date: new Date().toISOString(),
                    time: new Date().getTime(),
                },
            ];
            console.error(error);
            throw error;
        }
    };

    return {
        require: check("PRECONDITION"),
        assert: check("ASSERTION"),
        ensure: check("POSTCONDITION"),
    };
};

// ---------------------------------------------------------------------------
// Improved stack tracer (replaces/augments: const trace = () => new Error().stack)
//
// The raw `new Error().stack` returns an unstructured multi-line string that
// includes the tracer's own frame and the `Error` constructor frame, and its
// format differs across engines (V8/Node vs Safari/Firefox). The helpers below
// resolve a *structured* caller location instead.
//
// Example usage:
//
//     import { captureCaller, formatCaller } from "./quality/contract.ts";
//
//     export const getCalls = (...): Result<...> => {
//         const location = formatCaller(captureCaller());
//         return success(result, location, traces, ...);
//     };
// ---------------------------------------------------------------------------

/*  
   wo: ?.
   next?: n/d
*/
export type CallSite = {
    /** Function name (may be undefined for anonymous / arrow functions) */
    fn?: string;
    /** File / script name */
    file?: string;
    /** 1-based line number */
    line?: number;
    /** 1-based column number */
    column?: number;
    /** Full raw stack string (opt-in via includeStack) */
    stack?: string[];
};


/*
   wo: ?.
   next?: n/d
*/

// V8 / Chrome / Node stack frame:
//   at FunctionName (/path/to/file.ts:14:20)
//   at <anonymous> (/path/to/file.ts:14:20)

/**
 * Resolve the caller's source location from the stack trace.
 *
 * Scans the stack for the first frame that is not inside `contract.ts`
 * itself (skipping the `Error` header, `captureCaller`, and `success`/`value`
 * frames), then optionally skips `skip` additional wrapper frames.
 *
 * Works across Node, Vite/browser, and other V8-based runtimes because it
 * does not rely on a fixed frame index.
 *
 * @param opts.skip - additional frames to skip past intermediate wrappers
 * @param opts.includeStack - attach the raw stack string to the result
 */
export const captureCaller = (opts: {
    skip?: number;
    includeStack?: boolean;
} = {}): CallSite => {
    const skip = opts.skip ?? 0;
    const includeStack = opts.includeStack ?? false;

    const stack = new Error().stack ?? "";
    const lines = stack.split("\n");
    // console.log("[captureCaller] stack: ", stack)
    // console.log("[captureCaller] lines: ", lines.filter(e => !e.includes("node_module")))

    // V8 / Chrome / Node / Vite stack frame:
    // Node:    at functionName (/path/to/file.ts:14:20)
    // Browser: functionName@http://localhost:5174/src/file.ts:14:20
    // Browser: async*functionName@http://localhost:5174/src/file.ts:14:20
    // Browser: @http://localhost:5174/src/file.ts:14:20   (no function name)
    const FRAME_RE = 
        /^(?:\s*at\s+)?(?:(?<fn>(?:async\*\s+|async\s+)?[^\s@(]+)\s*[@(]\s*)?(?<file>.+?):(?<line>\d+):(?<column>\d+)\)?\s*$/;

    const site: CallSite = {};

    // Walk every stack line, skipping frames inside contract.ts itself
    // (captureCaller / success / value) and node_modules, then take the first
    // match as the caller. `skip` allows hopping past additional wrappers.
    let extraSkips = skip;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        if (!line.trim()) continue;

        const m = FRAME_RE.exec(line);
        if (!m) continue;

        const g = m.groups ?? {};
        const file = g.file ?? "";
        console.log("[captureCaller] g: ", g)


        // Skip frames inside this module so we report the real caller.
        if (file.includes("contract.ts")) continue;

        // Exclude node_modules frames.
        if (file.includes("node_modules")) continue;

        if (extraSkips > 0) {
            extraSkips--;
            continue;
        }

        if (g.fn) site.fn = g.fn;
        if (file) site.file = toRootRelativePath(file);
        if (g.line) site.line = Number(g.line);
        if (g.column) site.column = Number(g.column);
        site.stack = lines.filter(e => !e.includes("node_module"))
        break;
    }

    // if (includeStack) site.stack = stack;
    // console.log("[captureCaller] site: ", site)
    return site;
};

/**
   Human-readable location string, e.g. `getCalls (/src/components/getCalls.ts:14:20)`
   
   wo: ?.
   next?: n/d
*/
export const formatCaller = (site: CallSite): string => {
    const parts: string[] = [];
    if (site.fn) parts.push(site.fn);
    const loc = [site.file, site.line, site.column]
        .filter((v) => v != null)
        .join(":");
    if (loc) parts.push(`(${loc})`);
    return parts.length ? parts.join(" ") : "unknown";
};

/**
 * Node/V8 only: `Error.captureStackTrace(error, target)` trims every frame
 * above `target` and honors `Error.stackTraceLimit`, which is cheaper than
 * regex-parsing the full stack. Use when you control the runtime (Node) and
 * want to avoid capturing deep/unrelated frames. Falls back to the portable
 * `captureCaller` behavior where `Error.captureStackTrace` is unavailable.
 *
 *     Error.captureStackTrace(error, captureCallerV8);
 *     // error.stack now starts at the caller of captureCallerV8
 */