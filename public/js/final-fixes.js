window.addEventListener('load',()=>{document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.view==='cash')setTimeout(()=>cash(),0)}))});
