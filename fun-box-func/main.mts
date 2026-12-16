import { poolToFunc } from "./src/components/poolToFunc"
import { funBoxRender } from "./src/components/funBoxRender"
import { turnStringToNodeAndRelations } from "./src/components/turnStringToNodeAndRelations"
import { log } from "./src/components/log"

const renderGraphFor_functionBase = (
    poolToFunc,
    funBoxRender,
    turnStringToNodeAndRelations,
    log
) => (input) => {


    const storage = []

    const $ = {
        input_funBox_v: () => input,
        poolToFunc_f: () => poolToFunc,
        funBoxRender_f: () => funBoxRender,

        storage_v: () => storage,

        logPre_f: () => log,

        log_f: () => $.logPre_f()($.storage_v()),

        stringsToRelations_f: () => turnStringToNodeAndRelations,

        funStrings_v: () =>
            $.poolToFunc_f()(
                $.input_funBox_v()
            )(
                $.log_f()
            ),

        funRelations_v: () =>
            $.stringsToRelations_f()(
                $.funStrings_v()
            )(
                $.log_f()
            ),

        output_graph_v: () =>
            $.funBoxRender_f()(
                $.funRelations_v(),
                $.input_funBox_v()
            )(
                $.log_f()
            ),
    };

    return $

}

export const renderGraphFor_function = renderGraphFor_functionBase(
    poolToFunc,
    funBoxRender,
    turnStringToNodeAndRelations,
    log
)