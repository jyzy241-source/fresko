const previousRender=render;render=function(){if(state.view==='tables')return tables();return previousRender()};
