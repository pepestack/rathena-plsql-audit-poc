-- v_catalogo_items: vista relacional sobre la colección JSON items_catalogo
-- Ejecutar como RO_DATA, después de cargar la colección con nosql/playground-1.mongodb.js
--
-- La colección se crea y se manipula (CRUD) mediante la API de MongoDB de Autonomous Database,
-- pero en Oracle es una tabla de colección JSON: los paquetes PL/SQL la consultan con SQL,
-- sin copiar los datos. Esta vista es el único punto que conoce la colección, de modo que
-- pkg_auditoria no depende de dónde ni cómo se almacena el catálogo.
--
-- Una colección creada desde Mongo conserva mayúsculas y minúsculas en su nombre, por eso va
-- entre comillas. Verificar el nombre exacto antes de compilar:
--   SELECT table_name FROM user_tables WHERE LOWER(table_name) = 'items_catalogo';

CREATE OR REPLACE VIEW v_catalogo_items AS
SELECT JSON_VALUE(c.data, '$.Id'        RETURNING NUMBER) AS id,
       JSON_VALUE(c.data, '$.AegisName')                  AS aegis_name,
       JSON_VALUE(c.data, '$.Name')                       AS nombre,
       JSON_VALUE(c.data, '$.Type')                       AS tipo,
       JSON_VALUE(c.data, '$.origen')                     AS origen
  FROM "items_catalogo" c;

-- pkg_auditoria se ejecuta con derechos del invocador (AUTHID CURRENT_USER), por lo que el
-- desarrollador necesita SELECT sobre la vista. pkg_permisos solo publica tablas, no vistas.
GRANT SELECT ON v_catalogo_items TO desarrollador;
