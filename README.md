# fun-box

Ensures the function's architecture is rendered.

![](./fun-box-docs/image1.png)

And each node is explorable.

![](./fun-box-docs/image2.png)
![](./fun-box-docs/image4.png)
![](./fun-box-docs/image3.png)

E.g. for a

given the requirement 'test function follows the function graph rules' is followed, and


```js

    const testInputFunction = () => {
        const $ = {
            input_x_v: () => 0,
            f_f: () => x => x,
            output_y_v: () => $.f_f()($.input_x_v())
        }
        return $
    }

```

given a render function for the function graph, and


```js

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
```

given the input functions follow the contract,

and output svg is rendered.

```js
    const [svg, setSvg] ...
    ...
    const pipe = renderGraphFor_function(
        testInputFunction()
    )
    const resultRender = await pipe.output_graph_v()
    setSvg(resultRender)
    ...
    <FunBoxChart svg={svg} />
```

Visit the [devlog](./fun-box-docs//devlog/) for the dev and retro notes.