import {appendNodeDetails} from "./appendNodeDetails"
import * as d3 from "d3";
import { contract } from "../quality/contract";

// const location = "http://localhost/";
const invalidation = new Promise((resolve) => setTimeout(resolve, 100));

export const funBoxRender = (fGraph, f) => async (log) => {
    const c = contract("funBoxRender");

    c.require(
        Array.isArray(fGraph),
        "fGraph must be an array",
        fGraph,
        "Array"
    );
    c.require(
        f != null && typeof f === "object",
        "f must be an object",
        f,
        "Object"
    );

    const width = 928;
    const height = 600;
    const types = Array.from(new Set(fGraph.map(d => d.type)));
    const groupes = Array.from(new Set(fGraph.map(d => d.group)));
    const nodes = Array.from(new Set(fGraph.flatMap(l => [l.source, l.target])), id => ({ id }));
    const links = fGraph.map(d => Object.create(d))

    const drag = simulation => {

        function dragstarted(event, d) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
        }

        function dragged(event, d) {
            d.fx = event.x;
            d.fy = event.y;
        }

        function dragended(event, d) {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
        }

        return d3.drag()
            .on("start", dragstarted)
            .on("drag", dragged)
            .on("end", dragended);
    }

    function linkArc(d) {
        const r = Math.hypot(d.target.x - d.source.x, d.target.y - d.source.y);
        return `
        M${d.source.x},${d.source.y}
        A0,0 0 0,1 ${d.target.x},${d.target.y}
      `;
    }

    const color = d3.scaleOrdinal(types, d3.schemeCategory10);
    const groupColor = d3.scaleOrdinal(groupes, d3.schemeAccent);

    const simulation = d3.forceSimulation(nodes)
        .force("link", d3.forceLink(links).id(d => d.id))
        .force("charge", d3.forceManyBody().strength(-400))
        .force("x", d3.forceX())
        .force("y", d3.forceY());

    let svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;

    let doc: Document;

    if (typeof document !== "undefined") {
        doc = document;
    } else {
        const { JSDOM } = await import("jsdom");
        doc = new JSDOM(
            "<!DOCTYPE html><html><body></body></html>"
        ).window.document;
    }

    const svgElement = doc.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg"
    );

    svg = d3.select(svgElement)
        .attr("viewBox", [-width / 2, -height / 2, width, height])
        .attr("width", width)
        .attr("height", height)
        .attr(
            "style",
            "max-width: 100%; height: auto; font: 12px sans-serif;"
        )
        // .style("background-color", "#e5e5e5")
        .style("background-color", "#101010")

    // console.log("SVG:", svg.node());
    // console.log("[...] svg: ", svg)

    svg.append("defs").selectAll("marker")
        .data(types)
        .join("marker")
        .attr("id", d => `arrow-${d}`)
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 15)
        .attr("refY", -0.5)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("fill", "grey")
        .attr("d", "M0,-5L10,0L0,5")

    // console.log("[funBoxRender] links: ", links)

    const defs = svg.append("defs");

    defs.append("marker")
        .attr("id", "arrow")
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 15)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", "grey");
    const link = svg.append("g")
        .attr("fill", "none")
        .attr("stroke-width", 1.5)
        .selectAll("path")
        .data(links)
        .join("path")
        .attr("stroke", "grey")
        // .attr("marker-end", d => `url(#arrow-${d.type})`);
        // .attr("marker-end", d => {
        //     console.log("D: ", d)
        //     // return `url(${new URL(`#arrow-${d.type}`)})`
        // }
        
        // );
        .attr("marker-end", "url(#arrow)");

    const node = svg.append("g")
        .attr("fill", "currentColor")
        .attr("stroke-linecap", "round")
        .attr("stroke-linejoin", "round")
        .selectAll("g")
        .data(nodes)
        .join("g")
        .call(drag(simulation))
        .on("click", function (event, d) {
            log("[renderGraphFor_function] d: ", d)
            log("[renderGraphFor_function] f: ", f)
            log("[renderGraphFor_function] this: ", this)

            if (d.id.includes("_f")) {
                // console.log("[renderGraphFor_function] f[d.id](): ", f[d.id]())
                // console.log("[renderGraphFor_function] typeof f[d.id](): ", typeof f[d.id]())
                // console.log("[renderGraphFor_function] typeof Object.getPrototypeOf(f[d.id]()): ", Object.getPrototypeOf(f[d.id]()))

                const container = d3.select(this);

                container.raise();

                const existing = container.select(".node-details");
                if (!existing.empty()) {
                    existing.remove();
                    return;
                }

                appendNodeDetails(
                    container,
                    f[d.id]().toString(),
                    d.id
                );
            }

            if (d.id.includes("_v")) {
                log("[renderGraphFor_function] f[d.id](): ", f[d.id]())
                log("[renderGraphFor_function] typeof f[d.id](): ", typeof f[d.id]())
                log("[renderGraphFor_function] typeof Object.getPrototypeOf(f[d.id]()): ", Object.getPrototypeOf(f[d.id]()))

                const container = d3.select(this);

                container.raise();

                const existing = container.select(".node-details");
                if (!existing.empty()) {
                    existing.remove();
                    return;
                }

                const result = f[d.id]()
                let out = undefined
                if (Array.isArray(result)) {
                    log("[renderGraphFor_function] array", result);
                    out = JSON.stringify(result, null, 2)
                    log("[renderGraphFor_function] out", out);
                } else if (result instanceof SVGElement) {
                    log("[renderGraphFor_function] svg element");
                    out = JSON.stringify(result.outerHTML, null, 2)
                    log("[renderGraphFor_function] out", out);
                } else {
                    out = JSON.stringify(result, null, 2)
                    log("[renderGraphFor_function] out", out);
                }

                appendNodeDetails(container, out, d.id);

            }
        });

    node.append("circle")
        .attr("stroke", "white")
        .attr("stroke-width", 2)
        .attr("r", 4)
        .attr("stroke", d => {
            log("NODE: ", d)
            log("D for circle: ", fGraph.filter(node => node.name == d.id)[0])
            const node = fGraph.filter(node => node.name == d.id)[0] || { "type": "value" }
            if (d.id.includes("input_")) {
                return "cyan"
            }
            if (d.id.includes("output_")) {
                return "darkcyan"
            }
            else if (d.id.includes("_v")) {
                return "orange"
            } else if (d.id.includes("_f")) {
                return "lightgreen"
            } else {
                return "black"
            }
        })
        .attr("fill", (d) => {
            log("[fill] d.id: ", d)
            const fid = f[d.id]
            log("[fill] f(d.id): ", fid)

            if (typeof fid === "function") {
                log("fid is function")
                log("fid value is ", fid().value)
                return !fid().value ? "lightgrey" : fid().value == "🟢" ? "lightgreen" : "red"
            } else if (typeof fid === "object") {
                log("fid is value")
                log("fid value is ", fid.value)
                return !fid.value ? "lightgrey" : fid.value == "🟢" ? "lightgreen" : "red"
            }
            // }
        })

    node.append("text")
        .attr("x", 8)
        .attr("y", "0.31em")
        .text(d => d.id)
        .attr("fill", "darkGrey")
        .style("color", "grey")
        .clone(true).lower()
    // .attr("stroke", "white")
    // .attr("stroke-width", 3);

    simulation.on("tick", () => {
        link.attr("d", linkArc);
        node.attr("transform", d => `translate(${d.x},${d.y})`);
    });

    invalidation.then(() => simulation.stop());

    // return Object.assign(svg.node(), { scales: { color } });
    // return {
    const result = {
        node: () => svg.node(),
        simulation,
        nodes,
        links
    };

    c.ensure(
        result != null &&
        typeof result.node === "function" &&
        result.simulation != null &&
        Array.isArray(result.nodes) &&
        Array.isArray(result.links),
        "funBoxRender must return a valid render result",
        result,
        "{ node, simulation, nodes, links }"
    );

    // console.log("[funBoxRender] result: ", result)

    return result;
}