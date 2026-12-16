
import json
from pathlib import Path
from collections import defaultdict
import yaml

# Carpeta con los YAML de rAthena; ahí también se generan el JSON y el reporte
carpeta = Path(__file__).resolve().parent.parent / "ymls"

archivos = [
    "item_db_usable.yml",
    "item_db_etc.yml",
    "item_db_equip.yml"
]

items = []
apariciones = defaultdict(list)

for nombre_archivo in archivos:
    ruta = carpeta / nombre_archivo

    with ruta.open("r", encoding="utf-8-sig") as archivo:
        datos = yaml.safe_load(archivo)

    if not isinstance(datos, dict) or not isinstance(datos.get("Body"), list):
        raise ValueError(f"Estructura Body no válida: {nombre_archivo}")

    for posicion, item in enumerate(datos["Body"], start=1):
        if not isinstance(item, dict) or "Id" not in item:
            raise ValueError(
                f"Item sin Id válido en {nombre_archivo}, posición {posicion}"
            )

        documento = dict(item)

        # Conservamos el archivo del que proviene cada ítem
        documento["origen"] = nombre_archivo

        # MongoDB generará automáticamente su propio _id
        documento.pop("_id", None)

        items.append(documento)
        apariciones[item["Id"]].append(
            f"{nombre_archivo}, posición {posicion}"
        )

    print(f"Procesado: {nombre_archivo}")

# Generar JSON compatible con MongoDB
salida = carpeta / "items_catalogo.json"

with salida.open("w", encoding="utf-8") as archivo:
    json.dump(items, archivo, ensure_ascii=False, indent=2)

# Identificar IDs repetidos, sin eliminarlos
duplicados = {
    item_id: ubicaciones
    for item_id, ubicaciones in apariciones.items()
    if len(ubicaciones) > 1
}

reporte = carpeta / "ids_duplicados.txt"

with reporte.open("w", encoding="utf-8") as archivo:
    if duplicados:
        for item_id, ubicaciones in duplicados.items():
            archivo.write(f"ID {item_id}:\n")
            for ubicacion in ubicaciones:
                archivo.write(f"  - {ubicacion}\n")
    else:
        archivo.write("No se encontraron IDs duplicados.\n")

print(f"\nTotal de documentos: {len(items)}")
print(f"IDs diferentes repetidos: {len(duplicados)}")
print(f"JSON generado: {salida.name}")
print(f"Reporte generado: {reporte.name}")
