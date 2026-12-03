// riso: every era prints as one layer
ERA_LIST.forEach((e) => { const f = e[2]; e[2] = () => { risoBegin(); f(); risoEnd(); }; });
