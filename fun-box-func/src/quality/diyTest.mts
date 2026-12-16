import assert from "assert";

type xToY = { x: any, y: any }
type TestInput = {
    name: string,
    fn: (input?: any) => any,
    xToY: xToY[],
    type: "unit" | "integration"
}

type TestResult = (true | Error) | Promise<(true | Error)>

const formatValue = (value: unknown): string => {
    if (value === undefined) return '"[Undefined]"';
    if (value === null) return "null";

    const ancestors: object[] = [];

    try {
        return JSON.stringify(value, function (key, val) {

            if (typeof val === "function") {
                return val.toString();
            }

            if (typeof val === "undefined") {
                return "[Undefined]";
            }

            if (typeof val === "symbol") {
                return String(val);
            }

            if (val && typeof val === "object") {
                while (
                    ancestors.length &&
                    ancestors[ancestors.length - 1] !== this
                ) {
                    ancestors.pop();
                }

                if (ancestors.includes(val)) {
                    return "[Circular]";
                }

                ancestors.push(val);
            }

            return val;
        }, 2) ?? String(value);
    } catch {
        return JSON.stringify(Object.prototype.toString.call(value));
    }
};


export async function diyTest(testInput: TestInput): Promise<TestResult[]> {
    const { name, fn, xToY, type } = testInput;

    const results: TestResult[] = [];

    for (let i = 0; i < xToY.length; i++) {
        const { x, y } = xToY[i]!;

        try {

            const raw = type === "unit"
                ? fn(...(Array.isArray(x) ? x : [x]))
                : fn();
            const actualResult = raw ? await raw : raw;
            const clean = JSON.parse(formatValue(actualResult))

            assert.deepStrictEqual(clean, y);

            console.log(`✅ ${name} [${i}]`);
            results.push(true);

        } catch (err: unknown) {

            if (err instanceof Error) {
                console.error(`❌ ${name} [${i}]`);
                console.error("   " + err.message);
                results.push(err);
            } else {
                console.error(`❌ ${name} [${i}] Unknown error`, err);
                results.push(new Error("Unknown error: " + err));
            }
        }
    }

    return results;
}