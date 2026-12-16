import * as d3 from "d3";
import { contract } from "../quality/contract";

export function appendNodeDetails(container, text, title = "") {
    const c = contract("appendNodeDetails");

    c.require(
        container != null && typeof container.append === "function",
        "container must be a d3 selection",
        container,
        "d3.Selection"
    );
    c.require(
        typeof text === "string",
        "text must be a string",
        text,
        "string"
    );

    const details = container.append("foreignObject")
        .attr("class", "node-details")
        .attr("x", 10)
        .attr("y", -10)
        .attr("width", 250)
        .attr("height", 300)
        .append("xhtml:div")
        .style("width", "100%")
        .style("height", "100%")
        .style("display", "flex")
        .style("flex-direction", "column")
        .style("background", "rgba(255,255,255,0.9)")
        .style("border", "1px solid #ccc")
        .style("border-radius", "4px")
        .style("box-sizing", "border-box");

    // Toolbar
    const toolbar = details.append("xhtml:div")
        .style("display", "flex")
        .style("justify-content", "space-between")
        .style("align-items", "center")
        .style("padding", "4px")
        .style("background", "#eee")
        // .style("background", "grey")
        .style("color", "#333333")
        .style("border-bottom", "1px solid #ccc");

    // Title
    toolbar.append("xhtml:span")
        .style("font-size", "11px")
        .style("font-weight", "bold")
        .style("overflow", "hidden")
        .style("text-overflow", "ellipsis")
        .style("white-space", "nowrap")
        .text(title);

    // Right-side buttons
    const actions = toolbar.append("xhtml:div")
        .style("display", "flex")
        .style("align-items", "center")
        .style("gap", "2px");

    // Copy button
    actions.append("xhtml:button")
        .text("📋")
        .attr("title", "Copy")
        .style("cursor", "pointer")
        .on("click", async function (event) {
            event.stopPropagation();

            try {
                if (typeof navigator === "undefined" || !navigator.clipboard) {
                    console.log("clipboard unavailable in this environment");
                } else {
                    await navigator.clipboard.writeText(text);

                    const btn = d3.select(this);
                    btn.text("✓");

                    setTimeout(() => {
                        btn.text("📋");
                    }, 1000);
                }
            } catch (err) {
                console.error("Copy failed:", err);
            }
        });

    // Close button
    actions.append("xhtml:button")
        .text("❌")
        .attr("title", "Close")
        .style("cursor", "pointer")
        .on("click", function (event) {
            event.stopPropagation();
            details.remove();
        });

    // Content
    // details.append("xhtml:pre")
    //     .style("margin", "0")
    //     .style("padding", "6px")
    //     .style("flex", "1")
    //     .style("overflow", "auto")
    //     .style("font-size", "10px")
    //     .style("white-space", "pre-wrap")
    //     .style("word-break", "break-word")
    //     .style("background","grey")
    //     .text(text);

    details.append("xhtml:pre")
        .style("margin", "0")
        .style("padding", "6px")
        .style("flex", "1")
        .style("overflow", "auto")
        .style("font-size", "10px")
        .style("white-space", "pre-wrap")
        .style("word-break", "break-word")
        .style("text-align", "left")
        .style("color", "#333333")
        .style("background", "#e0e0e0")
        .text(text);

    c.ensure(
        details != null,
        "appendNodeDetails must return a details selection",
        details,
        "d3.Selection"
    );

    return details;
}