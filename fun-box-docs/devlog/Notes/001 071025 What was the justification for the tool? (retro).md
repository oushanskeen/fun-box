[[002 181126 The recent paper sketches. (retro)]]

>Up until now, I've been using this approach as widely as possible when building complex functions, but I somehow needed a clearer justification for its "outside" usage. 

# Functional Graph. Part #1: Problem Statement

### Introduction

As a system grows, clarity and traceability break down. Code becomes tangled, tests detached, and context is lost across tools and time. Developer faces increasing complexity in both pipeline logic and the tests meant to validate it.

This notebook introduces a structured approach to address these issues by building a simple functional graph - a composable, testable, and visual module architecture. The graph connects code and tests as traceable nodes, making structure and reasoning explicit.

**Keywords**: coherence, cohesion, DMAIC, QA, systematic approach, process improvement, solution evolution, define, measure, analyze, improve, control, problem statement, development workflow, risk management, traceability, quality assurance, structured thinking

_The problem statement process follows the [DMAIC inspired problem discovery framework](https://observablehq.com/d/2d194295aede9184?collection=@oushanskeen/qatoolbox) (Define, Measure, Analyze, Improve, Control) to evolve current solutions through a systematic, QA-driven approach._

---

### 1. Define

![C&C F0(1).png](https://static.observableusercontent.com/files/8d1c6d8c3a327d26d6edf848316a54933778ed316369590a2f19b3d21a05445b45bb7b856553365843a21033165cb4c994ef9a0ba2a976c6878dbda7239ef572)

**1.D1** The current problem centers on the development of data transformation pipelines for data visualizations, with pipeline developers identified as the primary stakeholders. These developers are responsible for building and maintaining both the data flows and the surrounding infrastructure.

![C&C F1.png](https://static.observableusercontent.com/files/20aef871b1fb7d57edb446833909c9539a84c3cc9bd0293b892ac606237615ed3c0447b741b2e3196516ab9e63e2327afd104b9ba5a704cd5476cfeb272a45ed)

**1.D2** The primary risks identified by these developers are the rapid onset of code and test complexity. These issues tend to arise early in the development process and scale quickly, leading to confusion, inefficiency, and increased maintenance overhead.

![C&C F2(1).png](https://static.observableusercontent.com/files/a6e7f6e824c1be4c1a5bcd1df3b6d22a67b6eb83832c3a645320716a7f2e04b324ce0e710f92fe8b3aa78238da87f062ef431d1a5edeccf4a933f81307dc6b14)

**1.D3** To better clarify the context, specific moments and environments where these problems emerge have been identified. These include the growth of both pipeline logic and infrastructure code.

---

### 2. Measure

![C&C F3@1.png](https://static.observableusercontent.com/files/61b3ef931dc9f9f7e3fa43a5909a512a951afab22704b3caa5f647ee6befa9eb35525977c65d5293145625e2afcefc1170ac29cd15318607faab0a7c8e91beae)

**2.M1** To evaluate any proposed improvements, the current failing tests - originally reported by affected developers - are explicitly linked to the identified risks. This ensures that once improvements are made, the system can be re-tested against the actual problems it is meant to solve.

![C&C F4.png](https://static.observableusercontent.com/files/ca31bc38de0fadec058dc5d7157425cc813fc7bc3ad3752771fd87d944b300a4d909b671a0216fd287e80ec2470e61b12caa499e1983e8afd4a5119ce0f09a70)

**2.M2** Both the tests and the risks are systematically added to a traceability matrix, allowing for full visibility into which risks are being addressed by which tests. This matrix serves as the backbone for validating future improvements and maintaining confidence in the system's evolution.

---

### 3. Analyze

![C&C F5.png](https://static.observableusercontent.com/files/67af43ba05e86e76018abd6396d66a2df016b14f869887ab930acc0c51afd4135c40b3abcc8f8cdc5d6a5a3ea1fae822caef10815518d20588b4d05a7b843918)

**3.A1** Current Behavior. The system currently consists of low-level units of code.

![C&C F6.png](https://static.observableusercontent.com/files/46dbe255f24557fdf3ddd38d32b4238ea0c43fcbcbb3159660616bf90f0ef756b64a2c96849f3eff99d8c522df0297ce957310156a91fef7ace6bda2ce1a5a05)

**3.A1** That code includes a mix of control structures, assignments, declarations, and function calls. These elements are often combined without clear separation, resulting in a fragmented and unstructured codebase.

![C&C F7.png](https://static.observableusercontent.com/files/d699b0f21e83efd4b404fed8bdbaea36146bf4d28a804ab0a46dd2188d9cc86571797ea30e77f241964598539dbe7cac8121d6caa512f53774558083594f4c20)

**3.A1** This lack of structural clarity contributes to readability issues, makes the system hard to maintain, and leads to poor testability, especially as complexity increases.

![C&C F8.png](https://static.observableusercontent.com/files/3d30a3b15a262944f74060ec1edcc5f18bfcd66dc2d1a2255371733605b5cb403aeecc0655ec6e1101edb296018415970034fdeef417569bddcd5eeed2d38e66)

**3.A2** Expected Behavior. The expected system architecture is hierarchical and modular, composed of well-defined units, integrations, and system layers, each of which can be tested independently.

![C&C F9.png](https://static.observableusercontent.com/files/fc5fdff83f73d70add807b8285176c05f0ef7904dbe3faadacbea72e7e1c600bd18b1069576d926e0aa9584f1a6a9720c1a38a163a9ee012fd6b3ab8ba596ba5)

**3.A3** Identified Conflicts. The key conflicts arise where the current system behavior fails to meet these expectations. Specific pain points - such as lack of structure, tight coupling, and missing testability - ...

![C&C F10.png](https://static.observableusercontent.com/files/d51cda420bba09f2f14ca532df70278547ddf1a8b45baa7b9e513c4804f0d20e3ee7efbad77d9a68cb58ac84eaee437b145d28dddb8a921a251c2c85807d6c3b)

**3.A3** ... have been mapped to the previously defined risks, confirming them as influential factors.

---

### 4. Improve

![C&C F11.png](https://static.observableusercontent.com/files/f851184f773bef61856f0be0d9ef1e70c4d04186fd1114499c345ae3514172044ff63505ff3c91b94e5fb7e8a2408faab005539f4a04bbf1c8e9d888c85596d9)

**4.I1** To resolve the identified issues, the code is proposed to be restructured around functions, with declarations and calls clearly separated. This aims to improve composability and help to eliminate the structural mess that previously hindered readability and maintenance.

![C&C F12.png](https://static.observableusercontent.com/files/c9a86fc83f6388e44bfd959ed07ff45a8fc1a091f3b8c5e5fc52805e572f4fcaf59b9392c25740a67c7a2d8b5a0feef4dd06b3e62439ba2e8cc70eeadd1bccb8)

**4.I1** Tests are proposed to be restructured in parallel with the code, aligning with the new functional structure to ensure consistency and clarity across all layers of testing - unit, integration, and system.

![C&C F13.png](https://static.observableusercontent.com/files/feb6e055615419fcf9194f60bb9d2bbc8d8e2842d9327ca8ea51a4050e0d8cf6c5fbf19583744ccb74e327b61262e3461ba31075430daa23fa62981367f004cb)

**4.I1** These functions are then composed into a functional graph, where each node represents a composable unit of behavior. This graph can be visualized, and each node can provide contextual information through interaction, supporting both exploration and debugging.

---

### 5. Control

![C&C F14.png](https://static.observableusercontent.com/files/17d999d7636b7e7d8cbbc5cb63d7cc08abcb37f9c6d237ff0bc5280c9f9dc9894c095806a6cc809909ac86e99e715daafe18ea0040cd255f85c3bcf088c770e7)

**5.C1** To define and validate the expected behavior of the improved system, acceptance tests are introduced. These tests assess whether the code and tests form a coherent, navigable graph, and whether each solution can be traced back to its original problem.

![C&C F15.png](https://static.observableusercontent.com/files/da57db1591aa03a2cd18d9f6bbd1ab982cf7c7ce20ee409310ff346ce588d539a8806100f383aa763becc714917ae187dd6794bd355c1281456d25e3a38fc9a6)

**5.C1** These tests are mapped directly to the identified pain points, enabling developers to evaluate the effectiveness of each solution with respect to the specific problems it aims to address.

![C&C F16.png](https://static.observableusercontent.com/files/c7d867aab95e996343e82b4904779ff6f6237b146eceee77a9e13cc67146bb949ff433c700a06a32c476ef6471d4167ad2d2d0fc42f11db0178455d52bad6d4b)

**5.C2** All acceptance criteria and corresponding tests are added to the traceability matrix, ensuring full alignment between initial requirements, identified risks, implemented improvements, and final validations.

![C&C F17.png](https://static.observableusercontent.com/files/155e7878188be88b9aada40f36b7728be96205bcfab67b770d4cd3a980557895bd882130c55bd87e71f6ceb2da78ff619c67fb5b6236d8e0720e0e883fe0b07c)

**5.C3** The resulting functional graph demonstrates coherence and cohesion across all DMAIC stages, ensuring that each improvement is logically connected to defined problems, measured risks, analytical insights, and validated outcomes.

---

### Conclusion

The result is a functional graph where code, tests, and reasoning are connected. Each DMAIC stage contributes: problems are defined, risks measured, structure analyzed, improvements implemented, and results validated. Coherence and cohesion are preserved across the system and the process, reducing complexity and restoring traceability.

[Link to pdf](https://drive.google.com/file/d/1rZEFVhGa2QT8utlSywhESMViToAwpNis/view?usp=sharing)

... to be continued


<!-- ![fungraph_part1-1](fungraph_part1-1.pdf) -->