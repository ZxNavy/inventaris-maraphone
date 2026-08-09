const db = require('./config/db');
function printColumns(table){
  db.query(`SHOW COLUMNS FROM ${table}`, (err, results) => {
    if(err){
      console.error('ERROR', table, err);
      if(table === 'barang_keluar') process.exit(1);
      else return printColumns('barang_keluar');
    }
    console.log('TABLE', table);
    console.log(JSON.stringify(results, null, 2));
    if(table === 'barang_masuk') printColumns('barang_keluar');
    else process.exit(0);
  });
}
printColumns('barang_masuk');
