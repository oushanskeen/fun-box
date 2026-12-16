import { contract } from "../quality/contract";

export const log = (storage) => (msg) => {
    const c = contract("log");

    c.require(
        storage != null && typeof storage.push === "function",
        "storage must be an array-like with a push method",
        storage,
        "Array"
    );
    c.require(
        typeof msg === "string",
        "msg must be a string",
        msg,
        "string"
    );

    const result = storage.push(msg);

    c.ensure(
        typeof result === "number",
        "log must return the new length of storage",
        result,
        "number"
    );

    return result;
};
