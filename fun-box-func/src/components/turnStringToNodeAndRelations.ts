import { contract } from "../quality/contract";

export const turnStringToNodeAndRelations = (xs) => (log) => {
    const c = contract("turnStringToNodeAndRelations");

    c.require(
        Array.isArray(xs),
        "xs must be an array",
        xs,
        "Array"
    );

    const out = []
    log("[turnStringToNodeAndRelations_f] DEBUG010826T0956 xs:", xs)

    for (const x of xs) {
        c.require(
            typeof x === "string",
            "each element of xs must be a string",
            x,
            "string"
        );
        const body = x.replace(/^(?:\([^)]*\)|\w+)\s*=>\s*/, "")
        log("[turnStringToNodeAndRelations_f] DEBUG010826T0956 xs:" + xs)
        const data = [...x.matchAll(/\w+/gm)].map(e => e[0])
        log("[turnStringToNodeAndRelations_f] DEBUG010826T0956 data: " + data)
        out.push({ source: data[1], target: data[0] })
        for (const d of data.slice(2)) {
            if (d.includes("_") || data[1].includes("_")) {
                out.push({ source: d, target: data[1] })
            }
        }
    }
    const result = [...out]
        .filter(e => (e.source.includes("_v") || e.source.includes("_f")) &&
            (e.target.includes("_v") || e.target.includes("_f")));

    c.assert(
        result.every((e) => e != null && typeof e.source === "string" && typeof e.target === "string"),
        "every relation must have string source and target",
        result,
        "Array of {source, target}"
    );

    c.ensure(
        Array.isArray(result),
        "turnStringToNodeAndRelations must return an array",
        result,
        "Array of {source, target}"
    );

    return result;
}