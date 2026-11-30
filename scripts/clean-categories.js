const db=require('../src/database');
(async()=>{await db.init();await db.run("DELETE FROM categories WHERE name='Bowls y ensaladas' AND id NOT IN (SELECT DISTINCT category_id FROM products WHERE category_id IS NOT NULL)");console.log('Categorias depuradas');process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
