/* global use, db */
// MongoDB Playground
// To disable this template go to Settings | MongoDB | Use Default Template For Playground.
// Make sure you are connected to enable completions and to be able to run a playground.
// Use Ctrl+Space inside a snippet or a string literal to trigger completions.
// The result of the last command run in a playground is shown on the results panel.
// By default the first 20 documents will be returned with a cursor.
// Use 'console.log()' to print to the debug output.
// For more documentation on playgrounds please refer to
// https://www.mongodb.com/docs/mongodb-vscode/playgrounds/

use('ro_data');

//EL SCRIPT SUPONE ESTA UBICACIÓN, PUEDE CAMBIARSE 
const items = require('../ymls/items_catalogo.json');   // if it fails: './nosql/salida/items_catalogo.json'

db.items_catalogo.drop();                 // start clean
db.items_catalogo.insertMany(items);
db.items_catalogo.createIndex({ Id: 1 }, { unique: true });

({
  leidos: items.length,
  total: db.items_catalogo.countDocuments(),
  porOrigen: db.items_catalogo.aggregate([
    { $group: { _id: '$origen', n: { $sum: 1 } } }
  ]).toArray()
});
//REVISAR QUE NO EXISTA OTRO ITEM CON EL MISMO ID
db.items_catalogo.findOne({ Id: 9900001 })
//SI DA NULL SE CONTINUA CON LA EJECUCION

db.items_catalogo.insertOne({
  Id: 9900001,
  AegisName: "CRUD_TEST_NOSQL",
  Name: "Objeto de prueba CRUD",
  Type: "Etc",
  origen: "prueba_crud"
});

//RESPUESTA ESPERADA
//{
//  acknowledged: true,
//  insertedId: ObjectId("...")
//}

//YA QUE SE GUARDÓ EJECUTAR
db.items_catalogo.findOne({ Id: 9900001 })

//BUSCAR DIRECTAMENTE EN COMPASS
//{ Id: 9900001 }


//parte del read
//se setea con 0 y 1 dependiendo de que información se quiere retornar
db.items_catalogo.find(
  { Id: 9900001 },
  {
    _id: 0,
    Id: 1,
    AegisName: 1,
    Name: 1,
    Type: 1
  }
).toArray()

//parte del update
db.items_catalogo.updateOne(
  { Id: 9900001 },
  {
    $set: {
      Name: "Objeto de prueba CRUD actualizado"
    }
  }
)

//y buscar el item editado:
db.items_catalogo.findOne(
  { Id: 9900001 },
  { _id: 0, Id: 1, Name: 1, Type: 1 }
)

//final delete

db.items_catalogo.deleteOne({ Id: 9900001 })

//consultar eliminación:
db.items_catalogo.findOne({ Id: 9900001 })

db.items_catalogo.find(
  { Type: "Weapon", "Jobs.Knight": true },
  { _id: 0, Id: 1, Name: 1, Attack: 1 }
).limit(5)

