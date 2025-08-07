const { Pool }=require('pg');
//create a new instance pool
const pool = new Pool({
    user:'postgres',
    host:'localhost',
    database:'zerotohero2',
    password:'admin@123',
    port:5432,
})

module.exports = pool;