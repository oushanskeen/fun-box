import { contract } from "../quality/contract";

export const poolToFunc = (pool) => (log) => {
    const c = contract("poolToFunc");

    c.require(
        pool != null && typeof pool === "object" && !Array.isArray(pool),
        "pool must be a non-null object",
        pool,
        "Object"
    );

    log("[poolToFunc] DEBUG010826T0956 pool:", pool);

    const result = Object.entries(pool).map(([k, fn]) => k + ":" + fn.toString());

    c.assert(
        result.every((e) => typeof e === "string"),
        "every pool entry must be a string",
        result,
        "Array of strings"
    );

    c.ensure(
        Array.isArray(result) && result.length === Object.entries(pool).length,
        "poolToFunc must return an array with one entry per pool key",
        result,
        "Array of strings"
    );

    return result;
};