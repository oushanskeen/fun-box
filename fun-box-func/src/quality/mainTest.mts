import { renderGraphFor_function } from "../../main.mts"
import { diyTest } from "./diyTest.mts"

const testInput = { x_v: () => 0, f_f: (x: number) => x, y_v: () => 1 }

async function run() {
    const pipe = renderGraphFor_function(testInput)

    // input_funBox_v — returns the input object (functions are dropped by JSON serialisation)
    await diyTest({
        name: "[functionMachine/mainTest.mts]: input_funBox_v",
        fn: pipe.input_funBox_v,
        xToY: [
            {
                x: undefined,
                y: {
                    f_f: 'x=>x',
                    x_v: '()=>0',
                    y_v: '()=>1'
                }
            }
        ],
        type: "integration"
    })

    // storage_v — shared storage already populated by factory construction log calls
    await diyTest({
        name: "[functionMachine/mainTest.mts]: storage_v",
        fn: pipe.storage_v,
        xToY: [
            {
                x: undefined,
                y: [
                    // '[poolToFunc] DEBUG010826T0956 pool:',
                    // '[turnStringToNodeAndRelations_f] DEBUG010826T0956 xs:',
                    // '[turnStringToNodeAndRelations_f] DEBUG010826T0956 xs:x_v:()=>0,f_f:x=>x,y_v:()=>1',
                    // '[turnStringToNodeAndRelations_f] DEBUG010826T0956 data: x_v,0',
                    // '[turnStringToNodeAndRelations_f] DEBUG010826T0956 xs:x_v:()=>0,f_f:x=>x,y_v:()=>1',
                    // '[turnStringToNodeAndRelations_f] DEBUG010826T0956 data: f_f,x,x',
                    // '[turnStringToNodeAndRelations_f] DEBUG010826T0956 xs:x_v:()=>0,f_f:x=>x,y_v:()=>1',
                    // '[turnStringToNodeAndRelations_f] DEBUG010826T0956 data: y_v,1'
                ]
            }
        ],
        type: "integration"
    })

    // funStrings_v — poolToFunc(input)(log_fn) → ["key:fn.toString()", ...]
    await diyTest({
        name: "[functionMachine/mainTest.mts]: funStrings_v",
        fn: pipe.funStrings_v,
        xToY: [
            {
                x: undefined,
                y: ["x_v:()=>0", "f_f:x=>x", "y_v:()=>1"]
            }
        ],
        type: "integration"
    })

    // funRelations_v — turnStringToNodeAndRelations(funStrings)(log_fn)
    //   all relations are filtered out because no source/target contains "_v" or "_f"
    await diyTest({
        name: "[functionMachine/mainTest.mts]: funRelations_v",
        fn: pipe.funRelations_v,
        xToY: [
            {
                x: undefined,
                y: []
            }
        ],
        type: "integration"
    })

    // output_graph_v — funBoxRender(funRelations, input)(log_fn) — E2E rendering thunk
    await diyTest({
        name: "[functionMachine/mainTest.mts]: output_graph_v",
        fn: pipe.output_graph_v,
        xToY: [
            {
                x: undefined,
                y:
                {
                    links: [],
                    node: '()=>svg.node()',
                    nodes: [],
                    simulation: {
                        alpha: 'function(_) {\n' +
                            '      return arguments.length ? (alpha = +_, simulation) : alpha;\n' +
                            '    }',
                        alphaDecay: 'function(_) {\n' +
                            '      return arguments.length ? (alphaDecay = +_, simulation) : +alphaDecay;\n' +
                            '    }',
                        alphaMin: 'function(_) {\n' +
                            '      return arguments.length ? (alphaMin = +_, simulation) : alphaMin;\n' +
                            '    }',
                        alphaTarget: 'function(_) {\n' +
                            '      return arguments.length ? (alphaTarget = +_, simulation) : alphaTarget;\n' +
                            '    }',
                        find: 'function(x, y, radius) {\n' +
                            '      var i = 0,\n' +
                            '          n = nodes.length,\n' +
                            '          dx,\n' +
                            '          dy,\n' +
                            '          d2,\n' +
                            '          node,\n' +
                            '          closest;\n' +
                            '\n' +
                            '      if (radius == null) radius = Infinity;\n' +
                            '      else radius *= radius;\n' +
                            '\n' +
                            '      for (i = 0; i < n; ++i) {\n' +
                            '        node = nodes[i];\n' +
                            '        dx = x - node.x;\n' +
                            '        dy = y - node.y;\n' +
                            '        d2 = dx * dx + dy * dy;\n' +
                            '        if (d2 < radius) closest = node, radius = d2;\n' +
                            '      }\n' +
                            '\n' +
                            '      return closest;\n' +
                            '    }',
                        force: 'function(name, _) {\n' +
                            '      return arguments.length > 1 ? ((_ == null ? forces.delete(name) : forces.set(name, initializeForce(_))), simulation) : forces.get(name);\n' +
                            '    }',
                        nodes: 'function(_) {\n' +
                            '      return arguments.length ? (nodes = _, initializeNodes(), forces.forEach(initializeForce), simulation) : nodes;\n' +
                            '    }',
                        on: 'function(name, _) {\n' +
                            '      return arguments.length > 1 ? (event.on(name, _), simulation) : event.on(name);\n' +
                            '    }',
                        randomSource: 'function(_) {\n' +
                            '      return arguments.length ? (random = _, forces.forEach(initializeForce), simulation) : random;\n' +
                            '    }',
                        restart: 'function() {\n      return stepper.restart(step), simulation;\n    }',
                        stop: 'function() {\n      return stepper.stop(), simulation;\n    }',
                        tick: 'function tick(iterations) {\n' +
                            '    var i, n = nodes.length, node;\n' +
                            '\n' +
                            '    if (iterations === undefined) iterations = 1;\n' +
                            '\n' +
                            '    for (var k = 0; k < iterations; ++k) {\n' +
                            '      alpha += (alphaTarget - alpha) * alphaDecay;\n' +
                            '\n' +
                            '      forces.forEach(function(force) {\n' +
                            '        force(alpha);\n' +
                            '      });\n' +
                            '\n' +
                            '      for (i = 0; i < n; ++i) {\n' +
                            '        node = nodes[i];\n' +
                            '        if (node.fx == null) node.x += node.vx *= velocityDecay;\n' +
                            '        else node.x = node.fx, node.vx = 0;\n' +
                            '        if (node.fy == null) node.y += node.vy *= velocityDecay;\n' +
                            '        else node.y = node.fy, node.vy = 0;\n' +
                            '      }\n' +
                            '    }\n' +
                            '\n' +
                            '    return simulation;\n' +
                            '  }',
                        velocityDecay: 'function(_) {\n' +
                            '      return arguments.length ? (velocityDecay = 1 - _, simulation) : 1 - velocityDecay;\n' +
                            '    }'
                    }
                }
            }
        ],
        type: "integration"
    })
}

run()